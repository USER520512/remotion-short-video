import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {GlowBackground} from '../components/GlowBackground';
import {AnimatedText} from '../components/AnimatedText';
import {THEME, ANIM_RATIO} from '../styles/theme';
import type {TimelineData} from '../types';

interface TimelineSceneProps {
  data: TimelineData;
  imageRole?: string;
  durationInFrames: number;
}

export const TimelineScene: React.FC<TimelineSceneProps> = ({
  data,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const events = data.events ?? [];
  const n = events.length;
  const animFrames = durationInFrames * ANIM_RATIO;
  const stepTime = n > 0 ? animFrames / (n + 1) : animFrames;

  const lineX = 540;
  const startY = data.title ? 400 : 300;
  const eventGap = 220;

  const lineTargetH = n > 0 ? (n - 1) * eventGap + 60 : 0;
  const lineGrowProgress = spring({
    frame: Math.max(0, frame - Math.round(stepTime * 0.5)),
    fps,
    config: {damping: 30, stiffness: 60},
  });
  const lineH = lineTargetH * lineGrowProgress;

  return (
    <GlowBackground>
      {data.title && (
        <div style={{position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center'}}>
          <AnimatedText text={data.title} fontSize={42} color={THEME.primary} bold delay={0} mode="slideUp" />
        </div>
      )}

      {/* Central line */}
      <div
        style={{
          position: 'absolute',
          top: startY,
          left: lineX - 1.5,
          width: 3,
          height: lineH,
          background: `linear-gradient(${THEME.primary}80, ${THEME.primary}20)`,
        }}
      />

      {events.map((event, i) => {
        const nodeDelay = Math.round(stepTime * (i + 1));
        const progress = spring({
          frame: Math.max(0, frame - nodeDelay),
          fps,
          config: {damping: 16, stiffness: 110},
        });

        const isLeft = i % 2 === 0;
        const y = startY + i * eventGap;
        const offsetX = isLeft ? -40 : 40;
        const slideX = interpolate(progress, [0, 1], [offsetX, 0]);

        return (
          <React.Fragment key={i}>
            {/* Dot on the line */}
            <div
              style={{
                position: 'absolute',
                top: y - 8,
                left: lineX - 8,
                width: 16,
                height: 16,
                borderRadius: 8,
                backgroundColor: THEME.primary,
                border: `3px solid ${THEME.bgColor}`,
                transform: `scale(${interpolate(progress, [0, 1], [0, 1])})`,
                opacity: progress,
                boxShadow: `0 0 12px ${THEME.primary}60`,
              }}
            />

            {/* Event card */}
            <div
              style={{
                position: 'absolute',
                top: y - 30,
                left: isLeft ? 60 : lineX + 40,
                right: isLeft ? lineX + 40 : 60,
                opacity: progress,
                transform: `translateX(${slideX}px)`,
              }}
            >
              <div
                style={{
                  backgroundColor: THEME.boxFill,
                  border: `1px solid ${THEME.boxStroke}`,
                  borderRadius: 10,
                  padding: '16px 20px',
                }}
              >
                <div
                  style={{
                    fontSize: 22,
                    color: THEME.primary,
                    fontFamily: THEME.fontBold,
                    marginBottom: 6,
                  }}
                >
                  {event.year}
                </div>
                <div
                  style={{
                    fontSize: 24,
                    color: THEME.textColor,
                    fontFamily: THEME.fontBold,
                    lineHeight: 1.4,
                  }}
                >
                  {event.label}
                </div>
                {event.detail && (
                  <div
                    style={{
                      fontSize: 18,
                      color: THEME.subtitleColor,
                      fontFamily: THEME.fontFamily,
                      marginTop: 4,
                      lineHeight: 1.3,
                    }}
                  >
                    {event.detail}
                  </div>
                )}
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </GlowBackground>
  );
};
