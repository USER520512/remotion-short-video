export const VIDEO_CONFIG = {
  width: 1080,
  height: 1920,
  fps: 60,
  defaultTransitionFrames: 24,
} as const;

export type VisualThemePreset = 'minimal' | 'highlight';
export type AssetKind = 'image' | 'audio';
export type AssetSourceType = 'uploaded' | 'url' | 'generated';
export type HookStyleType = 'slam' | 'fadeUp' | 'glitch' | 'typeIn';
export type TransitionKind =
  | 'fade'
  | 'slide-right'
  | 'slide-bottom'
  | 'wipe-left'
  | 'wipe-top'
  | 'flip-right';

export interface VideoTheme {
  bgColor: string;
  primary: string;
  textColor: string;
  subtitleColor: string;
  boxFill: string;
  boxStroke: string;
  accentRed: string;
  accentGreen: string;
}

export interface ProjectAsset {
  id: string;
  label: string;
  kind: AssetKind;
  src: string;
  sourceType: AssetSourceType;
  storageKey?: string;
  mimeType?: string;
}

export interface SceneTransition {
  kind: TransitionKind;
  durationInFrames: number;
}

export interface FlowchartData {
  title: string;
  steps: Array<{label: string; subtitle?: string}>;
}

export interface ComparisonData {
  title?: string;
  left: {title: string; items: string[]; color?: string};
  right: {title: string; items: string[]; color?: string};
}

export interface ListData {
  title: string;
  items: Array<string | {label: string; icon?: string}>;
}

export interface TransformData {
  title?: string;
  left: {label: string; subtitle?: string};
  right: {label: string; subtitle?: string};
  details?: string[];
}

export interface RadialData {
  title?: string;
  center: {label: string};
  nodes: Array<{label: string}>;
}

export interface BarChartData {
  title?: string;
  items: Array<{label: string; value: number; color?: string}>;
}

export interface TimelineData {
  title?: string;
  events: Array<{year: string; label: string; detail?: string}>;
}

export interface TypewriterData {
  lines: string[];
}

export interface GridData {
  title?: string;
  items: Array<{label: string; subtitle?: string; icon?: string}>;
}

export interface StatData {
  items: Array<{value: number; unit?: string; label: string}>;
}

export type SceneKind =
  | 'ai-image'
  | 'flowchart'
  | 'comparison'
  | 'list'
  | 'transform'
  | 'radial'
  | 'barchart'
  | 'timeline'
  | 'typewriter'
  | 'grid'
  | 'stat';

export interface BaseSceneNode {
  id: string;
  kind: SceneKind;
  name: string;
  text: string;
  durationInFrames: number;
  transition: SceneTransition;
  imageAssetId?: string;
  imageRole?: string;
  hookStyle?: HookStyleType;
}

export interface AiImageSceneNode extends BaseSceneNode {
  kind: 'ai-image';
}

export interface FlowchartSceneNode extends BaseSceneNode {
  kind: 'flowchart';
  data: FlowchartData;
}

export interface ComparisonSceneNode extends BaseSceneNode {
  kind: 'comparison';
  data: ComparisonData;
}

export interface ListSceneNode extends BaseSceneNode {
  kind: 'list';
  data: ListData;
}

export interface TransformSceneNode extends BaseSceneNode {
  kind: 'transform';
  data: TransformData;
}

export interface RadialSceneNode extends BaseSceneNode {
  kind: 'radial';
  data: RadialData;
}

export interface BarChartSceneNode extends BaseSceneNode {
  kind: 'barchart';
  data: BarChartData;
}

export interface TimelineSceneNode extends BaseSceneNode {
  kind: 'timeline';
  data: TimelineData;
}

export interface TypewriterSceneNode extends BaseSceneNode {
  kind: 'typewriter';
  data: TypewriterData;
}

export interface GridSceneNode extends BaseSceneNode {
  kind: 'grid';
  data: GridData;
}

export interface StatSceneNode extends BaseSceneNode {
  kind: 'stat';
  data: StatData;
}

export type SceneNode =
  | AiImageSceneNode
  | FlowchartSceneNode
  | ComparisonSceneNode
  | ListSceneNode
  | TransformSceneNode
  | RadialSceneNode
  | BarChartSceneNode
  | TimelineSceneNode
  | TypewriterSceneNode
  | GridSceneNode
  | StatSceneNode;

