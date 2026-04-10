import React from 'react';
import {Composition} from 'remotion';
import type {CalculateMetadataFunction} from 'remotion';
import {ShortVideo} from './ShortVideo';
import {buildRenderModel, createDemoProject, validateProjectDocument} from '../../shared/project';
import {VIDEO} from './styles/theme';
import type {ShortVideoProps} from './types';

const calculateMetadata: CalculateMetadataFunction<ShortVideoProps> = ({
  props,
}) => {
  const issues = validateProjectDocument(props.project);
  if (issues.length > 0) {
    throw new Error(issues.join('\n'));
  }

  const model = buildRenderModel(props.project);
  const durationInFrames = Math.max(VIDEO.fps, model.durationInFrames);

  return {durationInFrames, props};
};

const defaultProps: ShortVideoProps = {
  project: createDemoProject(),
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ShortVideoV2"
        component={ShortVideo}
        durationInFrames={VIDEO.fps * 10}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={defaultProps}
        calculateMetadata={calculateMetadata}
      />
      <Composition
        id="ShortVideo"
        component={ShortVideo}
        durationInFrames={VIDEO.fps * 10}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={defaultProps}
        calculateMetadata={calculateMetadata}
      />
    </>
  );
};
