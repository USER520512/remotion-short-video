export type {
  AudioTrack,
  BarChartData,
  ComparisonData,
  FlowchartData,
  GridData,
  HookStyleType,
  ListData,
  ProjectDocument,
  RadialData,
  RenderModel,
  RenderScene,
  SceneKind,
  SceneNode,
  StatData,
  SubtitleCue,
  SubtitleConfig,
  TimelineData,
  TransitionKind,
  TransformData,
  TypewriterData,
  VideoTheme,
} from '../../shared/project';

import type {ProjectDocument} from '../../shared/project';

export interface ShortVideoProps extends Record<string, unknown> {
  project: ProjectDocument;
}
