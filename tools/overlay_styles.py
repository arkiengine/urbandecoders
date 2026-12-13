#!/usr/bin/env python3
"""Card styles for the video overlays, drawn as HTML at 1920x1080 over a
transparent page.

These are HTML, not SVG, for one reason: the plate has to fit its text. The
first version sized the plate in SVG from a character-count estimate and from
the tile-row width, so a one-tile row with a long caption ("detailed single
objects") had text hanging off both ends of the box. Laying the card out as a
padded inline-block lets the browser size the box around whatever is in it, and
that whole class of bug goes away.

Kinds, after the reference videos:

  keyword  headline with ONE word in the accent colour and a rule that wipes in
           beneath it, plus an optional mono sub-line.
  tiles    a row of white rounded tiles, each a brand mark over a label,
           popping in one at a time with a little overshoot.
  card     a heading over accent-barred lines, for genuine lists.

`pos` keeps consecutive cards out of each other's place, and off the bottom
caption lane unless asked: "top" (default), "center", "tr", "tl", "bl", "br".
"""
from __future__ import annotations

import base64
import html
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_mcp_diagrams import BRAND, INK, MONO, MUTE, RED, SANS, TEAL, logo  # noqa: E402

W, H = 1920, 1080
E = html.escape
ACCENTS = {"red": RED, "blue": TEAL, "white": INK}

# Marks sit on WHITE tiles, so the lifted-for-dark values in BRAND would vanish.
ON_WHITE = {
    "rhinoceros": "#1F1F1F",
    "unrealengine": "#0E1013",
    "qgis": "#589632",
    "autodeskrevit": "#1E7BF5",
    "blender": "#EA7600",
    "claude": RED,
}

# CSS placement per position. The plate sizes itself; this only anchors it.
POS_CSS = {
    "top":    "left:50%;top:250px;transform-origin:50% 0;--tx:-50%",
    "center": "left:50%;top:450px;transform-origin:50% 50%;--tx:-50%",
    "tr":     "right:140px;top:220px;transform-origin:100% 0;--tx:0",
    "tl":     "left:140px;top:220px;transform-origin:0 0;--tx:0",
    "bl":     "left:140px;bottom:170px;transform-origin:0 100%;--tx:0",
    "br":     "right:140px;bottom:170px;transform-origin:100% 100%;--tx:0",
}

PLATE_CSS = (
    "display:inline-block;background:rgba(11,11,14,0.93);border:1px solid rgba(255,255,255,0.16);"
    "border-radius:26px;box-shadow:0 14px 40px rgba(0,0,0,0.60);box-sizing:border-box;"
    "padding:38px 46px;max-width:1560px"
)


def clamp(v: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return lo if v < lo else hi if v > hi else v


def seg(t: float, a: float, b: float) -> float:
    return clamp((t - a) / (b - a)) if b > a else 1.0


def ease(u: float) -> float:
    return u * u * (3 - 2 * u)


def overshoot(u: float, k: float = 1.7) -> float:
    u -= 1
    return u * u * ((k + 1) * u + k) + 1


def mark_svg(spec: str, size: int) -> str:
    """A brand mark as an inline <svg> (or <img> for the raster-only ones),
    coloured to read on a white tile."""
    if spec.startswith("raster:"):
        from make_mcp_intros import RASTER
        data = base64.b64encode((RASTER / f"{spec.split(':', 1)[1]}.png").read_bytes()).decode()
        return (f'<img src="data:image/png;base64,{data}" '
                f'style="width:{size}px;height:{size}px;display:block;object-fit:contain">')
    from make_mcp_intros import BRAND_EXTRA
    colour = ON_WHITE.get(spec) or BRAND_EXTRA.get(spec) or BRAND.get(spec, TEAL)
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 {size} {size}" '
            f'xmlns="http://www.w3.org/2000/svg" style="display:block">{logo(spec, colour, size)}</svg>')


def shell(cue: dict, inner: str, op: float, rise: float, grow: float, default_pos: str) -> str:
    pos = POS_CSS.get(cue.get("pos", default_pos), POS_CSS[default_pos])
    return (f'<div style="position:absolute;{pos};opacity:{op:.3f};'
            f'transform:translateX(var(--tx)) translateY({rise:.1f}px) scale({grow:.4f})">'
            f'<div style="{PLATE_CSS}">{inner}</div></div>')


# --------------------------------------------------------------------------- #
def draw_keyword(cue: dict, t: float, dur: float, accent: str) -> str:
    text, hot = cue.get("text", ""), (cue.get("accent_word") or "").strip()
    sub = cue.get("sub", "")
    # Headlines stay on one line, so a long one shrinks to fit rather than
    # running past the plate's max width.
    size = float(cue.get("size", 68))
    if len(text) > 26:
        size *= 26 / len(text)

    appear = ease(seg(t, 0.0, 0.40))
    leave = ease(seg(t, dur - 0.36, dur))
    op = appear * (1 - leave)
    if op <= 0.002:
        return ""

    if hot and hot in text:
        before, _, after = text.partition(hot)
        body = f'{E(before)}<span style="color:{accent}">{E(hot)}</span>{E(after)}'
    else:
        body = E(text)

    head_op = ease(seg(t, 0.10, 0.52))
    rule = ease(seg(t, 0.34, 0.80))
    inner = (f'<div style="font-family:Archivo,{SANS};font-size:{size:.0f}px;font-weight:700;'
             f'letter-spacing:-1px;color:{INK};white-space:nowrap;line-height:1.08;'
             f'opacity:{head_op:.3f}">{body}</div>'
             f'<div style="height:5px;border-radius:3px;background:{accent};margin-top:14px;'
             f'width:{rule * 100:.1f}%;opacity:{0.95 * (1 - leave):.3f}"></div>')
    if sub:
        sop = ease(seg(t, 0.26, 0.72))
        inner += (f'<div style="font-family:{MONO};font-size:{size * 0.34:.0f}px;color:{MUTE};'
                  f'margin-top:16px;white-space:nowrap;opacity:{sop:.3f}">{E(sub)}</div>')

    return shell(cue, inner, op, 26 * (1 - appear) - 14 * leave,
                 0.96 + 0.04 * overshoot(appear) - 0.015 * leave, "top")


