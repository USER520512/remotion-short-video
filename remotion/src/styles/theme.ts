import {
  DEFAULT_THEME,
  VIDEO_CONFIG,
  type VideoTheme,
} from '../../../shared/project';

export interface RenderTheme extends VideoTheme {
  fontFamily: string;
  fontBold: string;
}

const DEFAULT_RENDER_THEME: RenderTheme = {
  ...DEFAULT_THEME,
  fontFamily: '"PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif',
  fontBold: '"PingFang SC Semibold", "Noto Sans SC", "Microsoft YaHei", sans-serif',
};

let activeTheme: RenderTheme = DEFAULT_RENDER_THEME;

export function setActiveTheme(theme?: Partial<VideoTheme>): void {
  activeTheme = {
    ...DEFAULT_RENDER_THEME,
    ...theme,
  };
}

export const THEME = new Proxy({} as RenderTheme, {
  get: (_target, property) => activeTheme[property as keyof RenderTheme],
}) as RenderTheme;

export const VIDEO = {
  width: VIDEO_CONFIG.width,
  height: VIDEO_CONFIG.height,
  fps: VIDEO_CONFIG.fps,
} as const;

export const TRANSITION_FRAMES = VIDEO_CONFIG.defaultTransitionFrames;

export const ANIM_RATIO = 0.4;
