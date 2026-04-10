import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {GlowBackground} from '../components/GlowBackground';
import {THEME, ANIM_RATIO} from '../styles/theme';
import type {StatData} from '../types';

interface StatSceneProps {
  data: StatData;
  imageRole?: string;
  durationInFrames: number;
}

export const StatScene: React.FC<StatSceneProps> = ({
  data,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const items = data.items ?? [];
  const n = items.length;
  const animFrames = durationInFrames * ANIM_RATIO;
  const staggerDelay = n > 0 ? animFrames / (n + 1) : animFrames;

  const isHorizontal = n <= 3;
  const containerTop = isHorizontal ? 700 : 400;

  return (
    <GlowBackground>
      <div
        style={{
          position: 'absolute',
          top: containerTop,
          left: 60,
          right: 60,
          display: 'flex',
          flexDirection: isHorizontal ? 'row' : 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: isHorizontal ? 20 : 80,
          flexWrap: 'wrap',
        }}
      >
        {items.map((item, i) => {
          const delay = Math.round(staggerDelay * (i + 1));

          const progress = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: {damping: 14, stiffness: 90},
          });

          const displayValue = Math.round(
            interpolate(progress, [0, 1], [0, item.value]),
          );

          const scale = interpolate(progress, [0, 1], [0.7, 1]);

          return (
            <div
              key={i}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                opacity: progress,
                transform: `scale(${scale})`,
                minWidth: isHorizontal ? 280 : undefined,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 4,
                }}
              >
                <span
                  style={{
                    fontSize: 80,
                    color: THEME.primary,
                    fontFamily: THEME.fontBold,
                    textShadow: `0 0 30px ${THEME.primary}40`,
                  }}
                >
                  {displayValue}
                </span>
                {item.unit && (
                  <span
                    style={{
                      fontSize: 32,
                      color: THEME.primary,
                      fontFamily: THEME.fontFamily,
                      opacity: 0.8,
                    }}
                  >
                    {item.unit}
                  </span>
                )}
              </div>
              <div
                style={{
                  fontSize: 24,
                  color: THEME.subtitleColor,
                  fontFamily: THEME.fontFamily,
                  marginTop: 12,
                  textAlign: 'center',
                }}
              >
                {item.label}
              </div>
            </div>
          );
        })}
      </div>
    </GlowBackground>
  );
};
