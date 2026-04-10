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

export interface TTSConfig {
  voiceId: string;
  speed: number;
  temperature: number;
  topP: number;
}

export interface GenerateRequest {
  topic: string;
  scriptJson: string;
  theme: VideoTheme;
  ttsConfig: TTSConfig;
  subtitle: boolean;
  fishApiKey: string;
  dashscopeApiKey: string;
}

export type StepStatus = 'waiting' | 'running' | 'done' | 'error';

export interface StepState {
  step: number;
  name: string;
  status: StepStatus;
  message: string;
  logs: string[];
}

export interface PipelineState {
  jobId: string | null;
  running: boolean;
  steps: StepState[];
  videoUrl: string | null;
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

export const DEFAULT_TTS: TTSConfig = {
  voiceId: 'f7b9e9c22e5f46d087823f104018297e',
  speed: 1.3,
  temperature: 0.85,
  topP: 0.85,
};

export const STEP_NAMES = [
  '解析脚本',
  '语音合成',
  'AI 配图',
  '字幕对齐',
  'Remotion 渲染',
  '字幕叠加',
];

export function createInitialSteps(): StepState[] {
  return STEP_NAMES.map((name, i) => ({
    step: i + 1,
    name,
    status: 'waiting',
    message: '',
    logs: [],
  }));
}
