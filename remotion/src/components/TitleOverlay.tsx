import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {THEME, VIDEO} from '../styles/theme';

interface TitleOverlayProps {
  text: string;
  durationInFrames: number;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  text,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  if (!text) return null;

  const fadeInEnd = fps * 0.3;
  const fadeOutStart = durationInFrames - fps * 0.4;

  const enterProgress = spring({
    frame,
    fps,
    config: {damping: 14, stiffness: 80},
  });

  const exitOpacity =
    frame > fadeOutStart
      ? interpolate(frame, [fadeOutStart, durationInFrames], [1, 0], {
          extrapolateRight: 'clamp',
        })
      : 1;

  const opacity = enterProgress * exitOpacity;
  const translateY = interpolate(enterProgress, [0, 1], [20, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        top: VIDEO.height * 0.2,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        opacity,
        transform: `translateY(${translateY}px)`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          padding: '12px 36px',
          borderRadius: 8,
          background: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <span
          style={{
            fontSize: 48,
            color: THEME.textColor,
            fontFamily: THEME.fontBold,
            textShadow: '0 2px 12px rgba(0,0,0,0.6)',
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
};