export interface AudioTrack {
  id: string;
  label: string;
  assetId?: string;
  src?: string;
  startFrame: number;
  durationInFrames?: number;
  volume: number;
  fadeInFrames: number;
  fadeOutFrames: number;
  enabled: boolean;
}

export interface SubtitleCue {
  id: string;
  startFrame: number;
  endFrame: number;
  text: string;
}

export interface SubtitleConfig {
  enabled: boolean;
  stylePreset: VisualThemePreset;
  maxLines: number;
}

export interface ExportPreset {
  codec: 'h264';
  fileName: string;
}

export interface RenderHistoryItem {
  id: string;
  createdAt: string;
  status: 'done' | 'failed';
  outputUrl?: string;
  outputPath?: string;
  errorMessage?: string;
}

export interface ProjectDocument {
  version: 2;
  meta: {
    id: string;
    name: string;
    width: number;
    height: number;
    fps: number;
    createdAt: string;
    updatedAt: string;
  };
  theme: VideoTheme;
  assets: ProjectAsset[];
  timeline: {
    scenes: SceneNode[];
    audioTracks: AudioTrack[];
    subtitleCues: SubtitleCue[];
  };
  subtitleConfig: SubtitleConfig;
  exportPreset: ExportPreset;
  history: RenderHistoryItem[];
}

export interface LegacySection {
  text?: string;
  tts_text?: string;
  visual_type?: 'ai_image' | 'manim';
  image_prompt?: string;
  image_role?: string;
  animation_type?: string;
  animation_data?: unknown;
  hook_style?: HookStyleType;
}

export interface LegacyScriptDocument {
  sections?: LegacySection[];
  durations?: number[];
  imagePaths?: Record<string, string>;
}

export interface LegacyImportResult {
  project: ProjectDocument;
  warnings: string[];
}

export interface RenderScene {
  id: string;
  kind: SceneKind;
  name: string;
  text: string;
  startFrame: number;
  durationInFrames: number;
  transition: SceneTransition;
  imageSrc?: string;
  imageRole?: string;
  hookStyle?: HookStyleType;
  data?: Exclude<SceneNode, AiImageSceneNode>['data'];
}

export interface RenderModel {
  projectId: string;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  theme: VideoTheme;
  scenes: RenderScene[];
  subtitleConfig: SubtitleConfig;
  subtitleCues: SubtitleCue[];
  audioTracks: Array<AudioTrack & {src?: string}>;
}

export interface SceneInspectorField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'json' | 'asset';
  options?: Array<{value: string; label: string}>;
  assetKind?: AssetKind;
}

export interface SceneTemplateDefinition {
  kind: SceneKind;
  label: string;
  createDefault: () => SceneNode;
  inspectorFields: SceneInspectorField[];
  validate: (scene: SceneNode) => string[];
}

export interface PipelineStepState {
  step: number;
  name: string;
  status: 'waiting' | 'running' | 'done' | 'error';
  message: string;
  logs: string[];
}

export const DEFAULT_THEME: VideoTheme = {
  bgColor: '#0d0d1a',
  primary: '#4a9eff',
  textColor: '#ffffff',
  subtitleColor: '#999999',
  boxFill: '#1a1a2e',
  boxStroke: '#333355',
  accentRed: '#ff6b6b',
  accentGreen: '#51cf66',
};

export const TRANSITION_OPTIONS: Array<{value: TransitionKind; label: string}> = [
  {value: 'fade', label: '淡入淡出'},
  {value: 'slide-right', label: '右侧滑入'},
  {value: 'slide-bottom', label: '底部滑入'},
  {value: 'wipe-left', label: '左向擦除'},
  {value: 'wipe-top', label: '上向擦除'},
  {value: 'flip-right', label: '右翻转'},
];

export function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function createDefaultTransition(
  kind: TransitionKind = 'fade',
): SceneTransition {
  return {
    kind,
    durationInFrames: VIDEO_CONFIG.defaultTransitionFrames,
  };
}

function createBaseScene(
  kind: SceneKind,
  name: string,
  text: string,
): BaseSceneNode {
  return {
    id: createId('scene'),
    kind,
    name,
    text,
    durationInFrames: VIDEO_CONFIG.fps * 4,
    transition: createDefaultTransition(),
    imageRole: '',
  };
}

