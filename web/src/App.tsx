import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Player} from '@remotion/player';
import {ShortVideo} from '../../remotion/src/ShortVideo';
import {
  SCENE_TEMPLATE_DEFS,
  TRANSITION_OPTIONS,
  VIDEO_CONFIG,
  buildRenderModel,
  clampFrame,
  cloneScene,
  createDefaultScene,
  createDemoProject,
  createId,
  createInitialStepState,
  getSceneDisplayName,
  importLegacyScriptJson,
  updateProjectTimestamp,
  type AudioTrack,
  type ProjectAsset,
  type ProjectDocument,
  type RenderHistoryItem,
  type SceneKind,
  type SceneNode,
  type SubtitleCue,
} from '../../shared/project';
import {useSSE} from './hooks/useSSE';
import {colors} from './theme';

type Selection =
  | {type: 'project'}
  | {type: 'scene'; id: string}
  | {type: 'audio'; id: string}
  | {type: 'subtitle'; id: string};

type RenderStepStatus = 'waiting' | 'running' | 'done' | 'error';

type RenderEvent =
  | {
      type: 'step';
      step: number;
      status: RenderStepStatus;
      message?: string;
    }
  | {
      type: 'log';
      step: number;
      line: string;
    }
  | {
      type: 'finished';
      success: boolean;
      videoUrl?: string;
      outputPath?: string;
      errorMessage?: string;
    };

const STORAGE_KEY = 'remotion-short-video-v2-project';

const panelBase: React.CSSProperties = {
  background: colors.surface,
  border: `1px solid ${colors.border}`,
  borderRadius: 16,
  overflow: 'hidden',
  minHeight: 0,
};

const sectionTitle: React.CSSProperties = {
  padding: '14px 16px',
  borderBottom: `1px solid ${colors.border}`,
  fontWeight: 700,
  fontSize: 14,
};

function loadInitialProject(): ProjectDocument {
  if (typeof localStorage === 'undefined') {
    return createDemoProject();
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDemoProject();
    }
    return JSON.parse(raw) as ProjectDocument;
  } catch {
    return createDemoProject();
  }
}

function createAudioTrack(asset?: ProjectAsset): AudioTrack {
  return {
    id: createId('audio'),
    label: asset?.label || '新音轨',
    assetId: asset?.id,
    startFrame: 0,
    durationInFrames: VIDEO_CONFIG.fps * 4,
    volume: 1,
    fadeInFrames: 12,
    fadeOutFrames: 12,
    enabled: true,
  };
}

function createSubtitleCue(existing: SubtitleCue[]): SubtitleCue {
  const startFrame =
    existing.length > 0
      ? existing[existing.length - 1].endFrame
      : 0;
  return {
    id: createId('cue'),
    startFrame,
    endFrame: startFrame + VIDEO_CONFIG.fps * 2,
    text: '新字幕',
  };
}

function formatFrames(value: number): string {
  return `${(value / VIDEO_CONFIG.fps).toFixed(1)}s`;
}

