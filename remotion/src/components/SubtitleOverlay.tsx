import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import type {SubtitleCue, SubtitleConfig} from '../../../shared/project';
import {THEME, VIDEO} from '../styles/theme';

interface SubtitleOverlayProps {
  cues: SubtitleCue[];
  config: SubtitleConfig;
}

const CaptionCard: React.FC<{
  cue: SubtitleCue;
  preset: SubtitleConfig['stylePreset'];
}> = ({cue, preset}) => {
  const frame = useCurrentFrame();
  const progress =
    cue.endFrame > cue.startFrame
      ? (frame + cue.startFrame - cue.startFrame) /
        Math.max(cue.endFrame - cue.startFrame, 1)
      : 0;

  const accent =
    preset === 'highlight' ? THEME.primary : 'rgba(255,255,255,0.12)';

  return (
    <div
      style={{
        position: 'absolute',
        left: 72,
        right: 72,
        bottom: 120,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          maxWidth: VIDEO.width - 144,
          padding: '20px 28px',
          borderRadius: 24,
          border: `1px solid ${THEME.boxStroke}`,
          background:
            preset === 'highlight'
              ? 'rgba(7, 11, 23, 0.78)'
              : 'rgba(10, 12, 18, 0.65)',
          boxShadow:
            preset === 'highlight'
              ? `0 10px 36px ${THEME.primary}26`
              : '0 10px 30px rgba(0,0,0,0.25)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {preset === 'highlight' ? (
          <div
            style={{
              position: 'absolute',
              left: 0,
              bottom: 0,
              height: 4,
              width: `${Math.max(8, Math.min(100, progress * 100))}%`,
              background: accent,
            }}
          />
        ) : null}
        <div
          style={{
            color: THEME.textColor,
            fontSize: 32,
            lineHeight: 1.45,
            textAlign: 'center',
            fontFamily: THEME.fontBold,
            whiteSpace: 'pre-wrap',
          }}
        >
          {cue.text}
        </div>
      </div>
    </div>
  );
};

export const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({
  cues,
  config,
}) => {
  return (
    <>
      {cues.map((cue) => (
        <Sequence
          key={cue.id}
          from={cue.startFrame}
          durationInFrames={Math.max(1, cue.endFrame - cue.startFrame)}
        >
          <CaptionCard cue={cue} preset={config.stylePreset} />
        </Sequence>
      ))}
    </>
  );
};
