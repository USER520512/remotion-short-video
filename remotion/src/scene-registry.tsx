import React from 'react';
import {fade} from '@remotion/transitions/fade';
import {flip} from '@remotion/transitions/flip';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import type {
  ComparisonData,
  FlowchartData,
  GridData,
  ListData,
  RadialData,
  RenderScene,
  StatData,
  TimelineData,
  TransformData,
  TransitionKind,
  TypewriterData,
  BarChartData,
} from './types';
import {AiImageScene} from './scenes/AiImageScene';
import {BarChartScene} from './scenes/BarChartScene';
import {ComparisonScene} from './scenes/ComparisonScene';
import {FlowchartScene} from './scenes/FlowchartScene';
import {GridScene} from './scenes/GridScene';
import {ListScene} from './scenes/ListScene';
import {RadialScene} from './scenes/RadialScene';
import {StatScene} from './scenes/StatScene';
import {TimelineScene} from './scenes/TimelineScene';
import {TransformScene} from './scenes/TransformScene';
import {TypewriterScene} from './scenes/TypewriterScene';

type SceneComponent = React.FC<{scene: RenderScene}>;

const AiImageRenderer: SceneComponent = ({scene}) => (
  <AiImageScene
    imagePath={scene.imageSrc ?? ''}
    imageRole={scene.imageRole}
    durationInFrames={scene.durationInFrames}
    hookText={scene.text}
    hookStyle={scene.hookStyle}
  />
);

const FlowchartRenderer: SceneComponent = ({scene}) => (
  <FlowchartScene
    data={(scene.data ?? {title: '', steps: []}) as FlowchartData}
    imageRole={scene.imageRole}
    durationInFrames={scene.durationInFrames}
  />
);

const ComparisonRenderer: SceneComponent = ({scene}) => (
  <ComparisonScene
    data={
      (scene.data ?? {
        left: {title: '', items: []},
        right: {title: '', items: []},
      }) as ComparisonData
    }
    imageRole={scene.imageRole}
    durationInFrames={scene.durationInFrames}
  />
);

const ListRenderer: SceneComponent = ({scene}) => (
  <ListScene
    data={(scene.data ?? {title: '', items: []}) as ListData}
    imageRole={scene.imageRole}
    durationInFrames={scene.durationInFrames}
  />
);

const TransformRenderer: SceneComponent = ({scene}) => (
  <TransformScene
    data={
      (scene.data ?? {
        left: {label: ''},
        right: {label: ''},
      }) as TransformData
    }
    imageRole={scene.imageRole}
    durationInFrames={scene.durationInFrames}
  />
);

const RadialRenderer: SceneComponent = ({scene}) => (
  <RadialScene
    data={
      (scene.data ?? {
        center: {label: ''},
        nodes: [],
      }) as RadialData
    }
    imageRole={scene.imageRole}
    durationInFrames={scene.durationInFrames}
  />
);

const BarChartRenderer: SceneComponent = ({scene}) => (
  <BarChartScene
    data={(scene.data ?? {items: []}) as BarChartData}
    imageRole={scene.imageRole}
    durationInFrames={scene.durationInFrames}
  />
);

const TimelineRenderer: SceneComponent = ({scene}) => (
  <TimelineScene
    data={(scene.data ?? {events: []}) as TimelineData}
    imageRole={scene.imageRole}
    durationInFrames={scene.durationInFrames}
  />
);

const TypewriterRenderer: SceneComponent = ({scene}) => (
  <TypewriterScene
    data={(scene.data ?? {lines: []}) as TypewriterData}
    imageRole={scene.imageRole}
    durationInFrames={scene.durationInFrames}
  />
);

const GridRenderer: SceneComponent = ({scene}) => (
  <GridScene
    data={(scene.data ?? {items: []}) as GridData}
    imageRole={scene.imageRole}
    durationInFrames={scene.durationInFrames}
  />
);

const StatRenderer: SceneComponent = ({scene}) => (
  <StatScene
    data={(scene.data ?? {items: []}) as StatData}
    imageRole={scene.imageRole}
    durationInFrames={scene.durationInFrames}
  />
);

export const sceneRegistry: Record<RenderScene['kind'], SceneComponent> = {
  'ai-image': AiImageRenderer,
  flowchart: FlowchartRenderer,
  comparison: ComparisonRenderer,
  list: ListRenderer,
  transform: TransformRenderer,
  radial: RadialRenderer,
  barchart: BarChartRenderer,
  timeline: TimelineRenderer,
  typewriter: TypewriterRenderer,
  grid: GridRenderer,
  stat: StatRenderer,
};

export function getTransitionPresentation(kind: TransitionKind): any {
  switch (kind) {
    case 'slide-right':
      return slide({direction: 'from-right'});
    case 'slide-bottom':
      return slide({direction: 'from-bottom'});
    case 'wipe-left':
      return wipe({direction: 'from-left'});
    case 'wipe-top':
      return wipe({direction: 'from-top'});
    case 'flip-right':
      return flip({direction: 'from-right'});
    case 'fade':
    default:
      return fade();
  }
}
