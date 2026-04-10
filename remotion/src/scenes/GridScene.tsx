import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {GlowBackground} from '../components/GlowBackground';
import {AnimatedText} from '../components/AnimatedText';
import {THEME, ANIM_RATIO} from '../styles/theme';
import type {GridData} from '../types';

interface GridSceneProps {
  data: GridData;
  imageRole?: string;
  durationInFrames: number;
}

export const GridScene: React.FC<GridSceneProps> = ({
  data,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const items = data.items ?? [];
  const n = items.length;
  const cols = n <= 4 ? 2 : 3;
  const animFrames = durationInFrames * ANIM_RATIO;
  const staggerDelay = n > 0 ? animFrames / (n + 1) : animFrames;

  const gridTop = data.title ? 400 : 320;
  const cardW = cols === 2 ? 420 : 280;
  const cardH = cols === 2 ? 260 : 220;
  const gapX = cols === 2 ? 60 : 40;
  const gapY = 40;
  const gridW = cols * cardW + (cols - 1) * gapX;
  const startX = (1080 - gridW) / 2;

  return (
    <GlowBackground>
      {data.title && (
        <div style={{position: 'absolute', top: 220, left: 0, right: 0, textAlign: 'center'}}>
          <AnimatedText text={data.title} fontSize={42} color={THEME.primary} bold delay={0} mode="slideUp" />
        </div>
      )}

      {items.map((item, i) => {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const delay = Math.round(staggerDelay * (i + 1));

        const progress = spring({
          frame: Math.max(0, frame - delay),
          fps,
          config: {damping: 15, stiffness: 100},
        });

        const x = startX + col * (cardW + gapX);
        const y = gridTop + row * (cardH + gapY);
        const scale = interpolate(progress, [0, 1], [0.85, 1]);

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: y,
              left: x,
              width: cardW,
              height: cardH,
              backgroundColor: THEME.boxFill,
              border: `2px solid ${THEME.boxStroke}`,
              borderRadius: 14,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
              boxSizing: 'border-box',
              opacity: progress,
              transform: `scale(${scale})`,
            }}
          >
            {item.icon && (
              <div style={{fontSize: 40, marginBottom: 12}}>
                {item.icon}
              </div>
            )}
            <div
              style={{
                fontSize: cols === 2 ? 26 : 22,
                color: THEME.textColor,
                fontFamily: THEME.fontBold,
                textAlign: 'center',
                lineHeight: 1.4,
              }}
            >
              {item.label}
            </div>
            {item.subtitle && (
              <div
                style={{
                  fontSize: cols === 2 ? 18 : 16,
                  color: THEME.subtitleColor,
                  fontFamily: THEME.fontFamily,
                  textAlign: 'center',
                  marginTop: 8,
                  lineHeight: 1.3,
                }}
              >
                {item.subtitle}
              </div>
            )}
          </div>
        );
      })}
    </GlowBackground>
  );
};