function downloadJson(project: ProjectDocument) {
  const blob = new Blob([JSON.stringify(project, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${project.meta.name || 'project'}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [project, setProject] = useState<ProjectDocument>(() => loadInitialProject());
  const [selection, setSelection] = useState<Selection>({type: 'project'});
  const [renderJobId, setRenderJobId] = useState<string | null>(null);
  const [renderRunning, setRenderRunning] = useState(false);
  const [renderSteps, setRenderSteps] = useState(createInitialStepState);
  const [renderLogs, setRenderLogs] = useState<string[]>([]);
  const [renderVideoUrl, setRenderVideoUrl] = useState<string | null>(null);
  const [pendingSceneKind, setPendingSceneKind] = useState<SceneKind>('ai-image');
  const [draggingSceneId, setDraggingSceneId] = useState<string | null>(null);
  const [sceneDataDrafts, setSceneDataDrafts] = useState<Record<string, string>>({});
  const [legacyScriptDraft, setLegacyScriptDraft] = useState('');
  const [legacyImportWarnings, setLegacyImportWarnings] = useState<string[]>([]);

  const importRef = useRef<HTMLInputElement>(null);
  const imageUploadRef = useRef<HTMLInputElement>(null);
  const audioUploadRef = useRef<HTMLInputElement>(null);

  const renderModel = useMemo(() => buildRenderModel(project), [project]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
  }, [project]);

  const patchProject = useCallback((mutate: (draft: ProjectDocument) => ProjectDocument) => {
    setProject((prev) => updateProjectTimestamp(mutate(prev)));
  }, []);

  const currentScene = selection.type === 'scene'
    ? project.timeline.scenes.find((scene) => scene.id === selection.id) ?? null
    : null;
  const currentAudio = selection.type === 'audio'
    ? project.timeline.audioTracks.find((track) => track.id === selection.id) ?? null
    : null;
  const currentCue = selection.type === 'subtitle'
    ? project.timeline.subtitleCues.find((cue) => cue.id === selection.id) ?? null
    : null;
  const currentSceneDataDraft =
    currentScene && currentScene.kind !== 'ai-image'
      ? sceneDataDrafts[currentScene.id] ??
        JSON.stringify('data' in currentScene ? currentScene.data : {}, null, 2)
      : '';

  const handleSSE = useCallback((event: Record<string, unknown>) => {
    const data = event as RenderEvent;
    if (data.type === 'step') {
      setRenderSteps((prev) =>
        prev.map((step) =>
          step.step === data.step
            ? {
                ...step,
                status: data.status,
                message: data.message || step.message,
              }
            : step,
        ),
      );
      return;
    }

    if (data.type === 'log') {
      setRenderLogs((prev) => [...prev, data.line]);
      setRenderSteps((prev) =>
        prev.map((step) =>
          step.step === data.step
            ? {
                ...step,
                logs: [...step.logs, data.line],
              }
            : step,
        ),
      );
      return;
    }

    if (data.type === 'finished') {
      setRenderRunning(false);
      setRenderJobId(null);
      if (data.success && data.videoUrl) {
        setRenderVideoUrl(data.videoUrl);
        const historyItem: RenderHistoryItem = {
          id: createId('history'),
          createdAt: new Date().toISOString(),
          status: 'done',
          outputUrl: data.videoUrl,
          outputPath: data.outputPath,
        };
        patchProject((prev) => ({
          ...prev,
          history: [historyItem, ...prev.history].slice(0, 12),
        }));
      } else {
        const historyItem: RenderHistoryItem = {
          id: createId('history'),
          createdAt: new Date().toISOString(),
          status: 'failed',
          errorMessage: data.errorMessage,
        };
        patchProject((prev) => ({
          ...prev,
          history: [historyItem, ...prev.history].slice(0, 12),
        }));
      }
    }
  }, [patchProject]);

  useSSE(renderJobId, handleSSE);

  const applyImportedProject = useCallback(
    (nextProject: ProjectDocument, warnings: string[] = []) => {
      setProject(nextProject);
      setSelection({type: 'project'});
      setSceneDataDrafts({});
      setRenderJobId(null);
      setRenderRunning(false);
      setRenderLogs([]);
      setRenderVideoUrl(null);
      setRenderSteps(createInitialStepState());
      setLegacyImportWarnings(warnings);
    },
    [],
  );

  const tryImportJson = useCallback(
    (raw: string, fileName?: string) => {
      const parsed = JSON.parse(raw) as Partial<ProjectDocument>;
      if (
        parsed &&
        parsed.version === 2 &&
        parsed.meta &&
        parsed.timeline &&
        Array.isArray(parsed.assets)
      ) {
        applyImportedProject(parsed as ProjectDocument, []);
        return;
      }

      const result = importLegacyScriptJson(raw, {
        name: fileName?.replace(/\.json$/i, '').trim() || 'Migrated Legacy Script',
      });
      applyImportedProject(result.project, result.warnings);
    },
    [applyImportedProject],
  );

  const updateScene = (sceneId: string, updater: (scene: SceneNode) => SceneNode) => {
    patchProject((prev) => ({
      ...prev,
      timeline: {
        ...prev.timeline,
        scenes: prev.timeline.scenes.map((scene) =>
          scene.id === sceneId ? updater(scene) : scene,
        ),
      },
    }));
  };

  const updateAudio = (audioId: string, updater: (track: AudioTrack) => AudioTrack) => {
    patchProject((prev) => ({
      ...prev,
      timeline: {
        ...prev.timeline,
        audioTracks: prev.timeline.audioTracks.map((track) =>
          track.id === audioId ? updater(track) : track,
        ),
      },
    }));
  };

  const updateCue = (cueId: string, updater: (cue: SubtitleCue) => SubtitleCue) => {
    patchProject((prev) => ({
      ...prev,
      timeline: {
        ...prev.timeline,
        subtitleCues: prev.timeline.subtitleCues.map((cue) =>
          cue.id === cueId ? updater(cue) : cue,
        ),
      },
    }));
  };

  const addScene = () => {
    const scene = createDefaultScene(pendingSceneKind);
    patchProject((prev) => ({
      ...prev,
      timeline: {
        ...prev.timeline,
        scenes: [...prev.timeline.scenes, scene],
      },
    }));
    setSelection({type: 'scene', id: scene.id});
  };

  const reorderScenes = (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    patchProject((prev) => {
      const scenes = [...prev.timeline.scenes];
      const sourceIndex = scenes.findIndex((scene) => scene.id === sourceId);
      const targetIndex = scenes.findIndex((scene) => scene.id === targetId);
      if (sourceIndex < 0 || targetIndex < 0) return prev;
      const [moved] = scenes.splice(sourceIndex, 1);
      scenes.splice(targetIndex, 0, moved);
      return {
        ...prev,
        timeline: {
          ...prev.timeline,
          scenes,
        },
      };
    });
  };

  const removeAsset = (assetId: string) => {
    patchProject((prev) => ({
      ...prev,
      assets: prev.assets.filter((asset) => asset.id !== assetId),
      timeline: {
        scenes: prev.timeline.scenes.map((scene) =>
          scene.imageAssetId === assetId
            ? {...scene, imageAssetId: undefined}
            : scene,
        ),
        audioTracks: prev.timeline.audioTracks.map((track) =>
          track.assetId === assetId
            ? {...track, assetId: undefined}
            : track,
        ),
        subtitleCues: prev.timeline.subtitleCues,
      },
    }));
  };

  const uploadAsset = async (file: File) => {
    const body = new FormData();
    body.append('file', file);
    const response = await fetch('/api/v2/assets', {
      method: 'POST',
      body,
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || '上传失败');
    }
    const asset = payload.asset as ProjectAsset;
    patchProject((prev) => ({
      ...prev,
      assets: [asset, ...prev.assets],
    }));
  };

  const handleAssetUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      await uploadAsset(file);
    } catch (error) {
      alert(error instanceof Error ? error.message : '上传失败');
    } finally {
      event.target.value = '';
    }
  };

  const startRender = async () => {
    try {
      setRenderRunning(true);
      setRenderLogs([]);
      setRenderVideoUrl(null);
      setRenderSteps(createInitialStepState());

      const response = await fetch('/api/v2/render', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          project,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setRenderRunning(false);
        alert(payload.error || '渲染启动失败');
        return;
      }
      setRenderJobId(payload.jobId as string);
    } catch (error) {
      setRenderRunning(false);
      alert(error instanceof Error ? error.message : '渲染启动失败');
    }
  };

  const sceneOptions = Object.values(SCENE_TEMPLATE_DEFS);

  return (
    <div style={styles.root}>
      <input
        ref={importRef}
        type="file"
        accept=".json"
        style={{display: 'none'}}
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          const raw = await file.text();
          try {
            tryImportJson(raw, file.name);
          } catch (error) {
            alert(error instanceof Error ? error.message : 'JSON 导入失败');
          } finally {
            event.target.value = '';
          }
        }}
      />
      <input
        ref={imageUploadRef}
        type="file"
        accept="image/*"
        style={{display: 'none'}}
        onChange={handleAssetUpload}
      />
      <input
        ref={audioUploadRef}
        type="file"
        accept="audio/*"
        style={{display: 'none'}}
        onChange={handleAssetUpload}
      />

      <div style={styles.grid}>
        <section style={{...panelBase, display: 'flex', flexDirection: 'column'}}>
          <div style={sectionTitle}>项目与资源</div>
          <div style={styles.panelBody}>
            <label style={styles.fieldLabel}>项目名称</label>
            <input
              value={project.meta.name}
              onChange={(event) =>
                patchProject((prev) => ({
                  ...prev,
                  meta: {
                    ...prev.meta,
                    name: event.target.value,
                  },
                }))
              }
              style={styles.input}
            />

            <div style={styles.row}>
              <button
                style={styles.primaryButton}
                onClick={() => applyImportedProject(createDemoProject(), [])}
              >
                重置演示项目
              </button>
              <button style={styles.secondaryButton} onClick={() => downloadJson(project)}>
                导出 JSON
              </button>
              <button style={styles.secondaryButton} onClick={() => importRef.current?.click()}>
                导入 JSON
              </button>
            </div>

            <div style={styles.blockTitle}>迁移旧版 script.json</div>
            <textarea
              value={legacyScriptDraft}
              onChange={(event) => setLegacyScriptDraft(event.target.value)}
              placeholder={'粘贴旧版 script.json 内容。\n支持 sections / durations / imagePaths 结构。'}
              style={{...styles.textarea, minHeight: 140}}
            />
            <div style={styles.row}>
              <button
                style={styles.secondaryButton}
                onClick={() => setLegacyScriptDraft('')}
                disabled={!legacyScriptDraft.trim()}
              >
                清空
              </button>
              <button
                style={styles.primaryButton}
                onClick={() => {
                  try {
                    const result = importLegacyScriptJson(legacyScriptDraft, {
                      name: `${project.meta.name || 'legacy-script'}-migrated`,
                    });
                    applyImportedProject(result.project, result.warnings);
                    setLegacyScriptDraft('');
                  } catch (error) {
                    alert(error instanceof Error ? error.message : '旧版 script.json 导入失败');
                  }
                }}
                disabled={!legacyScriptDraft.trim()}
              >
                导入旧版脚本
              </button>
            </div>
            {legacyImportWarnings.length > 0 ? (
              <div style={styles.warningBox}>
                <div style={styles.warningTitle}>迁移提示</div>
                {legacyImportWarnings.map((warning) => (
                  <div key={warning} style={styles.warningItem}>
                    {warning}
                  </div>
                ))}
              </div>
            ) : null}

            <div style={styles.divider} />
            <div style={styles.blockTitle}>主题</div>
            {Object.entries(project.theme).map(([key, value]) => (
              <div key={key} style={styles.themeRow}>
                <span style={styles.mutedLabel}>{key}</span>
                <input
                  type="color"
                  value={value}
                  onChange={(event) =>
                    patchProject((prev) => ({
                      ...prev,
                      theme: {
                        ...prev.theme,
                        [key]: event.target.value,
                      },
                    }))
                  }
                  style={styles.colorInput}
                />
                <span style={styles.monoText}>{value}</span>
              </div>
            ))}

            <div style={styles.divider} />
            <div style={styles.row}>
              <div style={styles.blockTitle}>资产</div>
              <div style={{display: 'flex', gap: 8}}>
                <button style={styles.secondaryButton} onClick={() => imageUploadRef.current?.click()}>
                  上传图片
                </button>
                <button style={styles.secondaryButton} onClick={() => audioUploadRef.current?.click()}>
                  上传音频
                </button>
              </div>
            </div>

            <div style={styles.assetList}>
              {project.assets.length === 0 ? (
                <div style={styles.emptyText}>还没有上传资产</div>
              ) : (
                project.assets.map((asset) => (
                  <div key={asset.id} style={styles.assetCard}>
                    <div>
                      <div style={styles.assetTitle}>{asset.label}</div>
                      <div style={styles.assetMeta}>
                        {asset.kind} · {asset.sourceType}
                      </div>
                    </div>
                    <button
                      style={styles.iconButton}
                      onClick={() => removeAsset(asset.id)}
                    >
                      删除
                    </button>
                  </div>
                ))
              )}
            </div>

            <div style={styles.divider} />
            <div style={styles.blockTitle}>历史导出</div>
            <div style={styles.historyList}>
              {project.history.length === 0 ? (
                <div style={styles.emptyText}>还没有导出记录</div>
              ) : (
                project.history.map((item) => (
                  <div key={item.id} style={styles.historyCard}>
                    <div>
                      <div style={styles.assetTitle}>
                        {item.status === 'done' ? '成功' : '失败'}
                      </div>
                      <div style={styles.assetMeta}>
                        {new Date(item.createdAt).toLocaleString()}
                      </div>
                    </div>
                    {item.outputUrl ? (
                      <a href={item.outputUrl} style={styles.linkButton}>
                        下载
                      </a>
                    ) : (
                      <span style={{...styles.assetMeta, color: colors.error}}>
                        {item.errorMessage || '失败'}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <section style={{...panelBase, display: 'flex', flexDirection: 'column'}}>
          <div style={sectionTitle}>时间轴</div>
          <div style={styles.panelBody}>
            <div style={styles.row}>
              <select
                value={pendingSceneKind}
                onChange={(event) => setPendingSceneKind(event.target.value as SceneKind)}
                style={styles.select}
              >
                {sceneOptions.map((item) => (
                  <option key={item.kind} value={item.kind}>
                    {item.label}
                  </option>
                ))}
              </select>
              <button style={styles.primaryButton} onClick={addScene}>
                新增场景
              </button>
            </div>

            <div style={styles.trackTitle}>场景轨</div>
            <div style={styles.sceneList}>
              {project.timeline.scenes.map((scene) => (
                <div
                  key={scene.id}
                  draggable
                  onDragStart={() => setDraggingSceneId(scene.id)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => {
                    if (draggingSceneId) {
                      reorderScenes(draggingSceneId, scene.id);
                    }
                    setDraggingSceneId(null);
                  }}
                  style={{
                    ...styles.sceneCard,
                    borderColor:
                      selection.type === 'scene' && selection.id === scene.id
                        ? colors.borderActive
                        : colors.border,
                  }}
                  onClick={() => setSelection({type: 'scene', id: scene.id})}
                >
                  <div>
                    <div style={styles.sceneTitle}>{getSceneDisplayName(scene)}</div>
                    <div style={styles.assetMeta}>
                      {SCENE_TEMPLATE_DEFS[scene.kind].label} · {formatFrames(scene.durationInFrames)}
                    </div>
                  </div>
                  <div style={styles.row}>
                    <button
                      style={styles.iconButton}
                      onClick={(event) => {
                        event.stopPropagation();
                        const duplicate = cloneScene(scene);
                        patchProject((prev) => ({
                          ...prev,
                          timeline: {
                            ...prev.timeline,
                            scenes: [...prev.timeline.scenes, duplicate],
                          },
                        }));
                      }}
                    >
                      复制
                    </button>
                    <button
                      style={styles.iconButton}
                      onClick={(event) => {
                        event.stopPropagation();
                        patchProject((prev) => ({
                          ...prev,
                          timeline: {
                            ...prev.timeline,
                            scenes: prev.timeline.scenes.filter((item) => item.id !== scene.id),
                          },
                        }));
                        setSelection({type: 'project'});
                      }}
                    >
                      删除
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div style={styles.trackTitle}>音频轨</div>
            <div style={styles.row}>
              <button
                style={styles.secondaryButton}
                onClick={() => {
                  const firstAudio = project.assets.find((asset) => asset.kind === 'audio');
                  const track = createAudioTrack(firstAudio);
                  patchProject((prev) => ({
                    ...prev,
                    timeline: {
                      ...prev.timeline,
                      audioTracks: [...prev.timeline.audioTracks, track],
                    },
                  }));
                  setSelection({type: 'audio', id: track.id});
                }}
              >
                新增音轨
              </button>
            </div>
            {project.timeline.audioTracks.length === 0 ? (
              <div style={styles.emptyText}>暂无音轨</div>
            ) : (
              project.timeline.audioTracks.map((track) => (
                <div
                  key={track.id}
                  style={{
                    ...styles.secondaryCard,
                    borderColor:
                      selection.type === 'audio' && selection.id === track.id
                        ? colors.borderActive
                        : colors.border,
                  }}
                  onClick={() => setSelection({type: 'audio', id: track.id})}
                >
                  <div style={styles.sceneTitle}>{track.label}</div>
                  <div style={styles.assetMeta}>
                    from {formatFrames(track.startFrame)} · volume {track.volume.toFixed(2)}
                  </div>
                </div>
              ))
            )}

            <div style={styles.trackTitle}>字幕轨</div>
            <div style={styles.row}>
              <button
                style={styles.secondaryButton}
                onClick={() => {
                  const cue = createSubtitleCue(project.timeline.subtitleCues);
                  patchProject((prev) => ({
                    ...prev,
                    timeline: {
                      ...prev.timeline,
                      subtitleCues: [...prev.timeline.subtitleCues, cue],
                    },
                  }));
                  setSelection({type: 'subtitle', id: cue.id});
                }}
              >
                新增字幕
              </button>
            </div>
            {project.timeline.subtitleCues.length === 0 ? (
              <div style={styles.emptyText}>暂无字幕</div>
            ) : (
              project.timeline.subtitleCues.map((cue) => (
                <div
                  key={cue.id}
                  style={{
                    ...styles.secondaryCard,
                    borderColor:
                      selection.type === 'subtitle' && selection.id === cue.id
                        ? colors.borderActive
                        : colors.border,
                  }}
                  onClick={() => setSelection({type: 'subtitle', id: cue.id})}
                >
                  <div style={styles.sceneTitle}>{cue.text}</div>
                  <div style={styles.assetMeta}>
                    {formatFrames(cue.startFrame)} - {formatFrames(cue.endFrame)}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section style={{...panelBase, display: 'flex', flexDirection: 'column'}}>
          <div style={sectionTitle}>属性面板</div>
          <div style={styles.panelBody}>
            {selection.type === 'project' ? (
              <>
                <div style={styles.blockTitle}>导出设置</div>
                <label style={styles.fieldLabel}>文件名</label>
                <input
                  value={project.exportPreset.fileName}
                  onChange={(event) =>
                    patchProject((prev) => ({
                      ...prev,
                      exportPreset: {
                        ...prev.exportPreset,
                        fileName: event.target.value,
                      },
                    }))
                  }
                  style={styles.input}
                />

                <div style={styles.blockTitle}>字幕样式</div>
                <label style={styles.fieldLabel}>启用字幕</label>
                <input
                  type="checkbox"
                  checked={project.subtitleConfig.enabled}
                  onChange={(event) =>
                    patchProject((prev) => ({
                      ...prev,
                      subtitleConfig: {
                        ...prev.subtitleConfig,
                        enabled: event.target.checked,
                      },
                    }))
                  }
                />
                <label style={styles.fieldLabel}>字幕预设</label>
                <select
                  value={project.subtitleConfig.stylePreset}
                  onChange={(event) =>
                    patchProject((prev) => ({
                      ...prev,
                      subtitleConfig: {
                        ...prev.subtitleConfig,
                        stylePreset: event.target.value as ProjectDocument['subtitleConfig']['stylePreset'],
                      },
                    }))
                  }
                  style={styles.select}
                >
                  <option value="minimal">minimal</option>
                  <option value="highlight">highlight</option>
                </select>
              </>
            ) : null}

            {currentScene ? (
              <>
                <div style={styles.blockTitle}>{SCENE_TEMPLATE_DEFS[currentScene.kind].label}</div>
                <label style={styles.fieldLabel}>场景名称</label>
                <input
                  value={currentScene.name}
                  onChange={(event) =>
                    updateScene(currentScene.id, (scene) => ({
                      ...scene,
                      name: event.target.value,
                    }))
                  }
                  style={styles.input}
                />
                <label style={styles.fieldLabel}>场景文案</label>
                <textarea
                  value={currentScene.text}
                  onChange={(event) =>
                    updateScene(currentScene.id, (scene) => ({
                      ...scene,
                      text: event.target.value,
                    }))
                  }
                  style={styles.textarea}
                />
                <label style={styles.fieldLabel}>时长（frames）</label>
                <input
                  type="number"
                  value={currentScene.durationInFrames}
                  onChange={(event) =>
                    updateScene(currentScene.id, (scene) => ({
                      ...scene,
                      durationInFrames: clampFrame(Number(event.target.value), 1),
                    }))
                  }
                  style={styles.input}
                />
                <label style={styles.fieldLabel}>转场类型</label>
                <select
                  value={currentScene.transition.kind}
                  onChange={(event) =>
                    updateScene(currentScene.id, (scene) => ({
                      ...scene,
                      transition: {
                        ...scene.transition,
                        kind: event.target.value as SceneNode['transition']['kind'],
                      },
                    }))
                  }
                  style={styles.select}
                >
                  {TRANSITION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <label style={styles.fieldLabel}>转场时长（frames）</label>
                <input
                  type="number"
                  value={currentScene.transition.durationInFrames}
                  onChange={(event) =>
                    updateScene(currentScene.id, (scene) => ({
                      ...scene,
                      transition: {
                        ...scene.transition,
                        durationInFrames: clampFrame(Number(event.target.value), 0),
                      },
                    }))
                  }
                  style={styles.input}
                />
                <label style={styles.fieldLabel}>图片资产</label>
                <select
                  value={currentScene.imageAssetId ?? ''}
                  onChange={(event) =>
                    updateScene(currentScene.id, (scene) => ({
                      ...scene,
                      imageAssetId: event.target.value || undefined,
                    }))
                  }
                  style={styles.select}
                >
                  <option value="">未选择</option>
                  {project.assets
                    .filter((asset) => asset.kind === 'image')
                    .map((asset) => (
                      <option key={asset.id} value={asset.id}>
                        {asset.label}
                      </option>
                    ))}
                </select>
                {currentScene.kind === 'ai-image' ? (
                  <>
                    <label style={styles.fieldLabel}>Hook 样式</label>
                    <select
                      value={currentScene.hookStyle ?? ''}
                      onChange={(event) =>
                        updateScene(currentScene.id, (scene) => ({
                          ...scene,
                          hookStyle: (event.target.value || undefined) as SceneNode['hookStyle'],
                        }))
                      }
                      style={styles.select}
                    >
                      <option value="">无</option>
                      <option value="slam">slam</option>
                      <option value="fadeUp">fadeUp</option>
                      <option value="glitch">glitch</option>
                      <option value="typeIn">typeIn</option>
                    </select>
                  </>
                ) : (
                  <>
                    <label style={styles.fieldLabel}>场景数据 JSON</label>
                    <textarea
                      value={currentSceneDataDraft}
                      onChange={(event) =>
                        setSceneDataDrafts((prev) => ({
                          ...prev,
                          [currentScene.id]: event.target.value,
                        }))
                      }
                      onBlur={() => {
                        try {
                          const next = JSON.parse(currentSceneDataDraft);
                          updateScene(currentScene.id, (scene) =>
                            'data' in scene ? ({...scene, data: next} as SceneNode) : scene,
                          );
                          setSceneDataDrafts((prev) => {
                            const copy = {...prev};
                            delete copy[currentScene.id];
                            return copy;
                          });
                        } catch {
                          // Keep the draft so the user can continue fixing JSON.
                        }
                      }}
                      style={{...styles.textarea, minHeight: 220}}
                    />
                  </>
                )}
              </>
            ) : null}

            {currentAudio ? (
              <>
                <div style={styles.blockTitle}>音轨</div>
                <label style={styles.fieldLabel}>名称</label>
                <input
                  value={currentAudio.label}
                  onChange={(event) =>
                    updateAudio(currentAudio.id, (track) => ({
                      ...track,
                      label: event.target.value,
                    }))
                  }
                  style={styles.input}
                />
                <label style={styles.fieldLabel}>音频资产</label>
                <select
                  value={currentAudio.assetId ?? ''}
                  onChange={(event) =>
                    updateAudio(currentAudio.id, (track) => ({
                      ...track,
                      assetId: event.target.value || undefined,
                    }))
                  }
                  style={styles.select}
                >
                  <option value="">未选择</option>
                  {project.assets
                    .filter((asset) => asset.kind === 'audio')
                    .map((asset) => (
                      <option key={asset.id} value={asset.id}>
                        {asset.label}
                      </option>
                    ))}
                </select>
                <label style={styles.fieldLabel}>开始帧</label>
                <input
                  type="number"
                  value={currentAudio.startFrame}
                  onChange={(event) =>
                    updateAudio(currentAudio.id, (track) => ({
                      ...track,
                      startFrame: clampFrame(Number(event.target.value), 0),
                    }))
                  }
                  style={styles.input}
                />
                <label style={styles.fieldLabel}>时长</label>
                <input
                  type="number"
                  value={currentAudio.durationInFrames ?? VIDEO_CONFIG.fps * 4}
                  onChange={(event) =>
                    updateAudio(currentAudio.id, (track) => ({
                      ...track,
                      durationInFrames: clampFrame(Number(event.target.value), 1),
                    }))
                  }
                  style={styles.input}
                />
                <label style={styles.fieldLabel}>音量</label>
                <input
                  type="number"
                  step="0.05"
                  value={currentAudio.volume}
                  onChange={(event) =>
                    updateAudio(currentAudio.id, (track) => ({
                      ...track,
                      volume: Number(event.target.value),
                    }))
                  }
                  style={styles.input}
                />
                <button
                  style={styles.dangerButton}
                  onClick={() => {
                    patchProject((prev) => ({
                      ...prev,
                      timeline: {
                        ...prev.timeline,
                        audioTracks: prev.timeline.audioTracks.filter((track) => track.id !== currentAudio.id),
                      },
                    }));
                    setSelection({type: 'project'});
                  }}
                >
                  删除音轨
                </button>
              </>
            ) : null}

            {currentCue ? (
              <>
                <div style={styles.blockTitle}>字幕</div>
                <label style={styles.fieldLabel}>文本</label>
                <textarea
                  value={currentCue.text}
                  onChange={(event) =>
                    updateCue(currentCue.id, (cue) => ({
                      ...cue,
                      text: event.target.value,
                    }))
                  }
                  style={styles.textarea}
                />
                <label style={styles.fieldLabel}>开始帧</label>
                <input
                  type="number"
                  value={currentCue.startFrame}
                  onChange={(event) =>
                    updateCue(currentCue.id, (cue) => ({
                      ...cue,
                      startFrame: clampFrame(Number(event.target.value), 0),
                    }))
                  }
                  style={styles.input}
                />
                <label style={styles.fieldLabel}>结束帧</label>
                <input
                  type="number"
                  value={currentCue.endFrame}
                  onChange={(event) =>
                    updateCue(currentCue.id, (cue) => ({
                      ...cue,
                      endFrame: clampFrame(Number(event.target.value), 1),
                    }))
                  }
                  style={styles.input}
                />
                <button
                  style={styles.dangerButton}
                  onClick={() => {
                    patchProject((prev) => ({
                      ...prev,
                      timeline: {
                        ...prev.timeline,
                        subtitleCues: prev.timeline.subtitleCues.filter((cue) => cue.id !== currentCue.id),
                      },
                    }));
                    setSelection({type: 'project'});
                  }}
                >
                  删除字幕
                </button>
              </>
            ) : null}
          </div>
        </section>

        <section style={{...panelBase, display: 'flex', flexDirection: 'column'}}>
          <div style={sectionTitle}>预览与导出</div>
          <div style={styles.previewBody}>
            <div style={styles.row}>
              <div>
                <div style={styles.previewHeadline}>{project.meta.name}</div>
                <div style={styles.assetMeta}>
                  {renderModel.scenes.length} scenes · {formatFrames(renderModel.durationInFrames)}
                </div>
              </div>
              <button
                style={styles.primaryButton}
                disabled={renderRunning}
                onClick={() => void startRender()}
              >
                {renderRunning ? '渲染中...' : '导出 MP4'}
              </button>
            </div>

            <div style={styles.playerShell}>
              <Player
                component={ShortVideo}
                inputProps={{project}}
                durationInFrames={renderModel.durationInFrames}
                compositionWidth={VIDEO_CONFIG.width}
                compositionHeight={VIDEO_CONFIG.height}
                fps={VIDEO_CONFIG.fps}
                controls
                loop
                style={styles.player}
              />
            </div>

            {renderVideoUrl ? (
              <a href={renderVideoUrl} style={styles.linkButton}>
                下载最新导出
              </a>
            ) : null}

            <div style={styles.divider} />
            <div style={styles.blockTitle}>导出状态</div>
            <div style={styles.statusList}>
              {renderSteps.map((step) => (
                <div key={step.step} style={styles.statusRow}>
                  <span style={styles.statusName}>
                    {step.step}. {step.name}
                  </span>
                  <span
                    style={{
                      ...styles.statusBadge,
                      color:
                        step.status === 'done'
                          ? colors.success
                          : step.status === 'error'
                            ? colors.error
                            : step.status === 'running'
                              ? colors.primary
                              : colors.textDim,
                    }}
                  >
                    {step.status}
                  </span>
                </div>
              ))}
            </div>

            <div style={styles.logBox}>
              {renderLogs.length === 0 ? (
                <div style={styles.emptyText}>还没有渲染日志</div>
              ) : (
                renderLogs.slice(-30).map((line, index) => (
                  <div key={`${line}_${index}`} style={styles.logLine}>
                    {line}
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    minHeight: '100vh',
    background:
      'radial-gradient(circle at top left, rgba(74,158,255,0.16), transparent 25%), linear-gradient(180deg, #090c14 0%, #06080d 100%)',
    color: colors.text,
    fontFamily: '"PingFang SC", "Noto Sans SC", system-ui, sans-serif',
    padding: 20,
    boxSizing: 'border-box',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '320px minmax(320px, 1fr) 320px 460px',
    gap: 16,
    minHeight: 'calc(100vh - 40px)',
  },
  panelBody: {
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    overflowY: 'auto',
  },
  previewBody: {
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    overflowY: 'auto',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'space-between',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: 10,
    border: `1px solid ${colors.border}`,
    background: '#0d1020',
    color: colors.text,
    boxSizing: 'border-box',
  },
  select: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: 10,
    border: `1px solid ${colors.border}`,
    background: '#0d1020',
    color: colors.text,
    boxSizing: 'border-box',
  },
  textarea: {
    width: '100%',
    minHeight: 120,
    padding: '10px 12px',
    borderRadius: 10,
    border: `1px solid ${colors.border}`,
    background: '#0d1020',
    color: colors.text,
    boxSizing: 'border-box',
    fontFamily: 'inherit',
    resize: 'vertical',
  },
  primaryButton: {
    border: 'none',
    background: colors.primary,
    color: '#fff',
    borderRadius: 10,
    padding: '10px 14px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  secondaryButton: {
    border: `1px solid ${colors.border}`,
    background: 'rgba(255,255,255,0.02)',
    color: colors.text,
    borderRadius: 10,
    padding: '9px 12px',
    cursor: 'pointer',
  },
  dangerButton: {
    border: `1px solid ${colors.error}`,
    background: 'rgba(255,107,107,0.08)',
    color: colors.error,
    borderRadius: 10,
    padding: '10px 12px',
    cursor: 'pointer',
  },
  iconButton: {
    border: `1px solid ${colors.border}`,
    background: 'transparent',
    color: colors.textDim,
    borderRadius: 8,
    padding: '6px 8px',
    cursor: 'pointer',
  },
  linkButton: {
    alignSelf: 'flex-start',
    background: 'rgba(74,158,255,0.14)',
    color: colors.primary,
    textDecoration: 'none',
    padding: '10px 12px',
    borderRadius: 10,
    fontWeight: 600,
  },
  divider: {
    height: 1,
    background: colors.border,
    margin: '4px 0',
  },
  blockTitle: {
    fontWeight: 700,
    fontSize: 13,
    color: colors.primary,
  },
  warningBox: {
    border: `1px solid rgba(255, 196, 77, 0.35)`,
    background: 'rgba(255, 196, 77, 0.08)',
    borderRadius: 12,
    padding: 12,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  warningTitle: {
    fontWeight: 700,
    fontSize: 12,
    color: '#ffc44d',
  },
  warningItem: {
    fontSize: 12,
    color: '#ffe4a3',
    lineHeight: 1.5,
  },
  fieldLabel: {
    fontSize: 12,
    color: colors.textDim,
  },
  themeRow: {
    display: 'grid',
    gridTemplateColumns: '1fr auto auto',
    gap: 8,
    alignItems: 'center',
  },
  mutedLabel: {
    fontSize: 12,
    color: colors.textDim,
  },
  colorInput: {
    width: 44,
    height: 28,
    border: 'none',
    background: 'transparent',
  },
  monoText: {
    fontFamily: 'Menlo, Monaco, monospace',
    fontSize: 12,
    color: colors.textDim,
  },
  assetList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  assetCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    border: `1px solid ${colors.border}`,
    borderRadius: 12,
    padding: 12,
    background: 'rgba(255,255,255,0.02)',
  },
  assetTitle: {
    fontWeight: 600,
    fontSize: 13,
  },
  assetMeta: {
    fontSize: 12,
    color: colors.textDim,
  },
  historyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  historyCard: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    border: `1px solid ${colors.border}`,
    borderRadius: 12,
    padding: 12,
    background: 'rgba(255,255,255,0.02)',
  },
  trackTitle: {
    marginTop: 4,
    fontWeight: 700,
    fontSize: 13,
    color: colors.primary,
  },
  sceneList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  sceneCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    border: `1px solid ${colors.border}`,
    borderRadius: 14,
    padding: 12,
    background: 'rgba(255,255,255,0.02)',
    cursor: 'pointer',
  },
  secondaryCard: {
    border: `1px solid ${colors.border}`,
    borderRadius: 12,
    padding: 10,
    background: 'rgba(255,255,255,0.02)',
    cursor: 'pointer',
  },
  sceneTitle: {
    fontWeight: 600,
    fontSize: 13,
  },
  previewHeadline: {
    fontWeight: 700,
    fontSize: 18,
  },
  playerShell: {
    background: '#05070c',
    borderRadius: 20,
    padding: 16,
    border: `1px solid ${colors.border}`,
  },
  player: {
    width: '100%',
    aspectRatio: '9 / 16',
    borderRadius: 18,
    overflow: 'hidden',
  },
  statusList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  statusRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 10px',
    borderRadius: 10,
    background: 'rgba(255,255,255,0.02)',
  },
  statusName: {
    fontSize: 13,
  },
  statusBadge: {
    fontSize: 11,
    fontWeight: 700,
    textTransform: 'uppercase',
  },
  logBox: {
    minHeight: 180,
    maxHeight: 260,
    overflowY: 'auto',
    borderRadius: 12,
    border: `1px solid ${colors.border}`,
    background: '#0b0e16',
    padding: 12,
  },
  logLine: {
    fontFamily: 'Menlo, Monaco, monospace',
    fontSize: 11,
    lineHeight: 1.55,
    color: colors.textDim,
    whiteSpace: 'pre-wrap',
  },
  emptyText: {
    color: colors.textDim,
    fontSize: 12,
  },
};
