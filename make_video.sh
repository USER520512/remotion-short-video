#!/bin/bash
# Remotion 短视频一键生成器
# 融合 short-video-generator 管线 + Remotion 视觉渲染
# 依赖: jq, ffmpeg, python3, curl, node (18+)

set -euo pipefail

USAGE="用法: make_video.sh --script <json> --topic <主题> [--no-subtitle]"
SKILL_DIR="$(cd "$(dirname "$0")" && pwd)"

# ── 参数解析 ──────────────────────────────────────────────

SCRIPT_JSON=""
TOPIC=""
SUBTITLE=true

while [[ $# -gt 0 ]]; do
    case "$1" in
        --script)      SCRIPT_JSON="$2"; shift 2 ;;
        --topic)       TOPIC="$2";       shift 2 ;;
        --subtitle)    SUBTITLE=true;    shift ;;
        --no-subtitle) SUBTITLE=false;   shift ;;
        *)
            echo "$USAGE"
            exit 1
            ;;
    esac
done

if [[ -z "$SCRIPT_JSON" || -z "$TOPIC" ]]; then
    echo "$USAGE"
    exit 1
fi

if [[ ! -f "$SCRIPT_JSON" ]]; then
    echo "ERROR: 找不到脚本文件: $SCRIPT_JSON"
    exit 1
fi

for cmd in jq ffmpeg ffprobe curl node; do
    if ! command -v "$cmd" &>/dev/null; then
        echo "ERROR: 缺少依赖: $cmd"
        exit 1
    fi
done

# ── 配置 ──────────────────────────────────────────────────

FISH_API_KEY="${FISH_API_KEY:-}"
FISH_VOICE_ID="${FISH_VOICE_ID:-f7b9e9c22e5f46d087823f104018297e}"
FISH_SPEED="${FISH_SPEED:-1.3}"
FISH_TEMPERATURE="${FISH_TEMPERATURE:-0.85}"
FISH_TOP_P="${FISH_TOP_P:-0.85}"

DASHSCOPE_API_KEY="${DASHSCOPE_API_KEY:-}"
DASHSCOPE_MODEL="wan2.6-t2i"
DASHSCOPE_URL="https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation"
DASHSCOPE_IMG_SIZE="1080*1920"

if [[ -z "$FISH_API_KEY" ]]; then
    echo "ERROR: 需要设置环境变量 FISH_API_KEY"
    exit 1
fi

if [[ -z "$DASHSCOPE_API_KEY" ]]; then
    echo "ERROR: 需要设置环境变量 DASHSCOPE_API_KEY"
    exit 1
fi

WORK_DIR="$HOME/.openclaw/workspace/remotion_video_$$"
mkdir -p "$WORK_DIR/images"

echo "🎬 [Remotion] 开始生成短视频: $TOPIC"
echo "========================================"

# ── 1. 解析 JSON ─────────────────────────────────────────

