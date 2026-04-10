---
name: remotion-short-video
description: "Remotion 短视频生成器。融合 short-video-generator 管线与 Remotion 视觉渲染引擎，输入主题自动生成带语音、动画配图、转场效果的完整短视频。支持 AI 图 Ken Burns 动效 + 10 种信息图动画模板 + 7 种场景转场。内置 prompts/ 脚本生成子模块，提供系统化的场景选择策略。"
metadata:
  requires:
    - Fish Audio (语音合成，需 FISH_API_KEY + pip3 install fish-audio-sdk)
    - DashScope 通义万相 (AI配图，需 DASHSCOPE_API_KEY)
    - Node.js 18+ (Remotion 渲染引擎)
    - ffmpeg (音频转码)
    - jq (JSON解析)
    - python3 + PIL + opencv-python + numpy (字幕渲染)
---

# Remotion 短视频生成器

输入主题，一键生成完整短视频。使用 Remotion (React) 渲染所有视觉画面，替代原有的静态图片 + Manim 动画方案。

## 与 short-video-generator 的区别

| 维度 | short-video-generator | 本技能 (remotion-short-video) |
|------|----------------------|------------------------------|
| AI 图场景 | 完全静态，画面不动 | Ken Burns 动效 + 渐变暗角 + 标题弹性浮现 |
| 信息图场景 | Manim 渲染（偏学术风） | React 组件 + spring 弹性动画 + 发光连线 |
| 场景转场 | 硬切拼接 | fade / slide 平滑过渡 |
| 标题浮现 | PIL 渲染 PNG + ffmpeg overlay | React 组件内嵌 + spring 动画 |
| 视觉统一性 | AI 图 vs Manim 两种风格割裂 | 统一深色科技风主题 |
| 渲染质量 | Manim 480p 后缩放 | 原生 1080x1920 |
| 依赖 | 需要 Manim + cairo + pango | 需要 Node.js 18+（无需 Manim） |

## 快速使用

```bash
{baseDir}/make_video.sh --script <script.json路径> --topic "主题"
```

关闭字幕：

```bash
{baseDir}/make_video.sh --script <script.json路径> --topic "主题" --no-subtitle
```

## 工作流

### 第一步：生成 script.json

读取 `{baseDir}/prompts/` 下的三个文件，按其中的规则生成脚本：

1. **读取 `prompts/SYSTEM.md`** — 获取角色设定、输出格式、硬约束、自检清单
2. **读取 `prompts/SCENE_GUIDE.md`** — 获取 11 种场景的语义匹配规则、组合策略、参考资料处理指南
3. **可选参考 `prompts/EXAMPLES.md`** — 查看不同话题下的完整 script.json 示例

根据用户提供的**话题**（必填）和**参考资料**（可选），按上述规则生成 `script.json` 并写入：

**输出路径**: `~/.openclaw/workspace/short_video_output/script.json`

### 第二步：调用渲染管线

```bash
{baseDir}/make_video.sh --script ~/.openclaw/workspace/short_video_output/script.json --topic "主题"
```

### 第三步：确认输出

视频输出到 `~/Desktop/短视频_{主题}.mp4`。

## 管线架构

```
make_video.sh
  ├─ 1. 解析 script.json（校验字数 >= 550）
  ├─ 2. Fish Audio 语音合成 → voice.ogg（校验 >= 50 秒）
  ├─ 3. DashScope AI 生图（仅 visual_type=ai_image 的 section）
  ├─ 4. 按字数比例计算时间轴 + 生成 SRT 字幕
  ├─ 5. Remotion 一次性渲染（所有场景 + 转场 + 音频 → output_base.mp4）
  └─ 6. add_subtitles_pil.py（PIL 渲染字幕 → output_final.mp4）
```

## Remotion 动画模板

### 10 种信息图场景（对应 animation_type）

| 模板 | 动画效果 |
|------|---------|
| flowchart | 方块 spring 弹性出现 + 箭头生长 + 发光连线 |
| comparison | 左右列滑入 + VS 缩放弹性 + 要点 stagger 错落 |
| list | 列表项从右滑入 + 序号高亮弹性 + 微延迟 |
| transform | 左右弹入 + 箭头脉冲发光 + 细节逐行展开 |
| radial | 中心缩放出现 + SVG 连线向外生长 + 节点依次弹出 |
| barchart | SVG 柱子 stagger 弹出 + 数值跳动 + 顶部发光 |
| timeline | 垂直时间轴生长 + 左右交替节点 spring 弹出 |
| typewriter | 大号文字逐字出现 + 光标闪烁 + 多行停顿 |
| grid | 2/3列网格卡片逐个 spring 弹入 + 缩放进场 |
| stat | 大数字从0跳动到目标值 + 单位标签 + 弹性缩放 |

### AI 图场景 (ai_image)

- Ken Burns 效果：缓慢平移 + 微缩放（~8% 范围）
- 顶部/底部渐变暗角增强可读性

### 场景转场

section 之间自动插入转场效果（fade / slide / wipe / flip 交替），每个转场约 0.4 秒，共 7 种转场循环。

## 脚本生成子模块 (prompts/)

所有脚本生成规则、场景选择策略、示例已独立到 `prompts/` 目录：

| 文件 | 内容 |
|------|------|
| `prompts/SYSTEM.md` | 角色设定、输出 JSON 格式、硬约束清单、叙事结构、语言规则、自检 checklist |
| `prompts/SCENE_GUIDE.md` | 11 种场景的语义匹配规则、animation_data 格式、场景组合策略、参考资料处理指南 |
| `prompts/EXAMPLES.md` | 3 个不同话题的完整 script.json 示例（含有/无参考资料的情况） |

生成 script.json 时，读取这三个文件即可获得完整的生成规则。

## 依赖

| 依赖 | 用途 | 安装 |
|------|------|------|
| Fish Audio | 语音合成 | `pip3 install fish-audio-sdk` + 设置 `FISH_API_KEY` |
| DashScope 通义万相 | AI 配图 | 设置 `DASHSCOPE_API_KEY` |
| Node.js 18+ | Remotion 渲染引擎 | `brew install node` 或 https://nodejs.org |
| ffmpeg | 音频转码 | `brew install ffmpeg` |
| jq | JSON 解析 | `brew install jq` |
| Python3 + PIL + OpenCV + NumPy | 字幕渲染 | `pip3 install Pillow opencv-python numpy` |
| stable-ts | 字幕精确对齐 | `pip3 install stable-ts`（内含 openai-whisper + torch，首次运行自动下载 Whisper base 模型约 140MB） |

Remotion 项目依赖首次运行时自动安装（`npm install`）。

## 注意事项

- 需设置 `FISH_API_KEY` 环境变量
- 需设置 `DASHSCOPE_API_KEY` 环境变量
- 可通过 `FISH_VOICE_ID`、`FISH_SPEED`、`FISH_TEMPERATURE`、`FISH_TOP_P` 覆盖默认配置
- 默认语速 1.3x，temperature 0.85，top_p 0.85（偏低值让语气更坚定有力）
- 字幕默认开启，用 `--no-subtitle` 关闭

## 输出

`~/Desktop/短视频_{主题}.mp4`
