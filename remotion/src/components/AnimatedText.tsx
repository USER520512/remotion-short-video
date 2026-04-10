import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {THEME} from '../styles/theme';

type AnimMode = 'fadeIn' | 'slideRight' | 'slideUp' | 'spring';

interface AnimatedTextProps {
  text: string;
  fontSize?: number;
  color?: string;
  bold?: boolean;
  delay?: number;
  mode?: AnimMode;
  style?: React.CSSProperties;
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  fontSize = 28,
  color = THEME.textColor,
  bold = false,
  delay = 0,
  mode = 'spring',
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const delayedFrame = Math.max(0, frame - delay);

  let opacity: number;
  let translateX = 0;
  let translateY = 0;
  let scale = 1;

  if (mode === 'fadeIn') {
    opacity = interpolate(delayedFrame, [0, fps * 0.4], [0, 1], {
      extrapolateRight: 'clamp',
    });
  } else if (mode === 'slideRight') {
    const progress = spring({frame: delayedFrame, fps, config: {damping: 18, stiffness: 120}});
    opacity = progress;
    translateX = interpolate(progress, [0, 1], [40, 0]);
  } else if (mode === 'slideUp') {
    const progress = spring({frame: delayedFrame, fps, config: {damping: 18, stiffness: 120}});
    opacity = progress;
    translateY = interpolate(progress, [0, 1], [30, 0]);
  } else {
    const progress = spring({frame: delayedFrame, fps, config: {damping: 15, stiffness: 100}});
    opacity = progress;
    scale = interpolate(progress, [0, 1], [0.9, 1]);
  }

  return (
    <div
      style={{
        opacity,
        transform: `translate(${translateX}px, ${translateY}px) scale(${scale})`,
        fontSize,
        color,
        fontFamily: bold ? THEME.fontBold : THEME.fontFamily,
        fontWeight: bold ? 600 : 400,
        lineHeight: 1.5,
        textAlign: 'center',
        ...style,
      }}
    >
      {text}
    </div>
  );
};