function normalizeLegacySceneKind(section: LegacySection): SceneKind {
  const animationType = section.animation_type;
  const allowed: SceneKind[] = [
    'flowchart',
    'comparison',
    'list',
    'transform',
    'radial',
    'barchart',
    'timeline',
    'typewriter',
    'grid',
    'stat',
  ];

  if (
    section.visual_type === 'manim' &&
    animationType &&
    allowed.includes(animationType as SceneKind)
  ) {
    return animationType as SceneKind;
  }

  return 'ai-image';
}

function validateSceneData(scene: SceneNode): string[] {
  const issues: string[] = [];
  if (!scene.text.trim()) {
    issues.push('场景文案不能为空');
  }
  if (scene.durationInFrames <= 0) {
    issues.push('场景时长必须大于 0');
  }
  if (scene.transition.durationInFrames < 0) {
    issues.push('转场时长不能小于 0');
  }

  if (scene.kind === 'ai-image') {
    return issues;
  }

  if (!('data' in scene) || !scene.data) {
    issues.push('场景数据缺失');
  }

  return issues;
}

export const SCENE_TEMPLATE_DEFS: Record<SceneKind, SceneTemplateDefinition> = {
  'ai-image': {
    kind: 'ai-image',
    label: 'AI 图片',
    createDefault: () => ({
      ...createBaseScene('ai-image', '封面镜头', '先给结论。'),
      hookStyle: 'slam',
    } as AiImageSceneNode),
    inspectorFields: [
      {key: 'name', label: '名称', type: 'text'},
      {key: 'text', label: '文案', type: 'textarea'},
      {key: 'imageAssetId', label: '图片资产', type: 'asset', assetKind: 'image'},
      {key: 'imageRole', label: '图片角色', type: 'text'},
      {
        key: 'hookStyle',
        label: 'Hook 样式',
        type: 'select',
        options: [
          {value: '', label: '无'},
          {value: 'slam', label: 'slam'},
          {value: 'fadeUp', label: 'fadeUp'},
          {value: 'glitch', label: 'glitch'},
          {value: 'typeIn', label: 'typeIn'},
        ],
      },
      {key: 'durationInFrames', label: '时长', type: 'number'},
    ],
    validate: validateSceneData,
  },
  flowchart: {
    kind: 'flowchart',
    label: '流程图',
    createDefault: () => ({
      ...createBaseScene('flowchart', '流程图镜头', '解释流程。'),
      data: {
        title: '执行路径',
        steps: [
          {label: '输入'},
          {label: '处理'},
          {label: '输出'},
        ],
      },
    } as FlowchartSceneNode),
    inspectorFields: [
      {key: 'name', label: '名称', type: 'text'},
      {key: 'text', label: '文案', type: 'textarea'},
      {key: 'data', label: '数据 JSON', type: 'json'},
      {key: 'durationInFrames', label: '时长', type: 'number'},
    ],
    validate: validateSceneData,
  },
  comparison: {
    kind: 'comparison',
    label: '对比卡片',
    createDefault: () => ({
      ...createBaseScene('comparison', '对比镜头', '放在一起比较。'),
      data: {
        title: '前后对比',
        left: {title: '旧方案', items: ['人工', '慢', '不稳定']},
        right: {title: 'V2', items: ['自动化', '实时预览', '稳定输出']},
      },
    } as ComparisonSceneNode),
    inspectorFields: [
      {key: 'name', label: '名称', type: 'text'},
      {key: 'text', label: '文案', type: 'textarea'},
      {key: 'data', label: '数据 JSON', type: 'json'},
      {key: 'durationInFrames', label: '时长', type: 'number'},
    ],
    validate: validateSceneData,
  },
  list: {
    kind: 'list',
    label: '列表',
    createDefault: () => ({
      ...createBaseScene('list', '列表镜头', '列出重点。'),
      data: {
        title: '核心要点',
        items: ['统一数据模型', '实时预览', 'Node 渲染'],
      },
    } as ListSceneNode),
    inspectorFields: [
      {key: 'name', label: '名称', type: 'text'},
      {key: 'text', label: '文案', type: 'textarea'},
      {key: 'data', label: '数据 JSON', type: 'json'},
      {key: 'durationInFrames', label: '时长', type: 'number'},
    ],
    validate: validateSceneData,
  },
  transform: {
    kind: 'transform',
    label: '左右转换',
    createDefault: () => ({
      ...createBaseScene('transform', '转换镜头', '展示变化。'),
      data: {
        title: '架构升级',
        left: {label: 'V1', subtitle: '共享文件 + CLI'},
        right: {label: 'V2', subtitle: 'ProjectDocument + Node API'},
        details: ['预览即导出', '主题 props 化'],
      },
    } as TransformSceneNode),
    inspectorFields: [
      {key: 'name', label: '名称', type: 'text'},
      {key: 'text', label: '文案', type: 'textarea'},
      {key: 'data', label: '数据 JSON', type: 'json'},
      {key: 'durationInFrames', label: '时长', type: 'number'},
    ],
    validate: validateSceneData,
  },
  radial: {
    kind: 'radial',
    label: '辐射图',
    createDefault: () => ({
      ...createBaseScene('radial', '辐射镜头', '中心概念向外扩展。'),
      data: {
        title: '能力层',
        center: {label: 'ProjectDocument'},
        nodes: [{label: 'Scenes'}, {label: 'Assets'}, {label: 'Subtitles'}, {label: 'Audio'}],
      },
    } as RadialSceneNode),
    inspectorFields: [
      {key: 'name', label: '名称', type: 'text'},
      {key: 'text', label: '文案', type: 'textarea'},
      {key: 'data', label: '数据 JSON', type: 'json'},
      {key: 'durationInFrames', label: '时长', type: 'number'},
    ],
    validate: validateSceneData,
  },
  barchart: {
    kind: 'barchart',
    label: '柱状图',
    createDefault: () => ({
      ...createBaseScene('barchart', '柱状图镜头', '展示量化指标。'),
      data: {
        title: '收益对比',
        items: [
          {label: '稳定性', value: 92},
          {label: '预览速度', value: 88},
          {label: '扩展性', value: 95},
        ],
      },
    } as BarChartSceneNode),
    inspectorFields: [
      {key: 'name', label: '名称', type: 'text'},
      {key: 'text', label: '文案', type: 'textarea'},
      {key: 'data', label: '数据 JSON', type: 'json'},
      {key: 'durationInFrames', label: '时长', type: 'number'},
    ],
    validate: validateSceneData,
  },
  timeline: {
    kind: 'timeline',
    label: '时间线',
    createDefault: () => ({
      ...createBaseScene('timeline', '时间线镜头', '按时间解释演进。'),
      data: {
        title: '演进路径',
        events: [
          {year: 'V1', label: '脚本驱动'},
          {year: 'V2', label: '可视化编排'},
          {year: 'Next', label: '批量自动化'},
        ],
      },
    } as TimelineSceneNode),
    inspectorFields: [
      {key: 'name', label: '名称', type: 'text'},
      {key: 'text', label: '文案', type: 'textarea'},
      {key: 'data', label: '数据 JSON', type: 'json'},
      {key: 'durationInFrames', label: '时长', type: 'number'},
    ],
    validate: validateSceneData,
  },
  typewriter: {
    kind: 'typewriter',
    label: '打字机',
    createDefault: () => ({
      ...createBaseScene('typewriter', '打字机镜头', '逐字呈现重点。'),
      data: {
        lines: ['实时预览', '统一输入模型', '一次渲染完成'],
      },
    } as TypewriterSceneNode),
    inspectorFields: [
      {key: 'name', label: '名称', type: 'text'},
      {key: 'text', label: '文案', type: 'textarea'},
      {key: 'data', label: '数据 JSON', type: 'json'},
      {key: 'durationInFrames', label: '时长', type: 'number'},
    ],
    validate: validateSceneData,
  },
  grid: {
    kind: 'grid',
    label: '网格卡片',
    createDefault: () => ({
      ...createBaseScene('grid', '网格镜头', '分组展示能力。'),
      data: {
        title: 'V2 模块',
        items: [
          {label: 'Preview', subtitle: 'Player'},
          {label: 'Render', subtitle: 'Node API'},
          {label: 'Assets', subtitle: 'Uploaded'},
          {label: 'Timeline', subtitle: 'Scenes'},
        ],
      },
    } as GridSceneNode),
    inspectorFields: [
      {key: 'name', label: '名称', type: 'text'},
      {key: 'text', label: '文案', type: 'textarea'},
      {key: 'data', label: '数据 JSON', type: 'json'},
      {key: 'durationInFrames', label: '时长', type: 'number'},
    ],
    validate: validateSceneData,
  },
  stat: {
    kind: 'stat',
    label: '指标',
    createDefault: () => ({
      ...createBaseScene('stat', '指标镜头', '给出关键数据。'),
      data: {
        items: [
          {value: 1, unit: '份', label: '统一项目文档'},
          {value: 4, unit: '栏', label: '工作台布局'},
          {value: 1, unit: '次', label: '最终导出'},
        ],
      },
    } as StatSceneNode),
    inspectorFields: [
      {key: 'name', label: '名称', type: 'text'},
      {key: 'text', label: '文案', type: 'textarea'},
      {key: 'data', label: '数据 JSON', type: 'json'},
      {key: 'durationInFrames', label: '时长', type: 'number'},
    ],
    validate: validateSceneData,
  },
};

