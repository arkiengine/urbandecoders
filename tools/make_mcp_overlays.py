#!/usr/bin/env python3
"""Build the motion-graphic overlays that sit over the screen recordings.

    py tools/make_mcp_overlays.py cues.json
    py tools/make_mcp_overlays.py cues.json --out D:\\clips

Each cue becomes a short 1920x1080 clip with a TRANSPARENT frame and a black
card holding a word, an icon or a few lines, so it can ride on its own Camtasia
track without hiding the footage underneath. Same palette and the same brand
marks as make_mcp_intros.py.

Frames are computed per frame in Python and written as static SVG, rasterised
by Chrome headless in grids (`--default-background-color=00000000` keeps the
alpha), then encoded to QuickTime Animation (qtrle), which carries an alpha
channel Camtasia can read. A PNG of the held pose is written beside each clip
as a fallback if alpha ever misbehaves.

cues.json is a list of objects:
    {"id": "mcp-protocol", "kind": "word", "text": "Model Context Protocol",
     "sub": "one config, many servers", "accent": "red", "duration": 3.2}
kind: "word" (text, optional sub), "icon" (brand mark + text), "lines" (up to 3
bullets). accent: "red", "blue" or "white". Unknown keys are ignored.
"""
from __future__ import annotations

import argparse
import base64
import html
import json
import math
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_mcp_diagrams import BRAND, INK, MONO, MUTE, RED, SANS, TEAL, logo  # noqa: E402
from make_mcp_intros import BRAND_EXTRA, FONT_CSS, RASTER, find_chrome, find_ffmpeg  # noqa: E402

W, H = 1920, 1080
FPS = 30
# 30 frames per Chrome launch: 11520x5400 is well inside Chrome's canvas limit and
# keeps the number of launches down, which is what the render time is really made of.
GRID_COLS, GRID_ROWS = 6, 5
# One profile reused across launches, so the webfonts are fetched once rather than
# on every launch. Without it each launch re-downloads them and waits out the budget.
PROFILE = Path(tempfile.gettempdir()) / "arki-overlay-chrome"

CARD = "#0b0b0e"
CARD_OP = 0.90
EDGE = "rgba(255,255,255,0.16)"
ACCENTS = {"red": RED, "blue": TEAL, "white": INK}

# card geometry, bottom-left, clear of a centred screen recording
CX, CY = 120, 742
PAD_X, PAD_Y = 40, 34
BAR_W = 7
E = html.escape


