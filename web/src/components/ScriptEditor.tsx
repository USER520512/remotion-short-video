import React, { useMemo, useRef } from 'react';
import { colors } from '../theme';

interface Props {
  value: string;
  onChange: (v: string) => void;
}

interface SectionPreview {
  index: number;
  text: string;
  visualType: string;
  animationType?: string;
  imageRole?: string;
}

function parseScript(json: string): { sections: SectionPreview[]; charCount: number; error: string | null } {
  if (!json.trim()) return { sections: [], charCount: 0, error: null };
  try {
    const data = JSON.parse(json);
    if (!data.sections || !Array.isArray(data.sections)) {
      return { sections: [], charCount: 0, error: '缺少 sections 数组' };
    }
    const sections: SectionPreview[] = data.sections.map((s: Record<string, string>, i: number) => ({
      index: i + 1,
      text: s.text || '',
      visualType: s.visual_type || 'ai_image',
      animationType: s.animation_type,
      imageRole: s.image_role,
    }));
    const charCount = sections.reduce((sum, s) => sum + s.text.length, 0);
    return { sections, charCount, error: null };
  } catch (e) {
    return { sections: [], charCount: 0, error: 'JSON 格式错误' };
  }
}

export const ScriptEditor: React.FC<Props> = ({ value, onChange }) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const { sections, charCount, error } = useMemo(() => parseScript(value), [value]);

  const charStatus = charCount === 0 ? 'empty' : charCount < 550 ? 'low' : charCount > 750 ? 'high' : 'ok';
  const charColor = { empty: colors.textDim, low: colors.error, high: colors.warning, ok: colors.success }[charStatus];

  const handleFileLoad = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result as string);
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <section style={sty.section}>
      <div style={sty.headerRow}>
        <span style={sty.title}>脚本编辑器</span>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: charColor, fontFamily: 'monospace' }}>
            {charCount > 0 ? `${charCount} 字` : ''}
            {charStatus === 'low' ? ' (不足 550)' : charStatus === 'high' ? ' (超过 750)' : ''}
          </span>
          <button style={sty.fileBtn} onClick={() => fileRef.current?.click()}>
            加载文件
          </button>
          <input ref={fileRef} type="file" accept=".json" onChange={handleFileLoad} style={{ display: 'none' }} />
        </div>
      </div>

      {/* Editor */}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder='粘贴 script.json 内容...'
        spellCheck={false}
        style={sty.editor}
      />

      {error && <div style={sty.error}>{error}</div>}

      {/* Sections preview */}
      {sections.length > 0 && (
        <div style={sty.preview}>
          <div style={{ fontSize: 12, color: colors.textDim, marginBottom: 6 }}>
            {sections.length} 个 Sections
          </div>
          {sections.map((s) => (
            <div key={s.index} style={sty.card}>
              <div style={sty.cardHeader}>
                <span style={sty.cardIndex}>#{s.index}</span>
                <span style={{
                  ...sty.badge,
                  background: s.visualType === 'ai_image' ? '#4a9eff20' : '#51cf6620',
                  color: s.visualType === 'ai_image' ? colors.primary : colors.success,
                }}>
                  {s.visualType === 'ai_image' ? 'AI 图' : s.animationType || 'manim'}
                </span>
                {s.imageRole && <span style={sty.role}>{s.imageRole}</span>}
              </div>
              <div style={sty.cardText}>
                {s.text.length > 60 ? s.text.slice(0, 60) + '...' : s.text}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

const sty: Record<string, React.CSSProperties> = {
  section: {
    background: colors.surface,
    borderRadius: 10,
    border: `1px solid ${colors.border}`,
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    flex: 1,
    minHeight: 0,
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: 600,
  },
  fileBtn: {
    padding: '4px 10px',
    fontSize: 11,
    background: colors.bg,
    border: `1px solid ${colors.border}`,
    borderRadius: 5,
    color: colors.textDim,
    cursor: 'pointer',
  },
  editor: {
    flex: 1,
    minHeight: 140,
    maxHeight: 300,
    padding: 12,
    background: colors.bg,
    border: `1px solid ${colors.border}`,
    borderRadius: 8,
    color: colors.text,
    fontFamily: 'Menlo, Monaco, "Courier New", monospace',
    fontSize: 12,
    lineHeight: 1.6,
    resize: 'vertical',
    outline: 'none',
    boxSizing: 'border-box',
    whiteSpace: 'pre',
    overflowWrap: 'normal',
    overflowX: 'auto',
  },
  error: {
    padding: '6px 10px',
    background: '#ff6b6b18',
    border: `1px solid ${colors.error}40`,
    borderRadius: 6,
    color: colors.error,
    fontSize: 12,
  },
  preview: {
    maxHeight: 250,
    overflowY: 'auto',
  },
  card: {
    padding: '8px 10px',
    background: colors.bg,
    borderRadius: 6,
    marginBottom: 6,
    border: `1px solid ${colors.border}`,
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  cardIndex: {
    fontSize: 11,
    fontWeight: 700,
    color: colors.primary,
    fontFamily: 'monospace',
  },
  badge: {
    fontSize: 10,
    padding: '2px 6px',
    borderRadius: 4,
    fontWeight: 600,
  },
  role: {
    fontSize: 10,
    color: colors.textDim,
    marginLeft: 'auto',
  },
  cardText: {
    fontSize: 12,
    color: colors.textDim,
    lineHeight: 1.4,
  },
};