export const STEP_DEFS = [
  {step: 1, name: '校验项目'},
  {step: 2, name: '准备资源'},
  {step: 3, name: 'Bundle Remotion'},
  {step: 4, name: '选择 Composition'},
  {step: 5, name: '渲染视频'},
  {step: 6, name: '整理输出'},
] as const;

export function createInitialStepState(): PipelineStepState[] {
  return STEP_DEFS.map((item) => ({
    step: item.step,
    name: item.name,
    status: 'waiting',
    message: '',
    logs: [],
  }));
}

export function getSceneDisplayName(scene: SceneNode): string {
  return scene.name || SCENE_TEMPLATE_DEFS[scene.kind].label;
}

export function createDefaultScene(kind: SceneKind): SceneNode {
  return SCENE_TEMPLATE_DEFS[kind].createDefault();
}

export function cloneScene(scene: SceneNode): SceneNode {
  return {
    ...JSON.parse(JSON.stringify(scene)) as SceneNode,
    id: createId('scene'),
    name: `${scene.name} 副本`,
  };
}

export function clampFrame(value: number, min = 0): number {
  return Math.max(min, Math.round(value));
}

export function getAssetById(
  project: ProjectDocument,
  assetId?: string,
): ProjectAsset | undefined {
  if (!assetId) return undefined;
  return project.assets.find((asset) => asset.id === assetId);
}

