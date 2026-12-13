#!/usr/bin/env python3
"""Build the animated MCP intro clips used at the head of each video.

    py tools/make_mcp_intros.py                 # all seven
    py tools/make_mcp_intros.py blender qgis    # just these
    py tools/make_mcp_intros.py --out D:\\clips  # somewhere else

One 1920x1080 clip per application: Claude on the left, the MCP pill in the
middle, the application on the right, drawn in the same language as the static
diagrams from make_mcp_diagrams.py — same card, same palette, same marks.

The animation is computed per frame in Python and written as a static SVG, so
every frame is deterministic. Chrome headless rasterises them in grids (one
launch per chunk, not per frame) and ffmpeg encodes the sequence.

Output defaults to _ds/mcp-intros, which .gitignore already keeps out of the
repository.
"""
from __future__ import annotations

import argparse
import base64
import html
import math
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_mcp_diagrams import BRAND, CARD, CYAN, INK, LINE, MONO, MUTE, RED, SANS, TEAL, TEAL_DEEP, logo  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
RASTER = ROOT / "assets" / "logos" / "brands" / "raster"

W, H = 1920, 1080
FPS = 30
SECONDS = 5.0
FRAMES = int(FPS * SECONDS)

BG = "#07070a"
GRID_COLS, GRID_ROWS = 4, 4          # 7680 x 4320 per Chrome screenshot
E = html.escape

# Google Fonts, so Chrome draws the same faces the site does.
FONT_CSS = ("https://fonts.googleapis.com/css2?family=Archivo:wght@600;700"
            "&family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=block")

CLIPS = [
    {"slug": "mcp-intro-blender", "app": "Blender", "mark": "blender",
     "head": "Blender MCP", "sub": "Claude to 3D models",
     "down": "tool calls — bpy, objects, materials", "up": "scene graph, screenshots, errors"},
    {"slug": "mcp-intro-runway", "app": "Runway", "mark": "raster:runway",
     "head": "Runway MCP", "sub": "Claude to AI videos",
     "down": "tool calls — prompts, shots, models", "up": "renders, task state, assets"},
    {"slug": "mcp-intro-rhino", "app": "Rhino 8", "mark": "rhinoceros",
     "head": "Rhino MCP", "sub": "Claude to parametric models",
     "down": "tool calls — commands, geometry, Grasshopper", "up": "scene, selection, viewport image"},
    {"slug": "mcp-intro-revit", "app": "Revit", "mark": "autodeskrevit",
     "head": "Revit MCP", "sub": "Claude to auditing models",
     "down": "tool calls — read, or Python against the API", "up": "elements, parameters, schedules"},
    {"slug": "mcp-intro-qgis", "app": "QGIS", "mark": "qgis",
     "head": "QGIS MCP", "sub": "Claude to urban maps",
     "down": "tool calls — layers, processing, layouts", "up": "features, attributes, canvas image"},
    {"slug": "mcp-intro-unreal", "app": "Unreal Engine", "mark": "unrealengine",
     "head": "Unreal Engine MCP", "sub": "Claude to interactive 3D",
     "down": "tool calls — actors, assets, blueprints", "up": "level contents, logs, viewport"},
    {"slug": "mcp-intro-meshy", "app": "Meshy", "mark": "raster:meshy",
     "head": "Meshy MCP", "sub": "Claude to detailed 3D props",
     "down": "tool calls — text or image to 3D, retexture", "up": "meshes, textures, task state"},
]

# --------------------------------------------------------------------------- #
# layout
# --------------------------------------------------------------------------- #
CARD_W, CARD_H, CARD_Y = 440, 340, 286
LX = 170
RX = W - 170 - CARD_W
MARK = 128
MID_L, MID_R = LX + CARD_W + 44, RX - 44
MID_C = W / 2

Y_DOWN_LBL = CARD_Y + 66
Y_DOWN = CARD_Y + 94
PILL_Y, PILL_H, PILL_W = CARD_Y + 136, 78, 224
Y_UP = CARD_Y + 254
Y_UP_LBL = CARD_Y + 288
Y_HEAD, Y_SUB = 812, 866


