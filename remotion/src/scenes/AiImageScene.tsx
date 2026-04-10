import React from 'react';
import {
  useCurrentFrame,
  useVideoConfig,
  Img,
  interpolate,
} from 'remotion';
import {THEME, VIDEO} from '../styles/theme';
import {HookOverlay} from '../components/HookOverlay';
import type {HookStyle} from '../components/HookOverlay';
import {resolveMediaSrc} from '../resolve-media-src';

interface AiImageSceneProps {
  imagePath: string;
  imageRole?: string;
  durationInFrames: number;
  hookText?: string;
  hookStyle?: HookStyle;
}

export const AiImageScene: React.FC<AiImageSceneProps> = ({
  imagePath,
  imageRole,
  durationInFrames,
  hookText,
  hookStyle,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const resolvedSrc = resolveMediaSrc(imagePath);

  const kenBurnsProgress = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const startScale = hookStyle === 'slam' ? 1.15 : 1.0;
  const scale = interpolate(kenBurnsProgress, [0, 1], [startScale, 1.08]);
  const translateX = interpolate(kenBurnsProgress, [0, 1], [0, -15]);
  const translateY = interpolate(kenBurnsProgress, [0, 1], [0, -8]);

  const fadeInDur = hookStyle === 'typeIn' ? 0.5 : 0.3;
  const fadeIn = interpolate(frame, [0, fps * fadeInDur], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const glitchFlash =
    hookStyle === 'glitch' && frame >= 4 && frame <= 8
      ? interpolate(frame, [4, 6, 8], [0, 0.15, 0])
      : 0;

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
          inset: -40,
          opacity: fadeIn,
          transform: `scale(${scale}) translate(${translateX}px, ${translateY}px)`,
        }}
      >
        {resolvedSrc ? (
          <Img
            src={resolvedSrc}
            style={{
              width: VIDEO.width + 80,
              height: VIDEO.height + 80,
              objectFit: 'cover',
            }}
          />
        ) : (
          <div
            style={{
              width: VIDEO.width + 80,
              height: VIDEO.height + 80,
              background:
                `radial-gradient(circle at 20% 20%, ${THEME.primary}55 0%, transparent 38%),
                radial-gradient(circle at 80% 10%, ${THEME.accentGreen}44 0%, transparent 30%),
                linear-gradient(135deg, ${THEME.bgColor}, #0a1228)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: THEME.subtitleColor,
              fontFamily: THEME.fontBold,
              fontSize: 32,
              letterSpacing: 2,
            }}
          >
            {imageRole || 'NO IMAGE'}
          </div>
        )}
      </div>

      {/* Bottom vignette for text readability */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: VIDEO.height * 0.4,
          background:
            'linear-gradient(transparent, rgba(0,0,0,0.6))',
          pointerEvents: 'none',
        }}
      />

      {/* Top vignette */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: VIDEO.height * 0.15,
          background:
            'linear-gradient(rgba(0,0,0,0.4), transparent)',
          pointerEvents: 'none',
        }}
      />

      {glitchFlash > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: `rgba(255,255,255,${glitchFlash})`,
            pointerEvents: 'none',
            zIndex: 5,
          }}
        />
      )}

      {hookText && hookStyle && (
        <HookOverlay text={hookText} hookStyle={hookStyle} />
      )}
    </div>
  );
};