export function buildRenderModel(project: ProjectDocument): RenderModel {
  const scenes: RenderScene[] = [];
  let cursor = 0;

  project.timeline.scenes.forEach((scene, index) => {
    const nextOverlap =
      index < project.timeline.scenes.length - 1
        ? Math.max(
            0,
            Math.min(scene.transition.durationInFrames, scene.durationInFrames - 1),
          )
        : 0;
    const asset = getAssetById(project, scene.imageAssetId);

    scenes.push({
      id: scene.id,
      kind: scene.kind,
      name: scene.name,
      text: scene.text,
      startFrame: cursor,
      durationInFrames: scene.durationInFrames,
      transition: scene.transition,
      imageSrc: asset?.src,
      imageRole: scene.imageRole,
      hookStyle: scene.hookStyle,
      data: 'data' in scene ? scene.data : undefined,
    });

    cursor += scene.durationInFrames - nextOverlap;
  });

  const durationInFrames = Math.max(cursor, VIDEO_CONFIG.fps);

  return {
    projectId: project.meta.id,
    width: project.meta.width,
    height: project.meta.height,
    fps: project.meta.fps,
    durationInFrames,
    theme: project.theme,
    scenes,
    subtitleConfig: project.subtitleConfig,
    subtitleCues: project.timeline.subtitleCues
      .filter((cue) => cue.endFrame > cue.startFrame)
      .map((cue) => ({
        ...cue,
        startFrame: clampFrame(cue.startFrame),
        endFrame: clampFrame(cue.endFrame),
      })),
    audioTracks: project.timeline.audioTracks
      .filter((track) => track.enabled)
      .map((track) => ({
        ...track,
        src: track.src ?? getAssetById(project, track.assetId)?.src,
      })),
  };
}

export function validateProjectDocument(project: ProjectDocument): string[] {
  const issues: string[] = [];

  if (!project.meta.name.trim()) {
    issues.push('项目名称不能为空');
  }

  if (project.meta.width <= 0 || project.meta.height <= 0 || project.meta.fps <= 0) {
    issues.push('画布尺寸和 fps 必须大于 0');
  }

  if (project.timeline.scenes.length === 0) {
    issues.push('至少需要一个场景');
  }

  for (const scene of project.timeline.scenes) {
    issues.push(...SCENE_TEMPLATE_DEFS[scene.kind].validate(scene).map((issue) => `${scene.name}: ${issue}`));
  }

  for (const cue of project.timeline.subtitleCues) {
    if (!cue.text.trim()) {
      issues.push('字幕内容不能为空');
    }
    if (cue.endFrame <= cue.startFrame) {
      issues.push(`字幕 ${cue.id} 的结束时间必须大于开始时间`);
    }
  }

  for (const track of project.timeline.audioTracks) {
    if (!track.src && !track.assetId) {
      issues.push(`音轨 ${track.label} 缺少音频来源`);
    }
    if (track.volume < 0) {
      issues.push(`音轨 ${track.label} 音量不能小于 0`);
    }
  }

  return issues;
}

