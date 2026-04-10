import React, { useRef, useEffect } from 'react';
import { colors } from '../theme';
import type { StepState } from '../types';
import { StepCard } from './StepCard';

interface Props {
  steps: StepState[];
  logs: string[];
  running: boolean;
}

export const PipelineFlow: React.FC<Props> = ({ steps, logs, running }) => {
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs.length]);

  return (
    <div style={sty.container}>
      <div style={sty.header}>
        <span style={sty.title}>执行流程</span>
        {running && <span style={sty.runningBadge}>运行中</span>}
      </div>

      {/* Steps */}
      <div style={sty.steps}>
        {steps.map((step, i) => (
          <StepCard key={step.step} step={step} isLast={i === steps.length - 1} />
        ))}
      </div>

      {/* Global log */}
      {logs.length > 0 && (
        <div style={sty.logSection}>
          <div style={sty.logHeader}>完整日志</div>
          <div style={sty.logBody}>
            {logs.map((line, i) => (
              <div key={i} style={sty.logLine}>{line}</div>
            ))}
            <div ref={logEndRef} />
          </div>
        </div>
      )}

      {/* Empty state */}
      {!running && logs.length === 0 && (
        <div style={sty.empty}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>🎬</div>
          <div>配置参数、加载脚本后点击「开始生成」</div>
          <div style={{ fontSize: 12, color: colors.textDim, marginTop: 4 }}>
            生成过程将在此实时显示
          </div>
        </div>
      )}

      {/* CSS animation for pulse */}
      <style>{`
        @keyframes pulse {
          0% { opacity: 1; transform: scale(1); }
          100% { opacity: 0; transform: scale(2.2); }
        }
      `}</style>
    </div>
  );
};

const sty: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    flex: 1,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: 700,
  },
  runningBadge: {
    fontSize: 11,
    padding: '3px 10px',
    background: `${colors.primary}20`,
    color: colors.primary,
    borderRadius: 10,
    fontWeight: 600,
  },
  steps: {
    display: 'flex',
    flexDirection: 'column',
  },
  logSection: {
    background: colors.surface,
    borderRadius: 10,
    border: `1px solid ${colors.border}`,
    overflow: 'hidden',
  },
  logHeader: {
    padding: '10px 14px',
    fontSize: 13,
    fontWeight: 600,
    borderBottom: `1px solid ${colors.border}`,
  },
  logBody: {
    padding: '10px 14px',
    maxHeight: 220,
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
  empty: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: colors.textDim,
    fontSize: 14,
    minHeight: 300,
  },
};
