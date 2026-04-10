import React, { useState } from 'react';
import { colors } from '../theme';
import type { StepState } from '../types';

const STEP_ICONS = ['📋', '🎤', '🖼️', '⏱️', '🎬', '📝'];

const statusStyles: Record<string, React.CSSProperties> = {
  waiting: { background: colors.border, boxShadow: 'none' },
  running: { background: colors.primary, boxShadow: `0 0 12px ${colors.primary}80` },
  done: { background: colors.success, boxShadow: `0 0 8px ${colors.success}60` },
  error: { background: colors.error, boxShadow: `0 0 8px ${colors.error}60` },
};

interface Props {
  step: StepState;
  isLast: boolean;
}

export const StepCard: React.FC<Props> = ({ step, isLast }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div style={sty.row}>
      {/* Timeline dot + line */}
      <div style={sty.timeline}>
        <div style={{ ...sty.dot, ...statusStyles[step.status] }}>
          {step.status === 'running' && <div style={sty.pulse} />}
        </div>
        {!isLast && (
          <div style={{
            ...sty.line,
            background: step.status === 'done' ? colors.success : colors.border,
          }} />
        )}
      </div>

      {/* Content */}
      <div
        style={{
          ...sty.card,
          borderColor: step.status === 'running' ? colors.primary : step.status === 'error' ? colors.error : colors.border,
        }}
        onClick={() => step.logs.length > 0 && setExpanded(!expanded)}
      >
        <div style={sty.cardTop}>
          <span style={sty.icon}>{STEP_ICONS[step.step - 1]}</span>
          <span style={sty.stepNum}>步骤 {step.step}</span>
          <span style={sty.name}>{step.name}</span>
          <span style={{
            ...sty.status,
            color: step.status === 'done' ? colors.success : step.status === 'error' ? colors.error : step.status === 'running' ? colors.primary : colors.textDim,
          }}>
            {step.status === 'waiting' && '等待中'}
            {step.status === 'running' && '执行中'}
            {step.status === 'done' && '完成'}
            {step.status === 'error' && '失败'}
          </span>
          {step.logs.length > 0 && (
            <span style={{
              fontSize: 10,
              color: colors.textDim,
              transform: expanded ? 'rotate(180deg)' : 'none',
              transition: 'transform .2s',
            }}>▾</span>
          )}
        </div>

        {step.message && (
          <div style={{
            fontSize: 12,
            color: step.status === 'error' ? colors.error : colors.textDim,
            marginTop: 4,
            paddingLeft: 28,
          }}>
            {step.message}
          </div>
        )}

        {expanded && step.logs.length > 0 && (
          <div style={sty.logs}>
            {step.logs.map((line, i) => (
              <div key={i} style={sty.logLine}>{line}</div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const sty: Record<string, React.CSSProperties> = {
  row: {
    display: 'flex',
    gap: 14,
    minHeight: 56,
  },
  timeline: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: 20,
    flexShrink: 0,
    paddingTop: 4,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    position: 'relative',
    transition: 'background .3s, box-shadow .3s',
    flexShrink: 0,
  },
  pulse: {
    position: 'absolute',
    inset: -4,
    borderRadius: '50%',
    border: `2px solid ${colors.primary}`,
    animation: 'pulse 1.5s ease-out infinite',
  },
  line: {
    width: 2,
    flex: 1,
    marginTop: 4,
    borderRadius: 1,
    transition: 'background .3s',
  },
  card: {
    flex: 1,
    background: colors.surface,
    border: '1px solid',
    borderRadius: 8,
    padding: '10px 14px',
    cursor: 'pointer',
    transition: 'border-color .3s',
    marginBottom: 4,
  },
  cardTop: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  icon: {
    fontSize: 16,
  },
  stepNum: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: colors.textDim,
  },
  name: {
    fontSize: 13,
    fontWeight: 600,
    flex: 1,
  },
  status: {
    fontSize: 11,
    fontWeight: 600,
  },
  logs: {
    marginTop: 8,
    padding: '8px 10px',
    background: colors.bg,
    borderRadius: 6,
    maxHeight: 180,
    overflowY: 'auto',
    fontFamily: 'Menlo, Monaco, "Courier New", monospace',
    fontSize: 11,
    lineHeight: 1.5,
  },
  logLine: {
    color: colors.textDim,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-all',
  },
};
