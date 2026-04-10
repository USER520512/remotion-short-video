import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {GlowBackground} from '../components/GlowBackground';
import {AnimatedText} from '../components/AnimatedText';

import {THEME, ANIM_RATIO} from '../styles/theme';
import type {ListData} from '../types';

interface ListSceneProps {
  data: ListData;
  imageRole?: string;
  durationInFrames: number;
}

export const ListScene: React.FC<ListSceneProps> = ({
  data,
  imageRole,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const items = (data.items ?? []).map((item) =>
    typeof item === 'string' ? {label: item, icon: undefined} : item,
  );
  const n = items.length;
  const animFrames = durationInFrames * ANIM_RATIO;
  const stepTime = n > 0 ? animFrames / (n + 1) : animFrames;

  const startY = 400;
  const rowH = 130;

  return (
    <GlowBackground>

      <div style={{position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center'}}>
        <AnimatedText text={data.title ?? ''} fontSize={42} color={THEME.primary} bold delay={0} mode="slideUp" />
      </div>

      {items.map((item, i) => {
        const itemDelay = Math.round(stepTime * (i + 1));

        return (
          <ListItem
            key={i}
            index={i}
            label={item.label}
            icon={item.icon}
            y={startY + i * rowH}
            delay={itemDelay}
          />
        );
      })}
    </GlowBackground>
  );
};

const ListItem: React.FC<{
  index: number;
  label: string;
  icon?: string;
  y: number;
  delay: number;
}> = ({index, label, icon, y, delay}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const progress = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {damping: 16, stiffness: 110},
  });

  const translateX = interpolate(progress, [0, 1], [60, 0]);

  const badgeProgress = spring({
    frame: Math.max(0, frame - delay - 8),
    fps,
    config: {damping: 12, stiffness: 140},
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: 100,
        right: 100,
        opacity: progress,
        transform: `translateX(${translateX}px)`,
        display: 'flex',
        alignItems: 'center',
        gap: 20,
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: THEME.primary,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 20,
          color: THEME.bgColor,
          fontFamily: THEME.fontBold,
          flexShrink: 0,
          transform: `scale(${interpolate(badgeProgress, [0, 1], [0.4, 1])})`,
          opacity: badgeProgress,
        }}
      >
        {icon ?? index + 1}
      </div>
      <span
        style={{
          fontSize: 28,
          color: THEME.textColor,
          fontFamily: THEME.fontFamily,
          lineHeight: 1.4,
        }}
      >
        {label}
      </span>
    </div>
  );
};