export function updateProjectTimestamp(project: ProjectDocument): ProjectDocument {
  return {
    ...project,
    meta: {
      ...project.meta,
      updatedAt: new Date().toISOString(),
    },
  };
}

export function importLegacyScriptJson(
  raw: string,
  options?: {name?: string},
): LegacyImportResult {
  const parsed = JSON.parse(raw) as LegacyScriptDocument;
  if (!Array.isArray(parsed.sections) || parsed.sections.length === 0) {
    throw new Error('旧版 script.json 缺少 sections 数组');
  }

  const createdAt = new Date().toISOString();
  const warnings: string[] = [];
  const assets: ProjectAsset[] = [];
  const assetByLegacyKey = new Map<string, string>();
  const legacyImagePaths = parsed.imagePaths ?? {};

  const maybeCreateLegacyAsset = (sceneIndex: number) => {
    const candidate =
      legacyImagePaths[String(sceneIndex + 1)] ??
      legacyImagePaths[String(sceneIndex)] ??
      '';
    if (!candidate) {
      return undefined;
    }

    if (
      !candidate.startsWith('http://') &&
      !candidate.startsWith('https://') &&
      !candidate.startsWith('data:') &&
      !candidate.startsWith('/')
    ) {
      warnings.push(`旧图片路径 ${candidate} 未自动迁移，请在 V2 里重新绑定资产`);
      return undefined;
    }

    if (assetByLegacyKey.has(candidate)) {
      return assetByLegacyKey.get(candidate);
    }

    const asset: ProjectAsset = {
      id: createId('asset'),
      label: `Legacy image ${sceneIndex + 1}`,
      kind: 'image',
      src: candidate,
      sourceType: candidate.startsWith('/') ? 'generated' : 'url',
    };
    assets.push(asset);
    assetByLegacyKey.set(candidate, asset.id);
    return asset.id;
  };

  const scenes = parsed.sections.map((section, index) => {
    const text = String(section.text ?? '').trim();
    if (!text) {
      throw new Error(`旧版 section ${index + 1} 缺少 text`);
    }

    const kind = normalizeLegacySceneKind(section);
    const baseScene = createDefaultScene(kind);
    const durationFromLegacy = parsed.durations?.[index];
    const durationInFrames =
      typeof durationFromLegacy === 'number' && durationFromLegacy > 0
        ? clampFrame(durationFromLegacy * VIDEO_CONFIG.fps, 1)
        : baseScene.durationInFrames;

    const imageAssetId = maybeCreateLegacyAsset(index);

    if (kind !== 'ai-image') {
      const nextData =
        section.animation_data && typeof section.animation_data === 'object'
          ? section.animation_data
          : ('data' in baseScene ? baseScene.data : undefined);

      return {
        ...baseScene,
        id: createId('scene'),
        name: `镜头 ${index + 1}`,
        text,
        durationInFrames,
        imageRole: section.image_role ?? '',
        imageAssetId,
        data: nextData as Exclude<SceneNode, AiImageSceneNode>['data'],
      } as SceneNode;
    }

    return {
      ...baseScene,
      id: createId('scene'),
      name: `镜头 ${index + 1}`,
      text,
      durationInFrames,
      imageRole: section.image_role ?? '',
      imageAssetId,
      hookStyle: section.hook_style,
    } as SceneNode;
  });

  let cueCursor = 0;
  const subtitleCues = scenes.map((scene) => {
    const startFrame = cueCursor;
    const endFrame = startFrame + scene.durationInFrames;
    cueCursor += scene.durationInFrames - Math.min(scene.transition.durationInFrames, scene.durationInFrames - 1);
    return {
      id: createId('cue'),
      startFrame,
      endFrame,
      text: scene.text,
    };
  });

  const hasLegacyVoiceover = parsed.sections.some((section) =>
    Boolean(String(section.tts_text ?? '').trim()),
  );
  const voiceTrack: AudioTrack | null = hasLegacyVoiceover
    ? {
        id: createId('audio'),
        label: 'Legacy voiceover',
        startFrame: 0,
        durationInFrames: cueCursor || undefined,
        volume: 1,
        fadeInFrames: 6,
        fadeOutFrames: 10,
        enabled: false,
      }
    : null;

  if (hasLegacyVoiceover) {
    warnings.push('检测到旧版 TTS 文本，但未发现可直接复用的音频文件，已创建禁用的占位音轨');
  }

  const project: ProjectDocument = {
    version: 2,
    meta: {
      id: createId('project'),
      name: options?.name?.trim() || 'Migrated Legacy Script',
      width: VIDEO_CONFIG.width,
      height: VIDEO_CONFIG.height,
      fps: VIDEO_CONFIG.fps,
      createdAt,
      updatedAt: createdAt,
    },
    theme: DEFAULT_THEME,
    assets,
    timeline: {
      scenes,
      audioTracks: voiceTrack ? [voiceTrack] : [],
      subtitleCues,
    },
    subtitleConfig: {
      enabled: true,
      stylePreset: 'highlight',
      maxLines: 2,
    },
    exportPreset: {
      codec: 'h264',
      fileName: `${options?.name?.trim() || 'migrated-legacy-script'}.mp4`,
    },
    history: [],
  };

  return {
    project,
    warnings,
  };
}