def clamp(v: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return lo if v < lo else hi if v > hi else v


def seg(t: float, a: float, b: float) -> float:
    return clamp((t - a) / (b - a)) if b > a else 1.0


def ease(u: float) -> float:
    return u * u * (3 - 2 * u)


def mark_for(spec: str, size: int) -> str:
    if spec.startswith("raster:"):
        data = base64.b64encode((RASTER / f"{spec.split(':', 1)[1]}.png").read_bytes()).decode()
        return (f'<image href="data:image/png;base64,{data}" width="{size}" height="{size}" '
                f'preserveAspectRatio="xMidYMid meet"/>')
    return logo(spec, BRAND_EXTRA.get(spec) or BRAND.get(spec, TEAL), size)


def measure(cue: dict) -> tuple[float, float]:
    """Card size. Text is measured crudely by character count, which is enough
    for a left-aligned card that only has to clear its own content."""
    kind = cue.get("kind", "word")
    lines = cue.get("lines") or []
    text = cue.get("text", "")
    sub = cue.get("sub", "")

    if kind == "lines":
        longest = max((len(x) for x in lines), default = 0)
        w = PAD_X * 2 + BAR_W + 30 + longest * 17.5
        h = PAD_Y * 2 + len(lines) * 52
    elif kind == "icon":
        w = PAD_X * 2 + BAR_W + 30 + 84 + 26 + max(len(text) * 20.5, len(sub) * 14.5)
        h = PAD_Y * 2 + (104 if sub else 84)
    else:
        w = PAD_X * 2 + BAR_W + 30 + max(len(text) * 20.5, len(sub) * 14.5)
        h = PAD_Y * 2 + (104 if sub else 62)
    return max(360.0, min(w, 1180.0)), h


def body(cue: dict, cw: float, ch: float, accent: str, reveal: float) -> str:
    """Card contents. `reveal` 0..1 staggers the text in after the card."""
    kind = cue.get("kind", "word")
    x0 = CX + PAD_X + BAR_W + 30
    out = []

    if kind == "lines":
        for n, line in enumerate(cue.get("lines", [])):
            op = ease(seg(reveal, n * 0.18, n * 0.18 + 0.45))
            if op <= 0.002:
                continue
            y = CY + PAD_Y + 36 + n * 52
            dx = 14 * (1 - op)
            out.append(f'<circle cx="{x0 + 7:.0f}" cy="{y - 11:.0f}" r="5" fill="{accent}" '
                       f'opacity="{op:.3f}"/>')
            out.append(f'<text x="{x0 + 30 + dx:.1f}" y="{y:.0f}" font-family="{SANS}" '
                       f'font-size="34" font-weight="500" fill="{INK}" opacity="{op:.3f}">'
                       f'{E(line)}</text>')
        return "".join(out)

    tx = x0
    if kind == "icon":
        op = ease(seg(reveal, 0.0, 0.40))
        my = CY + (ch - 84) / 2
        out.append(f'<g transform="translate({x0:.0f},{my:.0f})" opacity="{op:.3f}">'
                   f'{mark_for(cue.get("mark", "claude"), 84)}</g>')
        tx = x0 + 84 + 26

    op = ease(seg(reveal, 0.12, 0.58))
    dx = 16 * (1 - op)
    sub = cue.get("sub", "")
    ty = CY + (ch / 2) + (0 if not sub else -8)
    out.append(f'<text x="{tx + dx:.1f}" y="{ty + 13:.0f}" font-family="{SANS}" font-size="44" '
               f'font-weight="600" fill="{INK}" opacity="{op:.3f}">{E(cue.get("text", ""))}</text>')
    if sub:
        op2 = ease(seg(reveal, 0.26, 0.72))
        out.append(f'<text x="{tx + 16 * (1 - op2):.1f}" y="{ty + 54:.0f}" font-family="{MONO}" '
                   f'font-size="26" fill="{MUTE}" opacity="{op2:.3f}">{E(sub)}</text>')
    return "".join(out)


def frame(cue: dict, i: int, nframes: int) -> str:
    # kinds from overlay_styles (keyword / tiles / card) are the current look;
    # word / lines / icon below are the first pass, kept so old cue files render.
    import overlay_styles
    if cue.get("kind") in overlay_styles.DRAW:
        return overlay_styles.frame(cue, i, nframes, FPS)

    dur = nframes / FPS
    t = i / FPS
    accent = ACCENTS.get(cue.get("accent", "red"), RED)
    cw, ch = measure(cue)

    appear = ease(seg(t, 0.00, 0.42))
    leave = ease(seg(t, dur - 0.34, dur))
    op = appear * (1 - leave)
    rise = 30 * (1 - appear) - 18 * leave
    bar = ease(seg(t, 0.18, 0.62))
    reveal = seg(t, 0.20, 1.10)

    if op <= 0.002:
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" '
                f'width="{W}" height="{H}"></svg>')

    # a faint lift under the card so it reads over bright screen recordings
    glow = 0.30 * op
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
  <defs>
    <filter id="sh" x="-30%" y="-30%" width="160%" height="180%">
      <feDropShadow dx="0" dy="10" stdDeviation="18" flood-color="#000" flood-opacity="0.55"/>
    </filter>
    <linearGradient id="lift" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%" stop-color="#000" stop-opacity="{glow:.3f}"/>
      <stop offset="100%" stop-color="#000" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect x="0" y="{CY - 90:.0f}" width="{W}" height="{H - CY + 90:.0f}" fill="url(#lift)"/>
  <g opacity="{op:.3f}" transform="translate(0,{rise:.1f})">
    <g filter="url(#sh)">
      <rect x="{CX}" y="{CY}" width="{cw:.0f}" height="{ch:.0f}" rx="18"
            fill="{CARD}" fill-opacity="{CARD_OP}" stroke="{EDGE}"/>
    </g>
    <rect x="{CX + PAD_X - 8:.0f}" y="{CY + ch / 2 - (ch / 2 - PAD_Y + 6) * bar:.1f}" width="{BAR_W}"
          height="{(ch - 2 * PAD_Y + 12) * bar:.1f}" rx="{BAR_W / 2}" fill="{accent}"/>
{body(cue, cw, ch, accent, reveal)}
  </g>
