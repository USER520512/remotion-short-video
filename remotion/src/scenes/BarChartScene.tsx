import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {GlowBackground} from '../components/GlowBackground';
import {AnimatedText} from '../components/AnimatedText';
import {THEME, ANIM_RATIO} from '../styles/theme';
import type {BarChartData} from '../types';

interface BarChartSceneProps {
  data: BarChartData;
  imageRole?: string;
  durationInFrames: number;
}

export const BarChartScene: React.FC<BarChartSceneProps> = ({
  data,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const items = data.items ?? [];
  const n = items.length;
  const maxValue = Math.max(...items.map((d) => d.value), 1);
  const animFrames = durationInFrames * ANIM_RATIO;
  const staggerDelay = n > 0 ? animFrames / (n + 1) : animFrames;

  const chartLeft = 140;
  const chartRight = 940;
  const chartTop = 450;
  const chartBottom = 1500;
  const chartW = chartRight - chartLeft;
  const chartH = chartBottom - chartTop;
  const barGap = 30;
  const barW = n > 0 ? (chartW - barGap * (n + 1)) / n : 0;

  const defaultColors = [
    THEME.primary,
    THEME.accentGreen,
    THEME.accentRed,
    '#f59f00',
    '#cc5de8',
    '#20c997',
    '#ff922b',
    '#845ef7',
  ];

  return (
    <GlowBackground>
      {data.title && (
        <div style={{position: 'absolute', top: 240, left: 0, right: 0, textAlign: 'center'}}>
          <AnimatedText text={data.title} fontSize={42} color={THEME.primary} bold delay={0} mode="slideUp" />
        </div>
      )}

      <svg
        style={{position: 'absolute', top: 0, left: 0}}
        width={1080}
        height={1920}
      >
        {/* Y-axis */}
        <line x1={chartLeft} y1={chartTop} x2={chartLeft} y2={chartBottom} stroke={THEME.boxStroke} strokeWidth={2} />
        {/* X-axis */}
        <line x1={chartLeft} y1={chartBottom} x2={chartRight} y2={chartBottom} stroke={THEME.boxStroke} strokeWidth={2} />

        {items.map((item, i) => {
          const delay = Math.round(staggerDelay * (i + 1));
          const progress = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: {damping: 18, stiffness: 80},
          });

          const barColor = item.color ?? defaultColors[i % defaultColors.length];
          const targetH = (item.value / maxValue) * chartH * 0.85;
          const barH = targetH * progress;
          const x = chartLeft + barGap + i * (barW + barGap);
          const y = chartBottom - barH;

          const displayValue = Math.round(interpolate(progress, [0, 1], [0, item.value]));

          return (
            <React.Fragment key={i}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={6}
                fill={barColor}
                opacity={0.9}
              />
              {/* Glow effect */}
              <rect
                x={x}
                y={y}
                width={barW}
                height={Math.min(barH, 4)}
                rx={2}
                fill={barColor}
                opacity={0.6 * progress}
                filter="url(#barGlow)"
              />
              {/* Value label */}
              <text
                x={x + barW / 2}
                y={y - 16}
                textAnchor="middle"
                fill={THEME.textColor}
                fontSize={24}
                fontFamily={THEME.fontBold}
                opacity={progress}
              >
                {displayValue}
              </text>
              {/* Bottom label */}
              <text
                x={x + barW / 2}
                y={chartBottom + 40}
                textAnchor="middle"
                fill={THEME.subtitleColor}
                fontSize={20}
                fontFamily={THEME.fontFamily}
                opacity={progress}
              >
                {item.label}
              </text>
            </React.Fragment>
          );
        })}

        <defs>
          <filter id="barGlow">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>
    </GlowBackground>
  );
};
