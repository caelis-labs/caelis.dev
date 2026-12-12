"""Render recorded Caelis TUI frames without reconstructing replies or actions."""
import argparse
import json
import subprocess
from pathlib import Path

import imageio_ffmpeg
import pyte
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / "assets/video"
WIDTH, HEIGHT, FPS = 2560, 1440, 24
BACKGROUND = "#0d1017"


def render(capture, font_path, stills):
    cols, rows = capture["cols"], capture["rows"]
    font = ImageFont.truetype(str(font_path), 32)
    cell_width, line_height = font.getlength("M"), 36
    left = (WIDTH - cols * cell_width) / 2
    top = (HEIGHT - rows * line_height) // 2
    if left < 0 or top < 0:
        raise ValueError("Recording does not fit this font or frame size")

    image = Image.new("RGB", (WIDTH, HEIGHT), BACKGROUND)
    draw = ImageDraw.Draw(image)
    lines = [""] * rows
    previous = [None] * rows
    frames = iter(capture["frames"])
    change = next(frames, None)

    def advance(now):
        nonlocal change
        if not change or change[0] > now:
            return
        while change and change[0] <= now:
            for y, line in change[1].items():
                lines[int(y)] = line
            change = next(frames, None)

        # tmux can carry the active SGR colors across physical line breaks.
        screen = pyte.Screen(cols, rows)
        pyte.Stream(screen).feed("\r\n".join(lines))
        for y in range(rows):
            cells = [screen.buffer[y][x] for x in range(cols)]
            if previous[y] == cells:
                continue
            previous[y] = cells
            row = top + y * line_height
            draw.rectangle((0, row, WIDTH - 1, row + line_height - 1), fill=BACKGROUND)
            for x, cell in enumerate(cells):
                start = round(left + cell_width * x)
                end = round(left + cell_width * (x + 1))
                fg = "#e7e9ee" if cell.fg == "default" else "#" + cell.fg
                bg = BACKGROUND if cell.bg == "default" else "#" + cell.bg
                if cell.reverse:
                    fg, bg = bg, fg
                if bg != BACKGROUND:
                    draw.rectangle((start, row, end - 1, row + line_height - 1), fill=bg)
                if cell.data.strip():
                    draw.text((start, row + 29), cell.data, font=font, fill=fg,
                              anchor="ls", stroke_width=int(cell.bold))

    poster = capture["poster"]
    if stills:
        stills.mkdir(parents=True, exist_ok=True)
        for now in [500, 2600, 8000, 11000, 15000, poster, capture["duration"] - 500]:
            advance(now)
            image.save(stills / f"{now:05d}ms.png")
        return

    MEDIA.mkdir(parents=True, exist_ok=True)
    args = [imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error",
            "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{WIDTH}x{HEIGHT}",
            "-r", str(FPS), "-i", "-", "-an", "-c:v", "libx264", "-preset", "veryfast",
            "-crf", "15", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            str(MEDIA / "caelis-demo.mp4")]
    with subprocess.Popen(args, stdin=subprocess.PIPE) as encoder:
        advance(capture["frames"][0][0])
        for number in range(round(capture["duration"] * FPS / 1000)):
            advance(number * 1000 / FPS)
            if number == round(poster * FPS / 1000):
                image.save(MEDIA / "caelis-demo-poster.png")
            encoder.stdin.write(image.tobytes())
    if encoder.returncode:
        raise SystemExit("Video encoding failed")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--font", type=Path, default=Path("/System/Library/Fonts/Menlo.ttc"))
    parser.add_argument("--stills", type=Path, help="Render inspection PNGs only")
    options = parser.parse_args()
    recording = json.loads((ROOT / "tools/recordings/session.json").read_text(encoding="utf8"))
    render(recording, options.font, options.stills)
