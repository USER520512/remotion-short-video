#!/usr/bin/env python3
"""
用 PIL 给视频加字幕（支持中文）- 保留音频
"""

import cv2
import numpy as np
import re
import subprocess
import sys
import os
from PIL import Image, ImageDraw, ImageFont

def parse_srt(srt_path):
    """解析 SRT 文件"""
    subtitles = []
    try:
        with open(srt_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        blocks = content.strip().split('\n\n')
        for block in blocks:
            lines = block.split('\n')
            if len(lines) >= 3:
                time_line = lines[1]
                text = '\n'.join(lines[2:])
                
                time_line = time_line.replace('.', ',')
                parts = time_line.split(' --> ')
                if len(parts) != 2:
                    continue
                    
                start_time = parts[0].strip()
                end_time = parts[1].strip()
                
                def time_to_seconds(t):
                    t = t.replace(',', '.')
                    if ':' in t:
                        parts = t.split(':')
                        if len(parts) == 3:
                            h, m, s = parts
                            return float(h) * 3600 + float(m) * 60 + float(s)
                        elif len(parts) == 2:
                            m, s = parts
                            return float(m) * 60 + float(s)
                    return 0
                
                start = time_to_seconds(start_time)
                end = time_to_seconds(end_time)
                
                subtitles.append((start, end, text))
    except Exception as e:
        print(f"解析错误: {e}")
    
    return subtitles

def get_font(size=40):
    """获取中文粗体字体"""
    font_paths = [
        ('/System/Library/Fonts/PingFang.ttc', 8),
        ('/System/Library/Fonts/STHeiti Medium.ttc', 0),
    ]
    
    for font_path, index in font_paths:
        try:
            return ImageFont.truetype(font_path, size, index=index)
        except:
            continue
    
    return ImageFont.load_default()

def wrap_text(text, font, max_width, draw):
    """将长文本按像素宽度自动换行"""
    lines = []
    current_line = ""
    for char in text:
        test_line = current_line + char
        bbox = draw.textbbox((0, 0), test_line, font=font)
        if bbox[2] - bbox[0] > max_width and current_line:
            lines.append(current_line)
            current_line = char
        else:
            current_line = test_line
    if current_line:
        lines.append(current_line)
    return lines

def add_subtitles_with_audio(video_path, srt_path, output_path):
    """加字幕并保留音频"""
    
    # 提取音频到临时文件
    temp_audio = '/tmp/temp_audio.m4a'
    cmd = f'ffmpeg -y -i "{video_path}" -vn -c:a copy "{temp_audio}" 2>/dev/null'
    os.system(cmd)
    
    try:
        cmd = f'ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "{video_path}"'
        duration = float(subprocess.check_output(cmd, shell=True, stderr=subprocess.DEVNULL).decode().strip())
        print(f"视频时长: {duration}秒")
    except:
        duration = 30
        print(f"无法获取时长，使用默认值: {duration}秒")
    
    subtitles = parse_srt(srt_path)
    print(f"字幕数量: {len(subtitles)}")
    
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        print(f"无法打开视频: {video_path}")
        return False
    
    fps = cap.get(cv2.CAP_PROP_FPS)
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    print(f"视频: {width}x{height} @ {fps}fps")
    
    # 使用更兼容的编码
    fourcc = cv2.VideoWriter_fourcc(*'avc1')
    out = cv2.VideoWriter(output_path, fourcc, fps, (width, height))
    
    frame_idx = 0
    font_size = max(48, int(width / 15))
    font = get_font(font_size)
    
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        
        current_time = frame_idx / fps
        
        # 找当前字幕
        current_sub = None
        for start, end, text in subtitles:
            if start <= current_time <= end:
                current_sub = text
                break
        
        if current_sub:
            current_sub = re.sub(r'[，。！？；：、""''（）《》【】…—]', '', current_sub)
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            pil_img = Image.fromarray(frame_rgb).convert('RGBA')
            overlay = Image.new('RGBA', pil_img.size, (0, 0, 0, 0))
            draw = ImageDraw.Draw(overlay)
            
            padding_x = 40
            max_text_width = width - padding_x * 2
            line_spacing = font_size + 14

            raw_lines = current_sub.split('\n')
            wrapped_lines = []
            for raw_line in raw_lines:
                wrapped_lines.extend(wrap_text(raw_line, font, max_text_width, draw))

            total_height = len(wrapped_lines) * line_spacing
            bottom_margin = int(height * 0.15)
            y = height - bottom_margin - total_height
            
            shadow_offsets = [
                (0, 0, 4),
                (2, 2, 0),
                (-1, -1, 0),
                (0, 3, 0),
            ]
            shadow_color = (0, 0, 0, 180)

            for line in wrapped_lines:
                bbox = draw.textbbox((0, 0), line, font=font)
                text_width = bbox[2] - bbox[0]
                x = (width - text_width) // 2

                for dx, dy, sw in shadow_offsets:
                    draw.text((x + dx, y + dy), line, fill=shadow_color, font=font,
                              stroke_width=sw, stroke_fill=shadow_color)
                draw.text((x, y), line, fill=(255, 255, 255, 255), font=font)
                y += line_spacing
            
            pil_img = Image.alpha_composite(pil_img, overlay)
            frame = cv2.cvtColor(np.array(pil_img.convert('RGB')), cv2.COLOR_RGB2BGR)
        
        out.write(frame)
        frame_idx += 1
        
        if frame_idx % 100 == 0:
            print(f"进度: {frame_idx} 帧")
    
    cap.release()
    out.release()
    
    # 合并音视频
    if os.path.exists(temp_audio):
        final_output = output_path + '.tmp.mp4'
        os.rename(output_path, final_output)
        
        cmd = f'ffmpeg -y -i "{final_output}" -i "{temp_audio}" -c:v copy -c:a copy "{output_path}" 2>/dev/null'
        os.system(cmd)
        
        os.remove(final_output)
        os.remove(temp_audio)
    
    print(f"完成! 保存到: {output_path}")
    return True

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("用法: add_subtitles_pil.py 视频.mp4 字幕.srt 输出.mp4")
        sys.exit(1)
    
    success = add_subtitles_with_audio(sys.argv[1], sys.argv[2], sys.argv[3])
    sys.exit(0 if success else 1)
