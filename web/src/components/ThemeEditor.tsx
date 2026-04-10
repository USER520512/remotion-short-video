import React, { useState } from 'react';
import { HexColorPicker } from 'react-colorful';
import { colors } from '../theme';
import type { VideoTheme } from '../types';

const THEME_FIELDS: Array<{ key: keyof VideoTheme; label: string }> = [
  { key: 'bgColor', label: '背景色' },
  { key: 'primary', label: '主色' },
  { key: 'textColor', label: '文字色' },
  { key: 'subtitleColor', label: '副标题色' },
  { key: 'boxFill', label: '卡片填充' },
  { key: 'boxStroke', label: '卡片描边' },
  { key: 'accentRed', label: '强调红' },
  { key: 'accentGreen', label: '强调绿' },
];

interface Props {
  theme: VideoTheme;
  onChange: (t: VideoTheme) => void;
}

export const ThemeEditor: React.FC<Props> = ({ theme, onChange }) => {
  const [open, setOpen] = useState(true);
  const [activeField, setActiveField] = useState<keyof VideoTheme | null>(null);

  return (
    <section style={sty.section}>
      <button style={sty.header} onClick={() => setOpen(!open)}>
        <span>视频主题</span>
        <span style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}>▾</span>
      </button>
      {open && (
        <div style={sty.body}>
          {/* Preview swatch */}
          <div style={{
            ...sty.preview,
            background: theme.bgColor,
            border: `1px solid ${theme.boxStroke}`,
          }}>
            <div style={{
              background: theme.boxFill,
              borderRadius: 6,
              padding: '10px 14px',
              border: `1px solid ${theme.boxStroke}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}>
              <span style={{ color: theme.primary, fontWeight: 700, fontSize: 13 }}>标题预览</span>
              <span style={{ color: theme.textColor, fontSize: 12 }}>正文内容示例</span>
              <span style={{ color: theme.subtitleColor, fontSize: 11 }}>副标题文字</span>
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <span style={{ color: theme.accentRed, fontSize: 11 }}>●红色</span>
                <span style={{ color: theme.accentGreen, fontSize: 11 }}>●绿色</span>
              </div>
            </div>
          </div>

          {/* Color fields */}
          <div style={sty.grid}>
            {THEME_FIELDS.map(({ key, label }) => (
              <div key={key} style={sty.field}>
                <div
                  style={{
                    ...sty.swatch,
                    background: theme[key],
                    boxShadow: activeField === key ? `0 0 0 2px ${colors.primary}` : 'none',
                  }}
                  onClick={() => setActiveField(activeField === key ? null : key)}
                />
                <span style={sty.label}>{label}</span>
              </div>
            ))}
          </div>

          {/* Inline color picker */}
          {activeField && (
            <div style={sty.pickerWrap}>
              <div style={{ fontSize: 12, color: colors.textDim, marginBottom: 6 }}>
                {THEME_FIELDS.find((f) => f.key === activeField)?.label}
              </div>
              <HexColorPicker
                color={theme[activeField]}
                onChange={(c) => onChange({ ...theme, [activeField]: c })}
                style={{ width: '100%', height: 140 }}
              />
              <input
                type="text"
                value={theme[activeField]}
                onChange={(e) => onChange({ ...theme, [activeField]: e.target.value })}
                style={sty.hexInput}
              />
            </div>
          )}
        </div>
      )}
    </section>
  );
};

const sty: Record<string, React.CSSProperties> = {
  section: {
    background: colors.surface,
    borderRadius: 10,
    overflow: 'hidden',
    border: `1px solid ${colors.border}`,
  },
  header: {
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    background: 'transparent',
    border: 'none',
    color: colors.text,
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
  body: {
    padding: '0 16px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  preview: {
    borderRadius: 8,
    padding: 12,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 8,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 6,
    border: `1px solid ${colors.border}`,
    cursor: 'pointer',
    transition: 'box-shadow .15s',
  },
  label: {
    fontSize: 10,
    color: colors.textDim,
    textAlign: 'center',
  },
  pickerWrap: {
    marginTop: 4,
  },
  hexInput: {
    marginTop: 6,
    width: '100%',
    padding: '6px 10px',
    background: colors.bg,
    border: `1px solid ${colors.border}`,
    borderRadius: 6,
    color: colors.text,
    fontSize: 12,
    fontFamily: 'monospace',
    outline: 'none',
    boxSizing: 'border-box',
  },
};
