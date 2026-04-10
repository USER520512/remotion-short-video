import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {GlowBackground} from '../components/GlowBackground';
import {AnimatedText} from '../components/AnimatedText';
import {InfoBox} from '../components/InfoBox';

import {THEME, ANIM_RATIO} from '../styles/theme';
import type {ComparisonData} from '../types';

interface ComparisonSceneProps {
  data: ComparisonData;
  imageRole?: string;
  durationInFrames: number;
}

export const ComparisonScene: React.FC<ComparisonSceneProps> = ({
  data,
  imageRole,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const leftData = data.left ?? {title: '', items: []};
  const rightData = data.right ?? {title: '', items: []};
  const leftColor = leftData.color ?? THEME.accentRed;
  const rightColor = rightData.color ?? THEME.accentGreen;
  const nItems = Math.max(leftData.items.length, rightData.items.length);

  const animFrames = durationInFrames * ANIM_RATIO;
  const stepTime = animFrames / (3 + nItems);

  const colWidth = 420;

  return (
    <GlowBackground>

      {/* Title */}
      {data.title && (
        <div style={{position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center'}}>
          <AnimatedText text={data.title} fontSize={40} color={THEME.primary} bold delay={0} mode="slideUp" />
        </div>
      )}

      {/* Column headers */}
      <div style={{position: 'absolute', top: 340, left: 80}}>
        <AnimatedText text={leftData.title} fontSize={30} color={leftColor} bold delay={Math.round(stepTime)} mode="slideRight" />
      </div>
      <div style={{position: 'absolute', top: 340, right: 80, textAlign: 'right'}}>
        <AnimatedText text={rightData.title} fontSize={30} color={rightColor} bold delay={Math.round(stepTime)} mode="slideRight" />
      </div>

      {/* VS badge */}
      <VsBadge delay={Math.round(stepTime * 1.5)} />

      {/* Items */}
      {Array.from({length: nItems}).map((_, i) => {
        const itemDelay = Math.round(stepTime * (2.5 + i));
        const y = 440 + i * 150;

        return (
          <React.Fragment key={i}>
            {i < leftData.items.length && (
              <div style={{position: 'absolute', top: y, left: 40}}>
                <InfoBox width={colWidth} height={100} delay={itemDelay} direction="left" borderColor={leftColor}>
                  <AnimatedText text={leftData.items[i]} fontSize={22} delay={itemDelay + 4} mode="fadeIn" />
                </InfoBox>
              </div>
            )}
            {i < rightData.items.length && (
              <div style={{position: 'absolute', top: y, right: 40}}>
                <InfoBox width={colWidth} height={100} delay={itemDelay} direction="right" borderColor={rightColor}>
                  <AnimatedText text={rightData.items[i]} fontSize={22} delay={itemDelay + 4} mode="fadeIn" />
                </InfoBox>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </GlowBackground>
  );
};

const VsBadge: React.FC<{delay: number}> = ({delay}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const progress = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {damping: 12, stiffness: 100},
  });

  const scale = interpolate(progress, [0, 1], [0.3, 1]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 325,
        left: '50%',
        transform: `translateX(-50%) scale(${scale})`,
        opacity: progress,
      }}
    >
      <span
        style={{
          fontSize: 48,
          fontFamily: THEME.fontBold,
          color: THEME.primary,
          textShadow: `0 0 20px ${THEME.primary}40`,
        }}
      >
        VS
      </span>
    </div>
  );
};
