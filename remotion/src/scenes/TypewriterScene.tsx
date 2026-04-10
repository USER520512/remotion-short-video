import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {GlowBackground} from '../components/GlowBackground';
import {THEME, ANIM_RATIO} from '../styles/theme';
import type {TypewriterData} from '../types';

interface TypewriterSceneProps {
  data: TypewriterData;
  imageRole?: string;
  durationInFrames: number;
}

export const TypewriterScene: React.FC<TypewriterSceneProps> = ({
  data,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const lines = data.lines ?? [];
  const totalChars = lines.reduce((sum, l) => sum + l.length, 0);
  const animFrames = durationInFrames * ANIM_RATIO;
  const pauseFrames = 12;

  let charsSoFar = 0;
  const lineStartY = 600;
  const lineGap = 100;

  const cursorOpacity = interpolate(
    Math.sin(frame * 0.15),
    [-1, 1],
    [0, 1],
  );

  let globalCharIndex = 0;

  return (
    <GlowBackground>
      <div
        style={{
          position: 'absolute',
          top: lineStartY,
          left: 100,
          right: 100,
        }}
      >
        {lines.map((line, lineIdx) => {
          const lineStart = charsSoFar;
          charsSoFar += line.length;

          const framesPerChar = totalChars > 0 ? (animFrames - pauseFrames * lines.length) / totalChars : 1;
          const lineStartFrame = lineStart * framesPerChar + lineIdx * pauseFrames;

          const charsToShow = Math.max(
            0,
            Math.min(
              line.length,
              Math.floor((frame - lineStartFrame) / framesPerChar),
            ),
          );

          const visibleText = line.slice(0, charsToShow);
          const isCurrentLine = charsToShow > 0 && charsToShow < line.length;
          const lineComplete = charsToShow >= line.length;

          const isLastLine = lineIdx === lines.length - 1;
          const showCursor = isCurrentLine || (isLastLine && lineComplete);

          const lineCharStart = globalCharIndex;
          globalCharIndex += line.length;

          const lineOpacity = frame >= lineStartFrame ? 1 : 0;

          return (
            <div
              key={lineIdx}
              style={{
                marginBottom: lineGap,
                opacity: lineOpacity,
                minHeight: 60,
              }}
            >
              <span
                style={{
                  fontSize: 44,
                  color: THEME.textColor,
                  fontFamily: THEME.fontBold,
                  lineHeight: 1.6,
                  letterSpacing: 1,
                }}
              >
                {visibleText}
              </span>
              {showCursor && (
                <span
                  style={{
                    display: 'inline-block',
                    width: 3,
                    height: 48,
                    backgroundColor: THEME.primary,
                    marginLeft: 4,
                    verticalAlign: 'middle',
                    opacity: cursorOpacity,
                    boxShadow: `0 0 8px ${THEME.primary}80`,
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </GlowBackground>
  );
};