# --------------------------------------------------------------------------- #
# easing
# --------------------------------------------------------------------------- #
def clamp(v: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return lo if v < lo else hi if v > hi else v


def seg(t: float, a: float, b: float) -> float:
    """Local 0..1 progress of `t` seconds across the window a..b."""
    return clamp((t - a) / (b - a)) if b > a else 1.0


def ease(u: float) -> float:
    """Smoothstep."""
    return u * u * (3 - 2 * u)


def out_back(u: float, k: float = 1.4) -> float:
    u -= 1
    return u * u * ((k + 1) * u + k) + 1


# --------------------------------------------------------------------------- #
# pieces
# --------------------------------------------------------------------------- #
def raster_mark(name: str, size: int = MARK) -> str:
    data = base64.b64encode((RASTER / f"{name}.png").read_bytes()).decode()
    return (f'<image href="data:image/png;base64,{data}" width="{size}" height="{size}" '
            f'preserveAspectRatio="xMidYMid meet"/>')


# Marks the shared BRAND table does not carry. Revit's own blue, lifted the same
# way as the others so it still reads on the near-black card.
BRAND_EXTRA = {"autodeskrevit": "#1E7BF5"}


def mark_for(spec: str) -> str:
    if spec.startswith("raster:"):
        return raster_mark(spec.split(":", 1)[1])
    return logo(spec, BRAND_EXTRA.get(spec) or BRAND.get(spec, TEAL), MARK)


def card(x: float, mark: str, title: str, sub: str, rise: float, op: float) -> str:
    """One application card. `rise` is the remaining upward travel in px."""
    if op <= 0.002:
        return ""
    mx = x + (CARD_W - MARK) / 2
    return f"""
  <g opacity="{op:.3f}" transform="translate(0,{rise:.1f})">
    <rect x="{x:.0f}" y="{CARD_Y}" width="{CARD_W}" height="{CARD_H}" rx="26"
          fill="{CARD}" stroke="{LINE}"/>
    <g transform="translate({mx:.0f},{CARD_Y + 48})">{mark}</g>
    <text x="{x + CARD_W / 2:.0f}" y="{CARD_Y + CARD_H - 76}" text-anchor="middle"
          font-family="{SANS}" font-size="38" font-weight="600" fill="{INK}">{E(title)}</text>
    <text x="{x + CARD_W / 2:.0f}" y="{CARD_Y + CARD_H - 38}" text-anchor="middle"
          font-family="{MONO}" font-size="20" fill="{MUTE}">{E(sub)}</text>
  </g>"""


def flow(y: float, colour: str, draw: float, bead: float, rtl: bool) -> str:
    """A drawing arrow with a travelling bead. `draw`/`bead` are 0..1."""
    if draw <= 0:
        return ""
    span = MID_R - MID_L
    x0, x1 = (MID_R, MID_L) if rtl else (MID_L, MID_R)
    tip = x0 + (x1 - x0) * draw
    head = (f'marker-end="url(#ar-{"r" if rtl else "t"})"' if draw > 0.985 else "")
    out = (f'<line x1="{x0:.1f}" y1="{y}" x2="{tip:.1f}" y2="{y}" stroke="{colour}" '
           f'stroke-width="3" stroke-linecap="round" {head}/>')
    if 0 < bead < 1:
        bx = x0 + (x1 - x0) * bead
        glow = math.sin(math.pi * bead)
        out += (f'<circle cx="{bx:.1f}" cy="{y}" r="{5 + 3 * glow:.1f}" fill="{colour}" '
                f'opacity="{0.35 + 0.65 * glow:.3f}"/>'
                f'<circle cx="{bx:.1f}" cy="{y}" r="{14 + 10 * glow:.1f}" fill="{colour}" '
                f'opacity="{0.14 * glow:.3f}"/>')
    return out


def fade_text(x: float, y: float, s: str, size: float, family: str, colour: str,
              op: float, weight: str = "400", spacing: float = 0.0) -> str:
    if op <= 0.002:
        return ""
    ls = f' letter-spacing="{spacing}"' if spacing else ""
    return (f'<text x="{x:.0f}" y="{y:.0f}" text-anchor="middle" font-family="{family}" '
            f'font-size="{size}" font-weight="{weight}" fill="{colour}" opacity="{op:.3f}"{ls}>'
            f'{E(s)}</text>')


# --------------------------------------------------------------------------- #
# one frame
# --------------------------------------------------------------------------- #
def frame(c: dict, i: int, claude_mark: str, app_mark: str) -> str:
    t = i / FPS

    l_in = ease(seg(t, 0.10, 0.80))
    r_in = ease(seg(t, 0.45, 1.15))
    p_in = out_back(ease(seg(t, 0.95, 1.55)))
    d_draw = ease(seg(t, 1.35, 2.15))
    d_bead = seg(t, 2.05, 3.00)
    u_draw = ease(seg(t, 2.40, 3.10))
    u_bead = seg(t, 3.00, 3.95)
    h_in = ease(seg(t, 3.25, 4.00))

    # the pill answers each bead as it passes through the middle
    hit = max(math.exp(-((d_bead - 0.5) * 14) ** 2), math.exp(-((u_bead - 0.5) * 14) ** 2))
    if d_bead <= 0 and u_bead <= 0:
        hit = 0.0
    push = 1.0 + 0.016 * ease(clamp(t / SECONDS))

    body = [
        card(LX, claude_mark, "Claude", "desktop / code", 26 * (1 - l_in), l_in),
        card(RX, app_mark, c["app"], "the application", 26 * (1 - r_in), r_in),
        fade_text(MID_C, Y_DOWN_LBL, c["down"], 20, MONO, MUTE, d_draw),
        flow(Y_DOWN, TEAL, d_draw, d_bead, False),
        flow(Y_UP, RED, u_draw, u_bead, True),
        fade_text(MID_C, Y_UP_LBL, c["up"], 20, MONO, MUTE, u_draw),
    ]

    if p_in > 0.002:
        body.append(f"""
  <g opacity="{clamp(p_in):.3f}"
     transform="translate({MID_C},{PILL_Y + PILL_H / 2}) scale({0.86 + 0.14 * p_in:.3f}) translate({-MID_C},{-(PILL_Y + PILL_H / 2)})">
    <rect x="{MID_C - PILL_W / 2:.0f}" y="{PILL_Y}" width="{PILL_W}" height="{PILL_H}" rx="{PILL_H / 2}"
          fill="{CARD}" stroke="{TEAL_DEEP}" stroke-width="{2 + 2.5 * hit:.2f}"/>
    <rect x="{MID_C - PILL_W / 2:.0f}" y="{PILL_Y}" width="{PILL_W}" height="{PILL_H}" rx="{PILL_H / 2}"
          fill="none" stroke="{CYAN}" stroke-width="2" opacity="{0.55 * hit:.3f}"/>
    <text x="{MID_C:.0f}" y="{PILL_Y + 53}" text-anchor="middle" font-family="{SANS}"
          font-size="34" font-weight="700" letter-spacing="3" fill="{CYAN}">MCP</text>
  </g>""")

    body.append(fade_text(MID_C, Y_HEAD + 18 * (1 - h_in), c["head"], 60,
                          "Archivo, " + SANS, INK, h_in, "700", -0.5))
    body.append(fade_text(MID_C, Y_SUB + 18 * (1 - h_in), c["sub"], 27, MONO, TEAL, h_in * 0.95))

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
  <defs>
    <marker id="ar-t" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7"
            orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="{TEAL}"/></marker>
    <marker id="ar-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7"
            orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="{RED}"/></marker>
    <radialGradient id="halo" cx="50%" cy="44%" r="52%">
      <stop offset="0%" stop-color="#16303c" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="{BG}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="{W}" height="{H}" fill="{BG}"/>
  <rect width="{W}" height="{H}" fill="url(#halo)" opacity="{0.25 + 0.35 * hit:.3f}"/>
  <g transform="translate({W / 2},{H / 2}) scale({push:.4f}) translate({-W / 2},{-H / 2})">
{"".join(x for x in body if x)}
  </g>
</svg>"""


# --------------------------------------------------------------------------- #
# rasterise + encode
# --------------------------------------------------------------------------- #
def find_chrome() -> str:
    for p in (r"C:\Program Files\Google\Chrome\Application\chrome.exe",
              r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
              r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"):
        if Path(p).exists():
            return p
    found = shutil.which("chrome") or shutil.which("msedge")
    if found:
        return found
    raise SystemExit("no Chrome or Edge found — install one, or add its path to find_chrome()")


def find_ffmpeg() -> str:
    found = shutil.which("ffmpeg")
    if found:
        return found
    guess = next(Path(r"C:\Users").glob(
        "*/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg*/*/bin/ffmpeg.exe"), None)
    if guess:
        return str(guess)
    raise SystemExit("ffmpeg not on PATH")


def shoot(chrome: str, svgs: list[str], png: Path, work: Path) -> None:
    """Render up to GRID_COLS*GRID_ROWS frames as one grid image."""
    cells = "".join(f'<div class="c">{s}</div>' for s in svgs)
    page = f"""<!doctype html><meta charset="utf-8">
<style>@import url('{FONT_CSS}');
 html,body{{margin:0;background:{BG}}}
 .g{{display:grid;grid-template-columns:repeat({GRID_COLS},{W}px);width:{GRID_COLS * W}px}}
 .c{{width:{W}px;height:{H}px;overflow:hidden}} svg{{display:block}}</style>
<div class="g">{cells}</div>"""
    src = work / "page.html"
    src.write_text(page, encoding="utf-8")
    rows = math.ceil(len(svgs) / GRID_COLS)
    subprocess.run([chrome, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", "--run-all-compositor-stages-before-draw",
                    "--virtual-time-budget=20000",
                    f"--window-size={GRID_COLS * W},{rows * H}",
                    f"--screenshot={png}", str(src)],
                   check=True, capture_output=True)


def render(c: dict, outdir: Path, chrome: str, ffmpeg: str, keep: bool) -> Path:
    from PIL import Image

    claude_mark = logo("claude", RED, MARK)
    app_mark = mark_for(c["mark"])
    work = Path(tempfile.mkdtemp(prefix=f"{c['slug']}-"))
    frames = work / "frames"
    frames.mkdir()

    per = GRID_COLS * GRID_ROWS
    done = 0
    for start in range(0, FRAMES, per):
        batch = [frame(c, i, claude_mark, app_mark)
                 for i in range(start, min(start + per, FRAMES))]
        grid = work / f"grid{start:04d}.png"
        shoot(chrome, batch, grid, work)
        sheet = Image.open(grid)
        want_w = GRID_COLS * W
        if sheet.width != want_w:
            raise SystemExit(f"Chrome clamped the canvas to {sheet.size}; lower GRID_COLS/GRID_ROWS")
        for n, _ in enumerate(batch):
            col, row = n % GRID_COLS, n // GRID_COLS
            sheet.crop((col * W, row * H, col * W + W, row * H + H)) \
                 .save(frames / f"f{done:04d}.png")
            done += 1
        sheet.close()
        print(f"    {done}/{FRAMES} frames")

    outdir.mkdir(parents=True, exist_ok=True)
    mp4 = outdir / f"{c['slug']}.mp4"
    subprocess.run([ffmpeg, "-y", "-v", "error", "-framerate", str(FPS),
                    "-i", str(frames / "f%04d.png"), "-c:v", "libx264", "-preset", "slow",
                    "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(mp4)],
                   check=True)
    shutil.copy(frames / f"f{FRAMES - 1:04d}.png", outdir / f"{c['slug']}-still.png")
    if keep:
        shutil.copytree(frames, outdir / f"{c['slug']}-frames", dirs_exist_ok=True)
    else:
        shutil.rmtree(work, ignore_errors=True)
    return mp4


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("slugs", nargs="*", help="clip names, e.g. blender qgis (default: all)")
    ap.add_argument("--out", default=str(ROOT / "_ds" / "mcp-intros"))
    ap.add_argument("--keep-frames", action="store_true")
    a = ap.parse_args()

    picked = [c for c in CLIPS
              if not a.slugs or any(s.lower() in c["slug"] for s in a.slugs)]
    if not picked:
        raise SystemExit(f"nothing matched; try: {', '.join(c['slug'][10:] for c in CLIPS)}")

    chrome, ffmpeg = find_chrome(), find_ffmpeg()
    outdir = Path(a.out)
    for c in picked:
        print(f"  {c['slug']} — {c['head']}")
        print(f"    {render(c, outdir, chrome, ffmpeg, a.keep_frames)}")
    print(f"\n{len(picked)} clip(s), {SECONDS:g}s at {W}x{H}/{FPS}fps -> {outdir}")


if __name__ == "__main__":
    main()