</svg>"""


def shoot(chrome: str, svgs: list[str], png: Path, work: Path) -> None:
    cells = "".join(f'<div class="c">{s}</div>' for s in svgs)
    page = f"""<!doctype html><meta charset="utf-8">
<style>@import url('{FONT_CSS}');
 html,body{{margin:0;background:transparent}}
 .g{{display:grid;grid-template-columns:repeat({GRID_COLS},{W}px);width:{GRID_COLS * W}px}}
 .c{{width:{W}px;height:{H}px;overflow:hidden}} svg{{display:block}}</style>
<div class="g">{cells}</div>"""
    src = work / "page.html"
    src.write_text(page, encoding="utf-8")
    rows = math.ceil(len(svgs) / GRID_COLS)
    subprocess.run([chrome, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", "--run-all-compositor-stages-before-draw",
                    "--default-background-color=00000000", "--virtual-time-budget=6000",
                    f"--user-data-dir={PROFILE}",
                    f"--window-size={GRID_COLS * W},{rows * H}",
                    f"--screenshot={png}", str(src)],
                   check=True, capture_output=True)


def render(cue: dict, outdir: Path, chrome: str, ffmpeg: str) -> Path:
    from PIL import Image

    nframes = max(2, round(float(cue.get("duration", 3.0)) * FPS))
    work = Path(tempfile.mkdtemp(prefix=f"ovl-{cue['id']}-"))
    frames = work / "f"
    frames.mkdir()

    per = GRID_COLS * GRID_ROWS
    done = 0
    for start in range(0, nframes, per):
        batch = [frame(cue, i, nframes) for i in range(start, min(start + per, nframes))]
        grid = work / f"g{start:04d}.png"
        shoot(chrome, batch, grid, work)
        sheet = Image.open(grid).convert("RGBA")
        if sheet.width != GRID_COLS * W:
            raise SystemExit(f"Chrome clamped the canvas to {sheet.size}; lower GRID_COLS/GRID_ROWS")
        for n, _ in enumerate(batch):
            col, row = n % GRID_COLS, n // GRID_COLS
            sheet.crop((col * W, row * H, col * W + W, row * H + H)).save(frames / f"{done:04d}.png")
            done += 1
        sheet.close()

    outdir.mkdir(parents=True, exist_ok=True)
    mov = outdir / f"{cue['id']}.mov"
    subprocess.run([ffmpeg, "-y", "-v", "error", "-framerate", str(FPS),
                    "-i", str(frames / "%04d.png"), "-c:v", "qtrle", "-pix_fmt", "argb",
                    str(mov)], check=True)
    shutil.copy(frames / f"{min(done - 1, int(FPS * 1.2)):04d}.png", outdir / f"{cue['id']}.png")
    shutil.rmtree(work, ignore_errors=True)
    return mov


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("cues", help="JSON file: a list of cue objects")
    ap.add_argument("--out", default=str(Path(__file__).resolve().parent.parent / "_ds" / "mcp-overlays"))
    ap.add_argument("--only", nargs="*", help="only these cue ids")
    a = ap.parse_args()

    cues = json.loads(Path(a.cues).read_text(encoding="utf-8"))
    if a.only:
        cues = [c for c in cues if c["id"] in a.only]
    chrome, ffmpeg = find_chrome(), find_ffmpeg()
    outdir = Path(a.out)
    for c in cues:
        mov = render(c, outdir, chrome, ffmpeg)
        print(f"  {c['id']:<28} {float(c.get('duration', 3.0)):4.1f}s  "
              f"{mov.stat().st_size / 1e6:6.1f} MB  {mov}")
    print(f"\n{len(cues)} overlay(s) -> {outdir}")


if __name__ == "__main__":
    main()
