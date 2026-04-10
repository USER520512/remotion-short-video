import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {GlowBackground} from '../components/GlowBackground';
import {AnimatedText} from '../components/AnimatedText';
import {InfoBox} from '../components/InfoBox';

import {THEME, ANIM_RATIO} from '../styles/theme';
import type {TransformData} from '../types';

interface TransformSceneProps {
  data: TransformData;
  imageRole?: string;
  durationInFrames: number;
}

export const TransformScene: React.FC<TransformSceneProps> = ({
  data,
  imageRole,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const leftD = data.left ?? {label: ''};
  const rightD = data.right ?? {label: ''};
  const details = data.details ?? [];

  const animFrames = durationInFrames * ANIM_RATIO;
  const totalSteps = 3 + details.length + (data.title ? 1 : 0);
  const stepTime = animFrames / totalSteps;

  let stepIdx = 0;
  const titleDelay = data.title ? Math.round(stepTime * stepIdx++) : 0;
  const leftDelay = Math.round(stepTime * stepIdx++);
  const arrowDelay = Math.round(stepTime * stepIdx++);
  const rightDelay = Math.round(stepTime * stepIdx++);

  const boxY = 420;

  return (
    <GlowBackground>

      {data.title && (
        <div style={{position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center'}}>
          <AnimatedText text={data.title} fontSize={40} color={THEME.primary} bold delay={titleDelay} mode="slideUp" />
        </div>
      )}

      {/* Left box */}
      <div style={{position: 'absolute', top: boxY, left: 60}}>
        <InfoBox width={380} height={200} delay={leftDelay} direction="left">
          <AnimatedText text={leftD.label} fontSize={28} bold delay={leftDelay + 8} mode="fadeIn" />
          {leftD.subtitle && (
            <AnimatedText text={leftD.subtitle} fontSize={18} color={THEME.subtitleColor} delay={leftDelay + 16} mode="fadeIn" />
          )}
        </InfoBox>
      </div>

      {/* Arrow */}
      <TransformArrow delay={arrowDelay} y={boxY + 80} />

      {/* Right box */}
      <div style={{position: 'absolute', top: boxY, right: 60}}>
        <InfoBox width={380} height={200} delay={rightDelay} direction="right">
          <AnimatedText text={rightD.label} fontSize={28} bold delay={rightDelay + 8} mode="fadeIn" />
          {rightD.subtitle && (
            <AnimatedText text={rightD.subtitle} fontSize={18} color={THEME.subtitleColor} delay={rightDelay + 16} mode="fadeIn" />
          )}
        </InfoBox>
      </div>

      {/* Details */}
      {details.map((detail, i) => {
        const detailDelay = Math.round(stepTime * (stepIdx + i));
        return (
          <div key={i} style={{position: 'absolute', top: boxY + 260 + i * 80, left: 120, right: 120}}>
            <AnimatedText
              text={`✦  ${detail}`}
              fontSize={24}
              delay={detailDelay}
              mode="slideRight"
              style={{textAlign: 'left'}}
            />
          </div>
        );
      })}
    </GlowBackground>
  );
};

const TransformArrow: React.FC<{delay: number; y: number}> = ({delay, y}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const progress = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {damping: 14, stiffness: 100},
  });

  const width = interpolate(progress, [0, 1], [0, 100]);
  const pulse = 0.7 + Math.sin(frame * 0.06) * 0.3;

  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        alignItems: 'center',
        opacity: progress,
      }}
    >
      <div
        style={{
          width,
          height: 3,
          backgroundColor: THEME.primary,
          boxShadow: `0 0 ${12 * pulse}px ${THEME.primary}60`,
        }}
      />
      <div
        style={{
          width: 0,
          height: 0,
          borderTop: '10px solid transparent',
          borderBottom: '10px solid transparent',
          borderLeft: `14px solid ${THEME.primary}`,
        }}
      />
    </div>
  );
};
