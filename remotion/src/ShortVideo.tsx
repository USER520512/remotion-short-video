import React from 'react';
import {Audio, Sequence} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {buildRenderModel, clampFrame} from '../../shared/project';
import {sceneRegistry, getTransitionPresentation} from './scene-registry';
import {SubtitleOverlay} from './components/SubtitleOverlay';
import {resolveMediaSrc} from './resolve-media-src';
import {VIDEO, setActiveTheme} from './styles/theme';
import type {ShortVideoProps} from './types';

const AudioTrackLayer: React.FC<{
  src?: string;
  startFrame: number;
  durationInFrames?: number;
  volume: number;
  fadeInFrames: number;
  fadeOutFrames: number;
  totalDuration: number;
}> = ({
  src,
  startFrame,
  durationInFrames,
  volume,
  fadeInFrames,
  fadeOutFrames,
  totalDuration,
}) => {
  const resolvedSrc = resolveMediaSrc(src);
  if (!resolvedSrc) return null;

  const safeDuration = Math.max(
    1,
    Math.min(durationInFrames ?? totalDuration - startFrame, totalDuration - startFrame),
  );

  return (
    <Sequence from={startFrame} durationInFrames={safeDuration}>
      <Audio
        src={resolvedSrc}
        volume={(frame) => {
          const fadeIn =
            fadeInFrames > 0 ? Math.min(1, frame / fadeInFrames) : 1;
          const fadeOutStart = Math.max(0, safeDuration - fadeOutFrames);
          const fadeOut =
            fadeOutFrames > 0 && frame >= fadeOutStart
              ? Math.max(0, (safeDuration - frame) / fadeOutFrames)
              : 1;
          return Math.max(0, volume * Math.min(fadeIn, fadeOut));
        }}
      />
    </Sequence>
  );
};

export const ShortVideo: React.FC<ShortVideoProps> = ({
  project,
}) => {
  setActiveTheme(project.theme);
  const model = buildRenderModel(project);

  return (
    <div style={{width: VIDEO.width, height: VIDEO.height, position: 'relative'}}>
      <TransitionSeries>
        {model.scenes.map((scene, index) => {
          const Renderer = sceneRegistry[scene.kind];
          return (
            <React.Fragment key={scene.id}>
              <TransitionSeries.Sequence durationInFrames={scene.durationInFrames}>
                <Renderer scene={scene} />
              </TransitionSeries.Sequence>
              {index < model.scenes.length - 1 && (
                <TransitionSeries.Transition
                  presentation={getTransitionPresentation(scene.transition.kind)}
                  timing={linearTiming({
                    durationInFrames: clampFrame(scene.transition.durationInFrames, 0),
                  })}
                />
              )}
            </React.Fragment>
          );
        })}
      </TransitionSeries>

      {model.subtitleConfig.enabled ? (
        <SubtitleOverlay
          cues={model.subtitleCues}
          config={model.subtitleConfig}
        />
      ) : null}

      {model.audioTracks.map((track) => (
        <AudioTrackLayer
          key={track.id}
          src={track.src}
          startFrame={track.startFrame}
          durationInFrames={track.durationInFrames}
          volume={track.volume}
          fadeInFrames={track.fadeInFrames}
          fadeOutFrames={track.fadeOutFrames}
          totalDuration={model.durationInFrames}
        />
      ))}
    </div>
  );
};
