import React, { useState } from 'react';
import { colors } from '../theme';
import type { TTSConfig } from '../types';

interface Props {
  topic: string;
  onTopicChange: (v: string) => void;
  ttsConfig: TTSConfig;
  onTTSChange: (c: TTSConfig) => void;
  subtitle: boolean;
  onSubtitleChange: (v: boolean) => void;
  fishApiKey: string;
  onFishApiKeyChange: (v: string) => void;
  dashscopeApiKey: string;
  onDashscopeApiKeyChange: (v: string) => void;
}

const SliderRow: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step, onChange }) => (
  <div style={sty.row}>
    <label style={sty.label}>{label}</label>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
      <input
        type="range"
        min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ flex: 1, accentColor: colors.primary }}
      />
      <span style={sty.sliderVal}>{value.toFixed(2)}</span>
    </div>
  </div>
);

export const ConfigPanel: React.FC<Props> = ({
  topic, onTopicChange,
  ttsConfig, onTTSChange,
  subtitle, onSubtitleChange,
  fishApiKey, onFishApiKeyChange,
  dashscopeApiKey, onDashscopeApiKeyChange,
}) => {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    basic: true,
    tts: false,
    keys: false,
  });

  const toggle = (k: string) => setOpenSections((p) => ({ ...p, [k]: !p[k] }));

  const updateTTS = (partial: Partial<TTSConfig>) => onTTSChange({ ...ttsConfig, ...partial });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {/* Basic */}
      <section style={sty.section}>
        <button style={sty.header} onClick={() => toggle('basic')}>
          <span>基本设置</span>
          <span style={{ transform: openSections.basic ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}>▾</span>
        </button>
        {openSections.basic && (
          <div style={sty.body}>
            <div style={sty.row}>
              <label style={sty.label}>主题 *</label>
              <input
                type="text"
                placeholder="视频话题"
                value={topic}
                onChange={(e) => onTopicChange(e.target.value)}
                style={sty.input}
              />
            </div>
            <div style={sty.row}>
              <label style={sty.label}>字幕</label>
              <button
                style={{
                  ...sty.toggle,
                  background: subtitle ? colors.primary : colors.border,
                }}
                onClick={() => onSubtitleChange(!subtitle)}
              >
                <div style={{
                  ...sty.toggleKnob,
                  transform: subtitle ? 'translateX(18px)' : 'translateX(0)',
                }} />
              </button>
              <span style={{ fontSize: 12, color: colors.textDim }}>{subtitle ? '开启' : '关闭'}</span>
            </div>
          </div>
        )}
      </section>

      {/* TTS */}
      <section style={sty.section}>
        <button style={sty.header} onClick={() => toggle('tts')}>
          <span>TTS 语音参数</span>
          <span style={{ transform: openSections.tts ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}>▾</span>
        </button>
        {openSections.tts && (
          <div style={sty.body}>
            <div style={sty.row}>
              <label style={sty.label}>Voice ID</label>
              <input
                type="text"
                value={ttsConfig.voiceId}
                onChange={(e) => updateTTS({ voiceId: e.target.value })}
                style={{ ...sty.input, fontFamily: 'monospace', fontSize: 11 }}
              />
            </div>
            <SliderRow label="语速" value={ttsConfig.speed} min={0.5} max={2} step={0.05} onChange={(v) => updateTTS({ speed: v })} />
            <SliderRow label="Temperature" value={ttsConfig.temperature} min={0} max={1} step={0.05} onChange={(v) => updateTTS({ temperature: v })} />
            <SliderRow label="Top-p" value={ttsConfig.topP} min={0} max={1} step={0.05} onChange={(v) => updateTTS({ topP: v })} />
          </div>
        )}
      </section>

      {/* API Keys */}
      <section style={sty.section}>
        <button style={sty.header} onClick={() => toggle('keys')}>
          <span>API Keys</span>
          <span style={{ transform: openSections.keys ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}>▾</span>
        </button>
        {openSections.keys && (
          <div style={sty.body}>
            <div style={sty.row}>
              <label style={sty.label}>Fish Audio</label>
              <input
                type="password"
                placeholder="FISH_API_KEY"
                value={fishApiKey}
                onChange={(e) => onFishApiKeyChange(e.target.value)}
                style={{ ...sty.input, fontFamily: 'monospace', fontSize: 11 }}
              />
            </div>
            <div style={sty.row}>
              <label style={sty.label}>DashScope</label>
              <input
                type="password"
                placeholder="DASHSCOPE_API_KEY"
                value={dashscopeApiKey}
                onChange={(e) => onDashscopeApiKeyChange(e.target.value)}
                style={{ ...sty.input, fontFamily: 'monospace', fontSize: 11 }}
              />
            </div>
          </div>
        )}
      </section>
    </div>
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
    gap: 10,
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  label: {
    width: 80,
    flexShrink: 0,
    fontSize: 12,
    color: colors.textDim,
  },
  input: {
    flex: 1,
    padding: '7px 10px',
    background: colors.bg,
    border: `1px solid ${colors.border}`,
    borderRadius: 6,
    color: colors.text,
    fontSize: 13,
    outline: 'none',
    boxSizing: 'border-box',
  },
  sliderVal: {
    width: 40,
    textAlign: 'right',
    fontSize: 12,
    fontFamily: 'monospace',
    color: colors.textDim,
  },
  toggle: {
    width: 40,
    height: 22,
    borderRadius: 11,
    border: 'none',
    cursor: 'pointer',
    position: 'relative',
    padding: 2,
    transition: 'background .2s',
  },
  toggleKnob: {
    width: 18,
    height: 18,
    borderRadius: 9,
    background: '#fff',
    transition: 'transform .2s',
  },
};