SECTION_COUNT=$(jq '.sections | length' "$SCRIPT_JSON")
VOICE_TEXT=$(jq -r '[.sections[] | (.tts_text // .text)] | join("")' "$SCRIPT_JSON")
TOTAL_CHARS=$(python3 -c "
import json
with open('$SCRIPT_JSON') as f:
    data = json.load(f)
print(sum(len(s['text']) for s in data['sections']))
")

echo "📝 步骤1: 解析脚本..."
echo "   sections: $SECTION_COUNT"
echo "   总字数: $TOTAL_CHARS"

if [[ $TOTAL_CHARS -lt 550 ]]; then
    echo "   ❌ ERROR: 总字数 $TOTAL_CHARS 低于 550，中止生成。"
    rm -rf "$WORK_DIR"
    exit 1
elif [[ $TOTAL_CHARS -gt 750 ]]; then
    echo "   ⚠️  警告: 总字数 $TOTAL_CHARS 超过 750"
else
    echo "   ✓ 字数范围正常 (550-750)"
fi

# ── 2. 生成语音 ──────────────────────────────────────────

echo "🎤 步骤2: Fish Audio 语音合成..."

FISH_TTS_SCRIPT="$SKILL_DIR/fish_tts.py"
if [[ ! -f "$FISH_TTS_SCRIPT" ]]; then
    echo "   ❌ 找不到 fish_tts.py"
    rm -rf "$WORK_DIR"
    exit 1
fi

python3 "$FISH_TTS_SCRIPT" \
    --text "$VOICE_TEXT" \
    --output "$WORK_DIR/voice_raw.mp3" \
    --voice "$FISH_VOICE_ID" \
    --speed "$FISH_SPEED" \
    --temperature "$FISH_TEMPERATURE" \
    --top-p "$FISH_TOP_P"

if [[ ! -s "$WORK_DIR/voice_raw.mp3" ]]; then
    echo "   ❌ Fish Audio 语音合成失败"
    rm -rf "$WORK_DIR"
    exit 1
fi

ffmpeg -i "$WORK_DIR/voice_raw.mp3" -acodec libopus -b:a 128k "$WORK_DIR/voice.ogg" -y 2>/dev/null
echo "   ✓ 语音完成"

AUDIO_DURATION=$(ffprobe -v error -show_entries format=duration \
    -of default=noprint_wrappers=1:nokey=1 "$WORK_DIR/voice.ogg")
echo "   时长: ${AUDIO_DURATION}秒"

if (( $(echo "$AUDIO_DURATION < 50" | bc -l) )); then
    echo "   ❌ ERROR: 音频时长 ${AUDIO_DURATION}秒 低于 50 秒最低要求"
    rm -rf "$WORK_DIR"
    exit 1
fi

# ── 3. DashScope AI 配图（仅 ai_image 类型）──────────────

IMG_WIDTH=1080
IMG_HEIGHT=1920
NEG_PROMPT="低分辨率，低画质，文字模糊，扭曲，人脸，真人照片，畸形"

AI_COUNT=0
for i in $(seq 0 $((SECTION_COUNT - 1))); do
    VT=$(jq -r ".sections[$i].visual_type // \"ai_image\"" "$SCRIPT_JSON")
    if [[ "$VT" != "manim" ]]; then
        AI_COUNT=$((AI_COUNT + 1))
    fi
done

echo "🖼️  步骤3: 生成 AI 配图 ($AI_COUNT 张)..."

for i in $(seq 0 $((SECTION_COUNT - 1))); do
    idx=$((i + 1))
    VISUAL_TYPE=$(jq -r ".sections[$i].visual_type // \"ai_image\"" "$SCRIPT_JSON")
    ROLE=$(jq -r ".sections[$i].image_role // \"\"" "$SCRIPT_JSON")

    if [[ "$VISUAL_TYPE" == "manim" ]]; then
        echo "   ⏭️  $idx/$SECTION_COUNT [$ROLE] — Remotion 渲染"
        continue
    fi

    RAW_PROMPT=$(jq -r ".sections[$i].image_prompt" "$SCRIPT_JSON")
    IMG_PATH="$WORK_DIR/images/img_$idx.png"
    IMG_RAW="$WORK_DIR/images/raw_$idx.png"

    echo "   生成图片 $idx/$SECTION_COUNT [$ROLE]..."

    IMG_OK=false
    for attempt in 1 2 3 4 5; do
        RESP=$(curl -s --max-time 120 \
            "$DASHSCOPE_URL" \
            -H "Content-Type: application/json" \
            -H "Authorization: Bearer $DASHSCOPE_API_KEY" \
            -d "$(jq -n \
                --arg prompt "$RAW_PROMPT" \
                --arg neg "$NEG_PROMPT" \
                --arg size "$DASHSCOPE_IMG_SIZE" \
                --arg model "$DASHSCOPE_MODEL" \
                '{
                    model: $model,
                    input: {
                        messages: [{role: "user", content: [{text: $prompt}]}]
                    },
                    parameters: {
                        size: $size,
                        n: 1,
                        prompt_extend: false,
                        watermark: false,
                        negative_prompt: $neg
                    }
                }')")

        IMG_URL=$(echo "$RESP" | jq -r '.output.choices[0].message.content[0].image // empty')

        if [[ -n "$IMG_URL" ]]; then
            curl -s --max-time 60 -o "$IMG_RAW" "$IMG_URL"
        fi

        if [[ -s "$IMG_RAW" ]]; then
            mv "$IMG_RAW" "$IMG_PATH"
            IMG_OK=true
            break
        fi

        ERR_MSG=$(echo "$RESP" | jq -r '.message // .code // "unknown"' 2>/dev/null)
        WAIT_SEC=$((10 + attempt * 5))
        echo "   ⚠️  图片 $idx 第 $attempt 次失败 ($(echo "$ERR_MSG" | cut -c1-80))，等 ${WAIT_SEC}s..."
        rm -f "$IMG_RAW"
        sleep "$WAIT_SEC"
    done

    if [[ "$IMG_OK" != "true" ]]; then
        echo "   ❌ 图片 $idx 生成失败，使用黑色占位图"
        ffmpeg -f lavfi -i "color=c=black:s=${IMG_WIDTH}x${IMG_HEIGHT}:d=1" -frames:v 1 \
            "$IMG_PATH" -y 2>/dev/null
    fi

    echo "   ✓ $idx"
done

# ── 4. stable-ts 字幕对齐 ─────────────────────────────

echo "⏱️  步骤4: stable-ts 字幕对齐..."

ALIGN_SCRIPT="$SKILL_DIR/align_srt.py"
if [[ ! -f "$ALIGN_SCRIPT" ]]; then
    echo "   ❌ 找不到 align_srt.py"
    rm -rf "$WORK_DIR"
    exit 1
fi

ALIGN_PYTHON="python3"
if command -v python3.13 &>/dev/null; then
    ALIGN_PYTHON="python3.13"
elif command -v python3.12 &>/dev/null; then
    ALIGN_PYTHON="python3.12"
fi

OMP_NUM_THREADS=1 MKL_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 \
VECLIB_MAXIMUM_THREADS=1 KMP_DUPLICATE_LIB_OK=TRUE \
"$ALIGN_PYTHON" "$ALIGN_SCRIPT" \
    --script "$SCRIPT_JSON" \
    --audio "$WORK_DIR/voice.ogg" \
    --srt-out "$WORK_DIR/subtitles.srt" \
    --durations-out "$WORK_DIR/durations.json"

if [[ ! -s "$WORK_DIR/subtitles.srt" || ! -s "$WORK_DIR/durations.json" ]]; then
    echo "   ❌ 字幕对齐失败"
    rm -rf "$WORK_DIR"
    exit 1
fi

python3 -c "
import json
with open('$SCRIPT_JSON') as f:
    sections = json.load(f)['sections']
with open('$WORK_DIR/durations.json') as f:
    durations = json.load(f)
for i, (s, dur) in enumerate(zip(sections, durations)):
    role = s.get('image_role', '')
    print(f'   插图{i+1}: {dur:.1f}s [{role}] {s[\"text\"][:20]}...')
"
echo "   ✓ 时间轴完成"

# ── 5. Remotion 渲染 ─────────────────────────────────────

echo "🎬 步骤5: Remotion 渲染..."

RENDER_SCRIPT="$SKILL_DIR/render_remotion.py"
if [[ ! -f "$RENDER_SCRIPT" ]]; then
    echo "   ❌ 找不到 render_remotion.py"
    rm -rf "$WORK_DIR"
    exit 1
fi

python3 "$RENDER_SCRIPT" \
    "$SCRIPT_JSON" \
    "$WORK_DIR/durations.json" \
    "$WORK_DIR/images" \
    "$WORK_DIR/voice.ogg" \
    "$WORK_DIR/output_base.mp4"

if [[ ! -s "$WORK_DIR/output_base.mp4" ]]; then
    echo "   ❌ Remotion 渲染输出为空"
    rm -rf "$WORK_DIR"
    exit 1
fi

echo "   ✓ Remotion 渲染完成"

# ── 6. 字幕（可选）────────────────────────────────────────

if $SUBTITLE; then
    echo "📝 步骤6: 添加字幕..."
    SUBTITLE_SCRIPT="$SKILL_DIR/add_subtitles_pil.py"
    if [[ -f "$SUBTITLE_SCRIPT" ]]; then
        python3 "$SUBTITLE_SCRIPT" \
            "$WORK_DIR/output_base.mp4" \
            "$WORK_DIR/subtitles.srt" \
            "$WORK_DIR/output_final.mp4"
        echo "   ✓ 字幕完成"
    else
        echo "   ⚠️  找不到字幕脚本，跳过"
        cp "$WORK_DIR/output_base.mp4" "$WORK_DIR/output_final.mp4"
    fi
else
    echo "📝 步骤6: 无字幕模式"
    cp "$WORK_DIR/output_base.mp4" "$WORK_DIR/output_final.mp4"
fi

# ── 7. 输出 ──────────────────────────────────────────────

OUTPUT_FILE="$HOME/Desktop/短视频_${TOPIC}.mp4"
mv "$WORK_DIR/output_final.mp4" "$OUTPUT_FILE"

echo "========================================"
echo "✅ 完成!"
echo "   视频: $OUTPUT_FILE"
echo "   时长: ${AUDIO_DURATION}秒"
echo "   插图: ${SECTION_COUNT}张"
echo "   字幕: $SUBTITLE"
echo "   渲染: Remotion"
echo "========================================"

rm -rf "$WORK_DIR"
