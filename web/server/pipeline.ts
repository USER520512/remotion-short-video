import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import type {Response} from 'express';
import sharedProject from '../../shared/project';
import type {ProjectDocument, ProjectAsset} from '../../shared/project';
const {
  STEP_DEFS,
  createId,
  validateProjectDocument,
} = sharedProject;

interface JobInfo {
  id: string;
  sseClients: Response[];
  currentStep: number;
  logs: string[];
  outputPath: string | null;
  finished: boolean;
  error: boolean;
  errorMessage?: string;
}

const jobs = new Map<string, JobInfo>();

const DATA_ROOT = path.join(
  os.homedir(),
  '.openclaw',
  'remotion-short-video-v2',
);
const ASSET_ROOT = path.join(DATA_ROOT, 'assets');
const OUTPUT_ROOT = path.join(DATA_ROOT, 'outputs');
const TEMP_ROOT = path.join(DATA_ROOT, 'tmp');

let serveUrlPromise: Promise<string> | null = null;
let serverOrigin = 'http://127.0.0.1:3456';

function sanitizeFileName(input: string): string {
  const normalized = input.trim().replace(/[^a-zA-Z0-9._-\u4e00-\u9fa5]+/g, '_');
  return normalized || `render_${Date.now()}.mp4`;
}

function broadcast(job: JobInfo, data: Record<string, unknown>) {
  const payload = `data: ${JSON.stringify(data)}\n\n`;
  job.sseClients = job.sseClients.filter((res) => {
    try {
      res.write(payload);
      return true;
    } catch {
      return false;
    }
  });
}

function pushLog(job: JobInfo, step: number, line: string) {
  job.logs.push(line);
  if (job.logs.length > 500) {
    job.logs.shift();
  }
  broadcast(job, {type: 'log', step, line});
}

function markStep(job: JobInfo, step: number, status: 'running' | 'done' | 'error', message = '') {
  job.currentStep = Math.max(job.currentStep, step);
  broadcast(job, {
    type: 'step',
    step,
    status,
    message,
  });
}

async function ensureDirectories() {
  await Promise.all([
    fs.mkdir(ASSET_ROOT, {recursive: true}),
    fs.mkdir(OUTPUT_ROOT, {recursive: true}),
    fs.mkdir(TEMP_ROOT, {recursive: true}),
  ]);
}

async function getServeUrl() {
  if (!serveUrlPromise) {
    const entryPoint = fileURLToPath(
      new URL('../../remotion/src/index.ts', import.meta.url),
    );
    serveUrlPromise = bundle({
      entryPoint,
    });
  }

  return serveUrlPromise;
}

function absolutizeAssetSrc(src: string): string {
  if (
    src.startsWith('http://') ||
    src.startsWith('https://') ||
    src.startsWith('data:')
  ) {
    return src;
  }

  if (src.startsWith('/')) {
    return `${serverOrigin}${src}`;
  }

  return src;
}

function prepareProjectForRender(project: ProjectDocument): ProjectDocument {
  return {
    ...project,
    assets: project.assets.map((asset) => ({
      ...asset,
      src: absolutizeAssetSrc(asset.src),
    })),
  };
}

