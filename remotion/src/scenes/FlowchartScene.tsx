import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {GlowBackground} from '../components/GlowBackground';
import {AnimatedText} from '../components/AnimatedText';
import {InfoBox} from '../components/InfoBox';

import {THEME, ANIM_RATIO} from '../styles/theme';
import type {FlowchartData} from '../types';

interface FlowchartSceneProps {
  data: FlowchartData;
  imageRole?: string;
  durationInFrames: number;
}

export const FlowchartScene: React.FC<FlowchartSceneProps> = ({
  data,
  imageRole,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const steps = data.steps ?? [];
  const n = steps.length;
  const animFrames = durationInFrames * ANIM_RATIO;
  const perStep = n > 0 ? animFrames / (n * 2 + 1) : animFrames;

  const boxH = 140;
  const gap = 50;
  const arrowH = 40;
  const totalH = n * boxH + (n - 1) * (gap + arrowH);
  const startY = (1920 - totalH) / 2 - 60;

  return (
    <GlowBackground>

      {/* Title */}
      <div style={{position: 'absolute', top: 160, left: 0, right: 0, textAlign: 'center'}}>
        <AnimatedText
          text={data.title ?? ''}
          fontSize={42}
          color={THEME.primary}
          bold
          delay={0}
          mode="slideUp"
        />
      </div>

      {/* Steps */}
      {steps.map((step, i) => {
        const stepDelay = Math.round(perStep * (i * 2 + 1));
        const arrowDelay = Math.round(perStep * (i * 2 + 2));
        const y = startY + i * (boxH + gap + arrowH);

        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
              <InfoBox width={540} height={boxH} delay={stepDelay} direction="center">
                <AnimatedText
                  text={step.label}
                  fontSize={30}
                  bold
                  delay={stepDelay + 3}
                  mode="fadeIn"
                />
                {step.subtitle && (
                  <AnimatedText
                    text={step.subtitle}
                    fontSize={18}
                    color={THEME.subtitleColor}
                    delay={stepDelay + 6}
                    mode="fadeIn"
                  />
                )}
              </InfoBox>
            </div>

            {i < n - 1 && (
              <FlowArrow
                x={540}
                y={y + boxH}
                height={gap + arrowH}
                delay={arrowDelay}
              />
            )}
          </React.Fragment>
        );
      })}
    </GlowBackground>
  );
};

const FlowArrow: React.FC<{x: number; y: number; height: number; delay: number}> = ({
  x,
  y,
  height,
  delay,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const progress = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {damping: 18, stiffness: 120},
  });

  const lineH = interpolate(progress, [0, 1], [0, height - 16]);

  return (
    <div style={{position: 'absolute', top: y, left: x, width: 2}}>
      <div
        style={{
          width: 3,
          height: lineH,
          backgroundColor: THEME.primary,
          margin: '0 auto',
          opacity: progress,
        }}
      />
      <div
        style={{
          width: 0,
          height: 0,
          borderLeft: '8px solid transparent',
          borderRight: '8px solid transparent',
          borderTop: `12px solid ${THEME.primary}`,
          margin: '0 auto',
          opacity: progress,
          marginLeft: -7,
        }}
      />
    </div>
  );
};
