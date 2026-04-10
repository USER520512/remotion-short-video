import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {THEME, VIDEO} from '../styles/theme';

interface GlowBackgroundProps {
  children: React.ReactNode;
}

export const GlowBackground: React.FC<GlowBackgroundProps> = ({children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const cycle = (frame / fps) * 0.15;
  const glowX = 50 + Math.sin(cycle * Math.PI * 2) * 15;
  const glowY = 35 + Math.cos(cycle * Math.PI * 2 * 0.7) * 10;
  const glowSize = 300 + Math.sin(cycle * Math.PI * 2 * 0.5) * 60;

  return (
    <div
      style={{
        width: VIDEO.width,
        height: VIDEO.height,
        backgroundColor: THEME.bgColor,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(${glowSize}px circle at ${glowX}% ${glowY}%, rgba(74, 158, 255, 0.06) 0%, transparent 70%)`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(400px circle at 70% 75%, rgba(74, 158, 255, 0.03) 0%, transparent 70%)`,
          pointerEvents: 'none',
        }}
      />
      {children}
    </div>
  );
};
