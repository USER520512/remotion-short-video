import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {THEME} from '../styles/theme';

interface InfoBoxProps {
  width?: number;
  height?: number;
  delay?: number;
  direction?: 'left' | 'right' | 'center';
  borderColor?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export const InfoBox: React.FC<InfoBoxProps> = ({
  width = 350,
  height = 160,
  delay = 0,
  direction = 'center',
  borderColor = THEME.boxStroke,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const delayedFrame = Math.max(0, frame - delay);
  const progress = spring({
    frame: delayedFrame,
    fps,
    config: {damping: 16, stiffness: 100},
  });

  const slideOffset =
    direction === 'left' ? -60 : direction === 'right' ? 60 : 0;
  const translateX = interpolate(progress, [0, 1], [slideOffset, 0]);
  const scale = interpolate(progress, [0, 1], [0.92, 1]);

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: THEME.boxFill,
        border: `2px solid ${borderColor}`,
        borderRadius: 12,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: progress,
        transform: `translateX(${translateX}px) scale(${scale})`,
        padding: '16px 20px',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
