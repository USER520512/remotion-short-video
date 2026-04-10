#!/usr/bin/env python3
"""
Fish Audio TTS: 调用 Fish Audio 语音合成，输出音频文件。
用法: fish_tts.py --text <文本> --output <输出路径> [--voice <voice_id>] [--speed <语速>]
"""

import argparse
import os
import sys


def main():
    parser = argparse.ArgumentParser(description="Fish Audio TTS 语音合成")
    parser.add_argument("--text", required=True, help="待合成的文本")
    parser.add_argument("--output", required=True, help="输出音频文件路径（mp3）")
    parser.add_argument("--voice", default="", help="Voice model ID（克隆声音的 reference_id）")
    parser.add_argument("--speed", type=float, default=1.3, help="语速 (0.5-2.0, 默认1.3)")
    parser.add_argument("--temperature", type=float, default=0.9, help="生成随机性 (0.0-1.0, 默认0.9)")
    parser.add_argument("--top-p", type=float, default=0.9, help="采样参数 (0.0-1.0, 默认0.9)")
    args = parser.parse_args()

    api_key = os.environ.get("FISH_API_KEY")
    if not api_key:
        print("ERROR: 未设置 FISH_API_KEY 环境变量", file=sys.stderr)
        sys.exit(1)

    try:
        from fishaudio import FishAudio
        from fishaudio.types import TTSConfig, Prosody
        from fishaudio.utils import save
    except ImportError:
        print("ERROR: 缺少 fish-audio-sdk，请运行: pip3 install fish-audio-sdk", file=sys.stderr)
        sys.exit(1)

    client = FishAudio(api_key=api_key)

    try:
        config = TTSConfig(
            prosody=Prosody(speed=args.speed, volume=0),
            temperature=args.temperature,
            top_p=args.top_p,
            format="mp3",
            mp3_bitrate=192,
        )
        if args.voice:
            config.reference_id = args.voice

        audio = client.tts.convert(text=args.text, config=config)
    except Exception as e:
        print(f"ERROR: Fish Audio 语音合成失败: {e}", file=sys.stderr)
        sys.exit(1)

    if not audio:
        print("ERROR: Fish Audio 返回空音频数据", file=sys.stderr)
        sys.exit(1)

    os.makedirs(os.path.dirname(args.output) or ".", exist_ok=True)
    save(audio, args.output)

    print(f"   Fish Audio 语音合成完成: {args.output}")


if __name__ == "__main__":
    main()
