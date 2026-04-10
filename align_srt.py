#!/usr/bin/env python3
"""
stable-ts forced alignment: 用 Whisper 模型对齐已有音频和文本，
生成精确时间戳的 SRT 字幕文件和 section 级 durations.json。
"""

import os

os.environ.setdefault("KMP_DUPLICATE_LIB_OK", "TRUE")
os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("MKL_NUM_THREADS", "1")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
os.environ.setdefault("VECLIB_MAXIMUM_THREADS", "1")

import argparse
import json
import re
import sys


def fmt_srt_time(t: float) -> str:
    h = int(t // 3600)
    m = int((t % 3600) // 60)
    s = t % 60
    return f"{h:02d}:{m:02d}:{s:06.3f}".replace(".", ",")


def split_sentences(text: str, max_chars: int = 25, min_chars: int = 3) -> list[str]:
    parts = re.split(r"(?<=[。！？；])", text)
    result = []
    for part in parts:
        part = part.strip()
        if not part:
            continue
        if len(part) <= max_chars:
            result.append(part)
        else:
            sub_parts = re.split(r"(?<=[，、])", part)
            buf = ""
            for sp in sub_parts:
                if buf and len(buf) + len(sp) > max_chars:
                    result.append(buf)
                    buf = sp
                else:
                    buf += sp
            if buf:
                result.append(buf)
    merged = []
    for seg in result:
        if merged and len(seg) < min_chars:
            merged[-1] += seg
        else:
            merged.append(seg)
    return merged if merged else [text]


def build_char_timestamps(result) -> list[dict]:
    """从 stable-ts 对齐结果中提取字级时间戳列表。"""
    chars = []
    for segment in result.segments:
        for word in segment.words:
            text = word.word.strip()
            if not text:
                continue
            for ch in text:
                chars.append({
                    "char": ch,
                    "start": word.start,
                    "end": word.end,
                })
    return chars


def match_section_boundaries(sections: list[dict], chars: list[dict]) -> list[dict]:
    """
    将字级时间戳按 section text 边界切分。
    返回每个 section 的 {start, end, char_spans} 信息。
    """
    boundaries = []
    char_idx = 0

    for sec in sections:
        sec_text = sec["text"]
        sec_start_idx = char_idx
        matched = 0

        while matched < len(sec_text) and char_idx < len(chars):
            target_char = sec_text[matched]
            if target_char in (" ", "\n", "\t"):
                matched += 1
                continue

            current_char = chars[char_idx]["char"]
            if current_char == target_char:
                matched += 1
                char_idx += 1
            else:
                matched += 1

        sec_end_idx = char_idx
        if sec_start_idx < len(chars) and sec_end_idx > sec_start_idx:
            boundaries.append({
                "start": chars[sec_start_idx]["start"],
                "end": chars[sec_end_idx - 1]["end"],
                "char_start": sec_start_idx,
                "char_end": sec_end_idx,
            })
        else:
            prev_end = boundaries[-1]["end"] if boundaries else 0.0
            boundaries.append({
                "start": prev_end,
                "end": prev_end + 1.0,
                "char_start": sec_start_idx,
                "char_end": sec_end_idx,
            })

    return boundaries


def generate_srt_from_alignment(
    sections: list[dict],
    chars: list[dict],
    boundaries: list[dict],
) -> str:
    """按 section 内 split_sentences 分句，用字级时间戳确定每句起止时间。"""
    srt_lines = []
    srt_idx = 1

    for sec_i, sec in enumerate(sections):
        sentences = split_sentences(sec["text"])
        bound = boundaries[sec_i]
        sec_chars = chars[bound["char_start"]:bound["char_end"]]

        if not sec_chars:
            start_t = bound["start"]
            dur = bound["end"] - bound["start"]
            total_sen_chars = sum(len(s) for s in sentences)
            offset = 0.0
            for sen in sentences:
                ratio = len(sen) / total_sen_chars if total_sen_chars > 0 else 1
                sen_dur = ratio * dur
                srt_lines.append(f"{srt_idx}")
                srt_lines.append(f"{fmt_srt_time(start_t + offset)} --> {fmt_srt_time(start_t + offset + sen_dur)}")
                srt_lines.append(sen)
                srt_lines.append("")
                srt_idx += 1
                offset += sen_dur
            continue

        char_pos = 0
        for sen in sentences:
            sen_clean = sen.replace(" ", "").replace("\n", "").replace("\t", "")
            sen_start_pos = char_pos
            sen_end_pos = char_pos

            consumed = 0
            scan = char_pos
            while consumed < len(sen_clean) and scan < len(sec_chars):
                if sec_chars[scan]["char"] == sen_clean[consumed]:
                    consumed += 1
                scan += 1
                sen_end_pos = scan

            if sen_end_pos <= sen_start_pos:
                sen_end_pos = min(sen_start_pos + 1, len(sec_chars))

            start_t = sec_chars[min(sen_start_pos, len(sec_chars) - 1)]["start"]
            end_t = sec_chars[min(sen_end_pos - 1, len(sec_chars) - 1)]["end"]

            if end_t <= start_t:
                end_t = start_t + 0.5

            srt_lines.append(f"{srt_idx}")
            srt_lines.append(f"{fmt_srt_time(start_t)} --> {fmt_srt_time(end_t)}")
            srt_lines.append(sen)
            srt_lines.append("")
            srt_idx += 1
            char_pos = sen_end_pos

    return "\n".join(srt_lines)


def compute_durations(boundaries: list[dict], audio_duration: float) -> list[float]:
    """从对齐边界计算每个 section 的时长，保留首段 >= 2.5s 的兜底。"""
    durations = []
    for i, b in enumerate(boundaries):
        if i == 0:
            dur = boundaries[1]["start"] if len(boundaries) > 1 else audio_duration
        elif i == len(boundaries) - 1:
            dur = audio_duration - b["start"]
        else:
            dur = boundaries[i + 1]["start"] - b["start"]
        durations.append(max(dur, 0.5))

    if durations[0] < 2.5 and len(durations) > 1:
        deficit = 2.5 - durations[0]
        durations[0] = 2.5
        rest_total = sum(durations[1:])
        if rest_total > 0:
            for i in range(1, len(durations)):
                durations[i] -= deficit * (durations[i] / rest_total)
                durations[i] = max(durations[i], 0.3)

    return durations


def main():
    parser = argparse.ArgumentParser(description="stable-ts forced alignment for subtitle generation")
    parser.add_argument("--script", required=True, help="script.json path")
    parser.add_argument("--audio", required=True, help="audio file path (ogg/mp3/wav)")
    parser.add_argument("--srt-out", required=True, help="output SRT file path")
    parser.add_argument("--durations-out", required=True, help="output durations.json path")
    parser.add_argument("--model-size", default="base", help="Whisper model size (default: base)")
    args = parser.parse_args()

    with open(args.script, "r", encoding="utf-8") as f:
        data = json.load(f)

    sections = data["sections"]
    full_text = "".join(s["text"] for s in sections)

    print(f"   加载 stable-ts 模型 ({args.model_size})...")
    try:
        import stable_whisper
    except ImportError:
        print("   ERROR: stable-ts 未安装，请运行: pip install stable-ts", file=sys.stderr)
        sys.exit(1)

    model = stable_whisper.load_model(args.model_size)

    try:
        import torch
        torch.set_num_threads(1)
    except Exception:
        pass

    print(f"   对齐中 (文本 {len(full_text)} 字, 音频 {args.audio})...")
    result = model.align(args.audio, full_text, language="zh")

    chars = build_char_timestamps(result)
    print(f"   对齐完成, 识别 {len(chars)} 个字符时间戳")

    if not chars:
        print("   WARNING: 对齐结果为空，回退到字数比例模式", file=sys.stderr)
        fallback(sections, args)
        return

    boundaries = match_section_boundaries(sections, chars)
    srt_content = generate_srt_from_alignment(sections, chars, boundaries)

    with open(args.srt_out, "w", encoding="utf-8") as f:
        f.write(srt_content)

    import subprocess
    audio_dur_str = subprocess.check_output([
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        args.audio,
    ], text=True).strip()
    audio_duration = float(audio_dur_str)

    durations = compute_durations(boundaries, audio_duration)
    with open(args.durations_out, "w", encoding="utf-8") as f:
        json.dump(durations, f)

    print(f"   SRT: {args.srt_out}")
    print(f"   Durations: {[f'{d:.1f}s' for d in durations]}")


def fallback(sections: list[dict], args):
    """stable-ts 对齐失败时的字数比例回退逻辑。"""
    import subprocess

    audio_dur_str = subprocess.check_output([
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        args.audio,
    ], text=True).strip()
    audio_dur = float(audio_dur_str)

    total_chars = sum(len(s.get("tts_text", s["text"])) for s in sections)
    durations = []
    for s in sections:
        ratio = len(s.get("tts_text", s["text"])) / total_chars
        durations.append(ratio * audio_dur)

    if durations[0] < 2.5 and len(durations) > 1:
        deficit = 2.5 - durations[0]
        durations[0] = 2.5
        rest_total = sum(durations[1:])
        if rest_total > 0:
            for i in range(1, len(durations)):
                durations[i] -= deficit * (durations[i] / rest_total)

    with open(args.durations_out, "w", encoding="utf-8") as f:
        json.dump(durations, f)

    cumulative = 0.0
    srt_idx = 1
    srt_lines = []
    for s, dur in zip(sections, durations):
        sec_start = cumulative
        sentences = split_sentences(s["text"])
        total_sen_chars = sum(len(sen) for sen in sentences)
        sen_offset = 0.0
        for sen in sentences:
            ratio = len(sen) / total_sen_chars if total_sen_chars > 0 else 1
            sen_dur = ratio * dur
            start_t = sec_start + sen_offset
            end_t = start_t + sen_dur
            srt_lines.append(f"{srt_idx}")
            srt_lines.append(f"{fmt_srt_time(start_t)} --> {fmt_srt_time(end_t)}")
            srt_lines.append(sen)
            srt_lines.append("")
            srt_idx += 1
            sen_offset += sen_dur
        cumulative += dur

    with open(args.srt_out, "w", encoding="utf-8") as f:
        f.write("\n".join(srt_lines))

    print(f"   [FALLBACK] SRT: {args.srt_out}")
    print(f"   [FALLBACK] Durations: {[f'{d:.1f}s' for d in durations]}")


if __name__ == "__main__":
    main()
