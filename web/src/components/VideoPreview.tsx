import React from 'react';
import { colors } from '../theme';

interface Props {
  url: string | null;
}

export const VideoPreview: React.FC<Props> = ({ url }) => {
  return (
    <section style={sty.section}>
      <div style={sty.title}>视频预览</div>
      {url ? (
        <div style={sty.playerWrap}>
          <video
            src={url}
            controls
            style={sty.video}
          />
          <a
            href={url}
            download
            style={sty.downloadBtn}
          >
            下载视频
          </a>
        </div>
      ) : (
        <div style={sty.empty}>
          <div style={{ fontSize: 28, marginBottom: 8 }}>📺</div>
          <div>视频生成后将在此预览</div>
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
    gap: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: 600,
  },
  playerWrap: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    alignItems: 'center',
  },
  video: {
    width: '100%',
    maxHeight: 400,
    borderRadius: 8,
    background: '#000',
  },
  downloadBtn: {
    display: 'inline-block',
    padding: '8px 20px',
    background: colors.primary,
    color: '#fff',
    borderRadius: 6,
    fontSize: 13,
    fontWeight: 600,
    textDecoration: 'none',
    textAlign: 'center',
  },
  empty: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: colors.textDim,
    fontSize: 13,
    padding: '40px 0',
  },
};
