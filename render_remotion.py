#!/usr/bin/env python3
"""
Remotion 渲染桥接：组装 props，调用 npx remotion render。
用法: render_remotion.py <script.json> <durations.json> <images_dir> <audio> <output>
"""

import json
import os
import shutil
import subprocess
import sys


def main():
    if len(sys.argv) < 6:
        print("用法: render_remotion.py <script.json> <durations.json> <images_dir> <audio> <output>")
        sys.exit(1)

    script_path = sys.argv[1]
    durations_path = sys.argv[2]
    images_dir = sys.argv[3]
    audio_path = sys.argv[4]
    output_path = sys.argv[5]

    remotion_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "remotion")
    public_dir = os.path.join(remotion_dir, "public")
    public_images = os.path.join(public_dir, "images")
    public_audio = os.path.join(public_dir, "audio")

    os.makedirs(public_images, exist_ok=True)
    os.makedirs(public_audio, exist_ok=True)

    with open(script_path) as f:
        script_data = json.load(f)
    with open(durations_path) as f:
        durations = json.load(f)

    sections = script_data["sections"]

    image_paths = {}
    for i, section in enumerate(sections):
        idx = i + 1
        visual_type = section.get("visual_type", "ai_image")
        if visual_type != "manim":
            for ext in ("png", "jpg"):
                src = os.path.join(images_dir, f"img_{idx}.{ext}")
                if os.path.exists(src):
                    dst = os.path.join(public_images, f"img_{idx}.{ext}")
                    shutil.copy2(src, dst)
                    image_paths[idx] = f"images/img_{idx}.{ext}"
                    break

    audio_dst = os.path.join(public_audio, "voice.ogg")
    shutil.copy2(audio_path, audio_dst)

    props = {
        "sections": sections,
        "durations": durations,
        "imagePaths": image_paths,
    }

    props_path = os.path.join(remotion_dir, "props.json")
    with open(props_path, "w") as f:
        json.dump(props, f, ensure_ascii=False, indent=2)

    node_modules = os.path.join(remotion_dir, "node_modules")
    if not os.path.isdir(node_modules):
        print("   📦 首次运行，安装 Remotion 依赖...")
        result = subprocess.run(
            ["npm", "install"],
            cwd=remotion_dir,
            capture_output=True,
            text=True,
        )
        if result.returncode != 0:
            print(f"   ❌ npm install 失败:\n{result.stderr[-500:]}", file=sys.stderr)
            sys.exit(1)
        print("   ✓ 依赖安装完成")

    abs_output = os.path.abspath(output_path)

    cmd = [
        "npx", "remotion", "render",
        "src/index.ts",
        "ShortVideo",
        abs_output,
        "--props", "props.json",
        "--codec", "h264",
        "--audio-bitrate", "256k",
    ]

    print(f"   🎬 Remotion 渲染中...")
    result = subprocess.run(
        cmd,
        cwd=remotion_dir,
        capture_output=True,
        text=True,
    )

    if result.returncode != 0:
        print(f"   ❌ Remotion 渲染失败:\n{result.stderr[-800:]}", file=sys.stderr)
        if result.stdout:
            print(f"   stdout: {result.stdout[-400:]}", file=sys.stderr)
        sys.exit(1)

    if not os.path.exists(abs_output) or os.path.getsize(abs_output) == 0:
        print("   ❌ Remotion 输出文件不存在或为空", file=sys.stderr)
        sys.exit(1)

    # Cleanup copied files
    shutil.rmtree(public_images, ignore_errors=True)
    shutil.rmtree(public_audio, ignore_errors=True)
    os.makedirs(public_images, exist_ok=True)
    os.makedirs(public_audio, exist_ok=True)
    if os.path.exists(props_path):
        os.remove(props_path)

    print(f"   ✓ Remotion 渲染完成: {abs_output}")


if __name__ == "__main__":
    main()
