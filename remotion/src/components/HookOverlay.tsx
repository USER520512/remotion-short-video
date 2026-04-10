import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {THEME, VIDEO} from '../styles/theme';

export type HookStyle = 'slam' | 'fadeUp' | 'glitch' | 'typeIn';

interface HookOverlayProps {
  text: string;
  hookStyle: HookStyle;
}

const TEXT_SHADOW = [
  '0 0 20px rgba(0,0,0,0.9)',
  '0 0 40px rgba(0,0,0,0.6)',
  '0 2px 8px rgba(0,0,0,0.8)',
  '0 0 60px rgba(0,0,0,0.4)',
].join(', ');

const GLOW_SHADOW = [
  '0 0 20px rgba(0,0,0,0.9)',
  '0 0 40px rgba(0,0,0,0.6)',
  '0 2px 8px rgba(0,0,0,0.8)',
  `0 0 30px ${THEME.primary}40`,
  `0 0 60px ${THEME.primary}20`,
].join(', ');

const baseStyle: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: VIDEO.width,
  height: VIDEO.height,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '0 60px',
  zIndex: 10,
  pointerEvents: 'none',
};

const textBase: React.CSSProperties = {
  fontSize: 72,
  fontWeight: 800,
  fontFamily: THEME.fontBold,
  color: THEME.textColor,
  textAlign: 'center',
  lineHeight: 1.3,
  letterSpacing: 2,
};

const SlamHook: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const slamProgress = spring({
    frame,
    fps,
    config: {damping: 12, stiffness: 200, mass: 0.8},
  });

  const scale = interpolate(slamProgress, [0, 1], [2.5, 1]);
  const opacity = interpolate(slamProgress, [0, 0.3, 1], [0, 1, 1]);

  const shakeFrame = frame - Math.round(fps * 0.15);
  const shake =
    shakeFrame > 0 && shakeFrame < 12
      ? Math.sin(shakeFrame * 2) * interpolate(shakeFrame, [0, 12], [4, 0])
      : 0;

  const fadeOut = interpolate(frame, [fps * 1.8, fps * 2.3], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={baseStyle}>
      <div
        style={{
          ...textBase,
          textShadow: TEXT_SHADOW,
          opacity: opacity * fadeOut,
          transform: `scale(${scale}) translateX(${shake}px)`,
          marginTop: -VIDEO.height * 0.1,
        }}
      >
        {text}
      </div>
    </div>
  );
};

const FadeUpHook: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const progress = spring({
    frame,
    fps,
    config: {damping: 22, stiffness: 80},
  });

  const translateY = interpolate(progress, [0, 1], [60, 0]);
  const opacity = interpolate(progress, [0, 1], [0, 1]);

  const fadeOut = interpolate(frame, [fps * 1.8, fps * 2.3], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={baseStyle}>
      <div
        style={{
          ...textBase,
          textShadow: GLOW_SHADOW,
          opacity: opacity * fadeOut,
          transform: `translateY(${translateY}px)`,
          marginTop: -VIDEO.height * 0.1,
        }}
      >
        {text}
      </div>
    </div>
  );
};

const GlitchHook: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const appearFrame = 6;
  const opacity = frame >= appearFrame ? 1 : 0;

  const glitchPhases = [
    {start: 10, end: 16},
    {start: 24, end: 28},
    {start: 38, end: 42},
  ];

  let offsetX = 0;
  let clipShift = false;
  for (const phase of glitchPhases) {
    if (frame >= phase.start && frame < phase.end) {
      const t = frame - phase.start;
      offsetX = (t % 2 === 0 ? 1 : -1) * (8 + t * 3);
      clipShift = true;
      break;
    }
  }

  const fadeOut = interpolate(frame, [fps * 1.8, fps * 2.3], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={baseStyle}>
      <div
        style={{
          ...textBase,
          textShadow: clipShift
            ? `${offsetX > 0 ? 3 : -3}px 0 rgba(255,0,0,0.7), ${offsetX > 0 ? -2 : 2}px 0 rgba(0,255,255,0.7), ${TEXT_SHADOW}`
            : TEXT_SHADOW,
          opacity: opacity * fadeOut,
          transform: `translateX(${offsetX}px)`,
          marginTop: -VIDEO.height * 0.1,
        }}
      >
        {text}
      </div>
    </div>
  );
};

const TypeInHook: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const chars = text.split('');
  const framesPerChar = 4;
  const totalTypeFrames = chars.length * framesPerChar;

  const bounceDelay = totalTypeFrames + 4;
  const bounce = spring({
    frame: Math.max(0, frame - bounceDelay),
    fps,
    config: {damping: 10, stiffness: 300},
  });
  const bounceScale = interpolate(bounce, [0, 1], [1.06, 1]);

  const fadeOut = interpolate(frame, [fps * 1.8, fps * 2.3], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={baseStyle}>
      <div
        style={{
          ...textBase,
          textShadow: TEXT_SHADOW,
          opacity: fadeOut,
          transform: `scale(${bounceScale})`,
          marginTop: -VIDEO.height * 0.1,
        }}
      >
        {chars.map((char, i) => {
          const charVisible = frame >= i * framesPerChar;
          return (
            <span
              key={i}
              style={{
                opacity: charVisible ? 1 : 0,
                display: 'inline',
              }}
            >
              {char}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const HookOverlay: React.FC<HookOverlayProps> = ({text, hookStyle}) => {
  switch (hookStyle) {
    case 'slam':
      return <SlamHook text={text} />;
    case 'fadeUp':
      return <FadeUpHook text={text} />;
    case 'glitch':
      return <GlitchHook text={text} />;
    case 'typeIn':
      return <TypeInHook text={text} />;
    default:
      return <SlamHook text={text} />;
  }
};