export function createDemoProject(): ProjectDocument {
  const createdAt = new Date().toISOString();
  const scenes: SceneNode[] = [
    {
      ...SCENE_TEMPLATE_DEFS['ai-image'].createDefault(),
      name: '开场结论',
      text: 'V2 不再靠改源码传参，而是统一用 ProjectDocument 驱动。',
    } as AiImageSceneNode,
    {
      ...SCENE_TEMPLATE_DEFS.list.createDefault(),
      name: '核心原则',
      text: '预览和导出共用输入模型，所有资源都走 props 和资产引用。',
      durationInFrames: VIDEO_CONFIG.fps * 5,
      transition: createDefaultTransition('slide-right'),
      data: {
        title: 'V2 原则',
        items: ['ProjectDocument', 'Player 实时预览', 'Node API 渲染'],
      },
    } as ListSceneNode,
    {
      ...SCENE_TEMPLATE_DEFS.timeline.createDefault(),
      name: '迁移路径',
      text: '先统一数据模型，再切服务端渲染，最后搭时间轴工作台。',
      durationInFrames: VIDEO_CONFIG.fps * 5,
      transition: createDefaultTransition('wipe-left'),
    } as TimelineSceneNode,
  ];

  return {
    version: 2,
    meta: {
      id: createId('project'),
      name: 'remotion-short-video V2',
      width: VIDEO_CONFIG.width,
      height: VIDEO_CONFIG.height,
      fps: VIDEO_CONFIG.fps,
      createdAt,
      updatedAt: createdAt,
    },
    theme: DEFAULT_THEME,
    assets: [],
    timeline: {
      scenes,
      audioTracks: [],
      subtitleCues: [
        {
          id: createId('cue'),
          startFrame: 0,
          endFrame: VIDEO_CONFIG.fps * 2,
          text: '统一输入模型，统一预览与导出。',
        },
        {
          id: createId('cue'),
          startFrame: VIDEO_CONFIG.fps * 2,
          endFrame: VIDEO_CONFIG.fps * 5,
          text: '用 Player 预览，用 renderMedia 导出。',
        },
      ],
    },
    subtitleConfig: {
      enabled: true,
      stylePreset: 'highlight',
      maxLines: 2,
    },
    exportPreset: {
      codec: 'h264',
      fileName: 'remotion-short-video-v2.mp4',
    },
    history: [],
  };
}

const sharedProjectRuntime = {
  DEFAULT_THEME,
  importLegacyScriptJson,
  SCENE_TEMPLATE_DEFS,
  STEP_DEFS,
  TRANSITION_OPTIONS,
  VIDEO_CONFIG,
  buildRenderModel,
  clampFrame,
  cloneScene,
  createDefaultScene,
  createDefaultTransition,
  createDemoProject,
  createId,
  createInitialStepState,
  getAssetById,
  getSceneDisplayName,
  updateProjectTimestamp,
  validateProjectDocument,
};

export default sharedProjectRuntime;