# --------------------------------------------------------------------------- #
def draw_tiles(cue: dict, t: float, dur: float, accent: str) -> str:
    items = cue.get("items", [])
    if not items:
        return ""
    appear = ease(seg(t, 0.0, 0.34))
    leave = ease(seg(t, dur - 0.36, dur))
    op = appear * (1 - leave)
    if op <= 0.002:
        return ""

    side = 124
    cells = []
    for n, it in enumerate(items):
        u = overshoot(ease(seg(t, n * 0.10, n * 0.10 + 0.42)))
        iop = ease(seg(t, n * 0.10, n * 0.10 + 0.34))
        lop = ease(seg(t, n * 0.10 + 0.20, n * 0.10 + 0.60))
        pad = int(side * 0.20)
        label = it.get("label", "")
        lab = (f'<div style="font-family:{SANS};font-size:28px;font-weight:600;color:{INK};'
               f'margin-top:14px;text-align:center;white-space:nowrap;opacity:{lop:.3f}">'
               f'{E(label)}</div>') if label else ""
        cells.append(
            f'<div style="display:flex;flex-direction:column;align-items:center">'
            f'<div style="width:{side}px;height:{side}px;border-radius:30px;background:#f6f6f4;'
            f'display:flex;align-items:center;justify-content:center;padding:{pad}px;'
            f'box-sizing:border-box;box-shadow:0 10px 24px rgba(0,0,0,0.45);'
            f'opacity:{iop:.3f};transform:scale({0.80 + 0.20 * u:.3f})">'
            f'{mark_svg(it["mark"], side - 2 * pad)}</div>{lab}</div>')

    cap = cue.get("text", "")
    head = ""
    if cap:
        cop = ease(seg(t, 0.14, 0.58))
        # The caption wraps rather than stretching the plate: a one-tile card
        # with a long caption would otherwise be a very wide, very empty box.
        head = (f'<div style="font-family:Archivo,{SANS};font-size:38px;font-weight:700;'
                f'letter-spacing:-0.3px;color:{INK};text-align:center;margin:0 auto 24px;'
                f'max-width:640px;line-height:1.18;opacity:{cop:.3f}">{E(cap)}</div>')

    inner = head + (f'<div style="display:flex;gap:40px;justify-content:center;'
                    f'align-items:flex-start">{"".join(cells)}</div>')
    return shell(cue, inner, op, 24 * (1 - appear) - 12 * leave,
                 0.97 + 0.03 * overshoot(appear), "top")


# --------------------------------------------------------------------------- #
def draw_card(cue: dict, t: float, dur: float, accent: str) -> str:
    lines = cue.get("lines", [])
    appear = ease(seg(t, 0.0, 0.40))
    leave = ease(seg(t, dur - 0.34, dur))
    op = appear * (1 - leave)
    if op <= 0.002:
        return ""

    inner = ""
    if cue.get("text"):
        inner += (f'<div style="font-family:Archivo,{SANS};font-size:40px;font-weight:700;'
                  f'color:{INK};margin-bottom:18px;white-space:nowrap">{E(cue["text"])}</div>')
    rows = []
    for n, line in enumerate(lines):
        lop = ease(seg(t, 0.14 + n * 0.14, 0.56 + n * 0.14))
        rows.append(
            f'<div style="display:flex;align-items:center;gap:20px;margin:10px 0;'
            f'opacity:{lop:.3f};transform:translateX({12 * (1 - lop):.1f}px)">'
            f'<span style="width:6px;height:30px;border-radius:3px;background:{accent};'
            f'flex:0 0 auto"></span>'
            f'<span style="font-family:{SANS};font-size:36px;font-weight:500;color:{INK};'
            f'white-space:nowrap">{E(line)}</span></div>')
    inner += "".join(rows)

    slide = 30 * (1 - appear) * (-1 if cue.get("pos", "tr").endswith("r") else 1)
    pos = POS_CSS.get(cue.get("pos", "tr"), POS_CSS["tr"])
    return (f'<div style="position:absolute;{pos};opacity:{op:.3f};'
            f'transform:translateX(calc(var(--tx) + {slide:.1f}px))">'
            f'<div style="{PLATE_CSS}">{inner}</div></div>')


DRAW = {"keyword": draw_keyword, "tiles": draw_tiles, "card": draw_card}


def frame(cue: dict, i: int, nframes: int, fps: int = 30) -> str:
    t, dur = i / fps, nframes / fps
    accent = ACCENTS.get(cue.get("accent", "red"), RED)
    inner = DRAW.get(cue.get("kind", "keyword"), draw_keyword)(cue, t, dur, accent)
    return (f'<div style="position:relative;width:{W}px;height:{H}px;overflow:hidden">'
            f'{inner}</div>')
