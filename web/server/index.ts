import path from 'node:path';
import cors from 'cors';
import express from 'express';
import multer from 'multer';
import type {ProjectDocument} from '../../shared/project';
import {
  addSSEClient,
  configureServerOrigin,
  getUploadedAssetPath,
  getVideoPath,
  initializePipeline,
  saveUploadedAsset,
  startRenderJob,
} from './pipeline.js';

const app = express();
const PORT = 3456;
const upload = multer({
  dest: path.join(process.env.HOME || '/tmp', '.openclaw', 'remotion-short-video-v2', 'incoming'),
});

app.use(cors());
app.use(express.json({limit: '15mb'}));

app.get('/api/health', (_req, res) => {
  res.json({ok: true});
});

app.post('/api/v2/assets', upload.single('file'), async (req, res) => {
  if (!req.file) {
    res.status(400).json({error: '缺少上传文件'});
    return;
  }

  try {
    const asset = await saveUploadedAsset(req.file);
    res.json({asset});
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : '资产保存失败',
    });
  }
});

app.get('/api/v2/assets/:storageKey', async (req, res) => {
  const filePath = await getUploadedAssetPath(req.params.storageKey);
  if (!filePath) {
    res.status(404).json({error: '资产不存在'});
    return;
  }
  res.sendFile(filePath);
});

app.post('/api/v2/render', (req, res) => {
  const project = req.body.project as ProjectDocument | undefined;
  if (!project) {
    res.status(400).json({error: '缺少 project'});
    return;
  }

  try {
    const jobId = startRenderJob(project);
    res.json({jobId});
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : '启动渲染失败',
    });
  }
});

app.get('/api/v2/jobs/:jobId/events', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  res.write('\n');

  const ok = addSSEClient(req.params.jobId, res);
  if (!ok) {
    res.write(
      `data: ${JSON.stringify({type: 'finished', success: false, errorMessage: 'Job not found'})}\n\n`,
    );
    res.end();
  }

  req.on('close', () => {
    res.end();
  });
});

app.get('/api/v2/video/:jobId', (req, res) => {
  const videoPath = getVideoPath(req.params.jobId);
  if (!videoPath) {
    res.status(404).json({error: '视频不存在'});
    return;
  }
  res.sendFile(videoPath);
});

void initializePipeline().then(() => {
  configureServerOrigin(`http://127.0.0.1:${PORT}`);
  app.listen(PORT, () => {
    console.log(`🎬 remotion-short-video V2 server running at http://127.0.0.1:${PORT}`);
  });
});
