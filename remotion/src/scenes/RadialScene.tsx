import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {GlowBackground} from '../components/GlowBackground';
import {AnimatedText} from '../components/AnimatedText';
import {InfoBox} from '../components/InfoBox';

import {THEME, ANIM_RATIO} from '../styles/theme';
import type {RadialData} from '../types';

interface RadialSceneProps {
  data: RadialData;
  imageRole?: string;
  durationInFrames: number;
}

export const RadialScene: React.FC<RadialSceneProps> = ({
  data,
  imageRole,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const nodes = data.nodes ?? [];
  const n = nodes.length;
  const animFrames = durationInFrames * ANIM_RATIO;
  const totalSteps = 2 + n + (data.title ? 1 : 0);
  const stepTime = animFrames / totalSteps;

  let stepIdx = 0;
  const titleDelay = data.title ? Math.round(stepTime * stepIdx++) : 0;
  const centerDelay = Math.round(stepTime * stepIdx++);
  const linesDelay = Math.round(stepTime * stepIdx++);

  const centerX = 540;
  const centerY = 850;
  const radius = 350;

  return (
    <GlowBackground>

      {data.title && (
        <div style={{position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center'}}>
          <AnimatedText text={data.title} fontSize={40} color={THEME.primary} bold delay={titleDelay} mode="slideUp" />
        </div>
      )}

      {/* Lines from center to nodes */}
      <svg
        style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
        width={1080}
        height={1920}
      >
        {nodes.map((_, i) => {
          const angle = (Math.PI / 2) - (2 * Math.PI * i) / n;
          const nx = centerX + radius * Math.cos(angle);
          const ny = centerY - radius * Math.sin(angle);

          const lineProgress = spring({
            frame: Math.max(0, frame - linesDelay),
            fps,
            config: {damping: 20, stiffness: 80},
          });

          const endX = interpolate(lineProgress, [0, 1], [centerX, nx]);
          const endY = interpolate(lineProgress, [0, 1], [centerY, ny]);

          return (
            <line
              key={i}
              x1={centerX}
              y1={centerY}
              x2={endX}
              y2={endY}
              stroke={THEME.primary}
              strokeWidth={2}
              strokeOpacity={0.5 * lineProgress}
            />
          );
        })}
      </svg>

      {/* Center node */}
      <div
        style={{
          position: 'absolute',
          top: centerY - 80,
          left: centerX - 150,
        }}
      >
        <InfoBox width={300} height={160} delay={centerDelay} direction="center">
          <AnimatedText
            text={data.center?.label ?? ''}
            fontSize={30}
            bold
            delay={centerDelay + 4}
            mode="spring"
          />
        </InfoBox>
      </div>

      {/* Outer nodes */}
      {nodes.map((node, i) => {
        const angle = (Math.PI / 2) - (2 * Math.PI * i) / n;
        const nx = centerX + radius * Math.cos(angle);
        const ny = centerY - radius * Math.sin(angle);
        const nodeDelay = Math.round(stepTime * (stepIdx + i));

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: ny - 55,
              left: nx - 120,
            }}
          >
            <InfoBox width={240} height={110} delay={nodeDelay} direction="center">
              <AnimatedText
                text={node.label}
                fontSize={22}
                delay={nodeDelay + 3}
                mode="spring"
              />
            </InfoBox>
          </div>
        );
      })}
    </GlowBackground>
  );
};