async function runRenderJob(job: JobInfo, project: ProjectDocument) {
  const tempDir = await fs.mkdtemp(path.join(TEMP_ROOT, `${job.id}_`));

  try {
    markStep(job, 1, 'running', '正在校验项目');
    const issues = validateProjectDocument(project);
    if (issues.length > 0) {
      throw new Error(issues.join('\n'));
    }
    markStep(job, 1, 'done', '项目结构有效');

    markStep(job, 2, 'running', '准备渲染输入');
    const renderProject = prepareProjectForRender(project);
    await fs.writeFile(
      path.join(tempDir, 'project.json'),
      JSON.stringify(renderProject, null, 2),
      'utf-8',
    );
    markStep(job, 2, 'done', '项目输入已冻结');

    markStep(job, 3, 'running', '准备 Remotion bundle');
    pushLog(job, 3, 'Bundling Remotion entry...');
    const serveUrl = await getServeUrl();
    markStep(job, 3, 'done', 'Bundle 就绪');

    markStep(job, 4, 'running', '选择 Composition');
    const composition = await selectComposition({
      serveUrl,
      id: 'ShortVideoV2',
      inputProps: {project: renderProject},
    });
    markStep(job, 4, 'done', 'Composition 已选中');

    markStep(job, 5, 'running', '开始渲染视频');
    const outputFileName = sanitizeFileName(
      project.exportPreset.fileName.endsWith('.mp4')
        ? project.exportPreset.fileName
        : `${project.exportPreset.fileName}.mp4`,
    );
    const outputPath = path.join(
      OUTPUT_ROOT,
      `${Date.now()}_${outputFileName}`,
    );

    await renderMedia({
      composition,
      serveUrl,
      codec: 'h264',
      outputLocation: outputPath,
      inputProps: {project: renderProject},
      onProgress: ({progress}) => {
        pushLog(job, 5, `Rendering ${Math.round(progress * 100)}%`);
      },
    });
    job.outputPath = outputPath;
    markStep(job, 5, 'done', '视频渲染完成');

    markStep(job, 6, 'running', '整理输出');
    pushLog(job, 6, `Output: ${outputPath}`);
    markStep(job, 6, 'done', '输出已保存');

    job.finished = true;
    job.error = false;
    broadcast(job, {
      type: 'finished',
      success: true,
      videoUrl: `/api/v2/video/${job.id}`,
      outputPath,
    });
  } catch (error) {
    job.finished = true;
    job.error = true;
    job.errorMessage =
      error instanceof Error ? error.message : '未知渲染错误';
    const step = Math.min(Math.max(job.currentStep || 1, 1), STEP_DEFS.length);
    markStep(job, step, 'error', job.errorMessage);
    broadcast(job, {
      type: 'finished',
      success: false,
      errorMessage: job.errorMessage,
    });
  } finally {
    try {
      await fs.rm(tempDir, {recursive: true, force: true});
    } catch {
      // ignore cleanup error
    }
    job.sseClients.forEach((res) => {
      try {
        res.end();
      } catch {
        // ignore
      }
    });
    job.sseClients = [];
  }
}

export function configureServerOrigin(origin: string) {
  serverOrigin = origin;
}

export async function initializePipeline() {
  await ensureDirectories();
}

export async function saveUploadedAsset(file: {
  path: string;
  originalname: string;
  mimetype: string;
}): Promise<ProjectAsset> {
  await ensureDirectories();
  const ext = path.extname(file.originalname) || '';
  const storageKey = `${createId('asset')}${ext}`;
  const targetPath = path.join(ASSET_ROOT, storageKey);
  await fs.rename(file.path, targetPath);

  return {
    id: createId('assetref'),
    label: file.originalname,
    kind: file.mimetype.startsWith('audio/') ? 'audio' : 'image',
    src: `/api/v2/assets/${storageKey}`,
    sourceType: 'uploaded',
    storageKey,
    mimeType: file.mimetype,
  };
}

export async function getUploadedAssetPath(storageKey: string): Promise<string | null> {
  const targetPath = path.join(ASSET_ROOT, path.basename(storageKey));
  try {
    await fs.access(targetPath);
    return targetPath;
  } catch {
    return null;
  }
}

export function startRenderJob(project: ProjectDocument): string {
  const jobId = createId('render');
  const job: JobInfo = {
    id: jobId,
    sseClients: [],
    currentStep: 0,
    logs: [],
    outputPath: null,
    finished: false,
    error: false,
  };
  jobs.set(jobId, job);
  void runRenderJob(job, project);
  return jobId;
}

export function addSSEClient(jobId: string, res: Response): boolean {
  const job = jobs.get(jobId);
  if (!job) return false;

  job.sseClients.push(res);

  STEP_DEFS.forEach((item: {step: number}) => {
    if (item.step < job.currentStep) {
      res.write(
        `data: ${JSON.stringify({type: 'step', step: item.step, status: 'done', message: ''})}\n\n`,
      );
    } else if (item.step === job.currentStep && !job.finished) {
      res.write(
        `data: ${JSON.stringify({type: 'step', step: item.step, status: 'running', message: ''})}\n\n`,
      );
    }
  });

  job.logs.forEach((line) => {
    res.write(
      `data: ${JSON.stringify({type: 'log', step: job.currentStep || 1, line})}\n\n`,
    );
  });

  if (job.finished) {
    res.write(
      `data: ${JSON.stringify({
        type: 'finished',
        success: !job.error,
        videoUrl: !job.error ? `/api/v2/video/${jobId}` : null,
        outputPath: job.outputPath,
        errorMessage: job.errorMessage,
      })}\n\n`,
    );
    res.end();
  }

  return true;
}

export function getVideoPath(jobId: string): string | null {
  const job = jobs.get(jobId);
  if (!job || !job.finished || job.error || !job.outputPath) {
    return null;
  }
  return job.outputPath;
}
