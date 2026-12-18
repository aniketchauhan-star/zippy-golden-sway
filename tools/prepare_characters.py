#!/usr/bin/env python3
"""
Cut the character sheets into the game's sprite strips: Swappy (who took Zippy's place) and the gorilla
(who took Grumble's), 2026-12-18. Needs numpy, scipy and Pillow.

    python3 tools/prepare_characters.py           cut every sheet, write the strips and assets/sprites.js
    python3 tools/prepare_characters.py --check   ...and save check pictures (every frame on its anchor)
                                                  in the scratch folder given by $CHECK_DIR (default /tmp)

The sheets are in art/swappy/ and art/gorilla/ (made with docs/prompts/Swappy-Gorilla-Sprite-Prompts.md).
Each frame is cut out by its own pixels, as tools/prepare_assets.py does for the old sheets: the solid
pixels (alpha > 40) make pieces; each piece goes to the frame whose grid cell holds its middle, so a hand
or a crown that crosses a cell line stays with its frame; the soft edge within 2 px of a frame joins it.
The frames are packed side by side in a strip of equal cells, every frame on one anchor point:
    Swappy  -> the top of his tail (he hangs by it from a vine; the vine's end sits in its curl)
    gorilla -> the middle of his bottom edge (he lies, and stands, on the floor)
    Swappy dancing -> his feet, at the middle of his cell (he stands; his dance sways)
The gorilla's sheets are scaled to one size (SHEETS, below).

The game still calls them zippy_* and grumble_* (assets/sprites.js keys, js/world.js): only the
pictures changed. Writes assets/swappy/*.webp, assets/gorilla/*.webp and, in assets/sprites.js, only
those keys in window.SPRITES and window.GEOM.zippyBar (the bar in his hands). The rest of sprites.js is
left as it is (other tools write the background and the title). Pillow writes the WebP files.
(The title screen's two characters were cut here from art/ui/title swappy.png and title gorilla.png until
2026-12-18; the start screen as designed then came with its own, cut by tools/make_start.py.)
"""
import json
import math
import os
import re
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, "art")
OUT = os.path.join(ROOT, "assets")
ALPHA_SOLID = 40  # alpha above this counts as solid when finding the pieces
EDGE_RADIUS = 2  # soft edge pixels this close to a frame's solid pixels join it
PAD = 4  # transparent padding round the frames in a strip
MIN_PIECE = 3  # smaller pieces are dropped (specks)

# (key, source in art/, output in assets/ without .webp, anchor, columns, rows, scale)
# scale: the gorilla's sheets came out at different sizes, so they are scaled to his size in "gorilla
# sleep.png" (the game draws all three at one scale: L.GRUMBLE.scale in js/engine.js). "gorilla
# wake.png" (2 x 4 frames) is the same lying pose drawn smaller: x 1.529 makes him as long as in the
# sleep sheet (746 / 488 px). "gorilla roar.png" shows him standing, drawn with a smaller head: x 1.45
# makes him stand about as big as he lies (his head about as big; in between his hands and feet, which
# the sleep sheet drew small). Swappy's sheets agree within a few per cent (his head is 187-200 px wide
# at his eyes in each): they stay as they are. "gorilla sleep.png" has 4 frames (one breath, 2 x 2):
# js/world.js plays them twice for his two breaths.
SHEETS = [
    ("grumble_sleep", "gorilla/gorilla sleep.png", "gorilla/sleep", "bottom", 2, 2, 1.0),
    ("grumble_wake", "gorilla/gorilla wake.png", "gorilla/wake", "bottom", 2, 4, 1.529),
    ("grumble_roar", "gorilla/gorilla roar.png", "gorilla/roar", "bottom", 4, 2, 1.45),
    ("zippy_hold", "swappy/swappy idle.png", "swappy/idle", "top", 4, 2, 1.0),
    ("zippy_laugh", "swappy/swappy laugh.png", "swappy/laugh", "top", 4, 2, 1.0),
    ("zippy_scared", "swappy/swappy scared.png", "swappy/scared", "top", 4, 2, 1.0),
    ("zippy_swap", "swappy/swappy swap.png", "swappy/swap", "top", 4, 2, 1.0),
    ("zippy_crown", "swappy/swappy crown.png", "swappy/crown", "top", 4, 2, 1.0),
    ("zippy_scared_crown", "swappy/swappy scared crown.png", "swappy/scared-crown", "top", 4, 2, 1.0),
    ("zippy_bar", "swappy/swappy bar.png", "swappy/bar", "top", 4, 2, 1.0),
    ("zippy_dance", "swappy/swappy dance.png", "swappy/dance", "cell", 4, 2, 1.0),
]
# zippy_reach (the old "hold crown" sheet) has no new sheet: no pose in the game showed it.
GONE = ["zippy_reach"]


def load(path, scale):
    im = Image.open(path).convert("RGBA")
    if scale != 1.0:
        w, h = im.size
        # premultiplied, so the clear pixels' hidden colours don't bleed into the edges
        im = im.convert("RGBa").resize((round(w * scale), round(h * scale)), Image.LANCZOS).convert("RGBA")
    return np.array(im)


def split_sheet(px, anchor, cols, rows):
    """The frames of a sheet, packed into a strip on their anchor: (strip, meta, frames)."""
    h, w = px.shape[:2]
    a = px[..., 3]
    solid = a > ALPHA_SOLID
    lab, n = ndimage.label(solid)  # 4-connected pieces
    idx = np.arange(1, n + 1)
    sizes = ndimage.sum_labels(np.ones_like(lab), lab, idx)
    coms = ndimage.center_of_mass(solid, lab, idx)
    cw, ch = w / cols, h / rows
    frame_of = np.zeros(n + 1, np.int32)
    for i, (cy, cx) in enumerate(coms):
        if sizes[i] >= MIN_PIECE:
            frame_of[i + 1] = min(int(cy // ch), rows - 1) * cols + min(int(cx // cw), cols - 1) + 1
    label = frame_of[lab]
    # the soft edge joins the frame of the nearest solid pixel, if it is within EDGE_RADIUS (a square)
    _, (iy, ix) = ndimage.distance_transform_edt(label == 0, return_indices=True)
    yy, xx = np.mgrid[0:h, 0:w]
    near = np.maximum(abs(iy - yy), abs(ix - xx)) <= EDGE_RADIUS
    soft = (label == 0) & (a > 0) & near
    label = np.where(soft, label[iy, ix], label)
    solid_f = solid & (label > 0)
    count = cols * rows
    frames = []
    for f in range(1, count + 1):
        m = label == f
        ys, xs = np.nonzero(m)
        x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        sm = solid_f & m
        rows_any = np.nonzero(sm.any(axis=1))[0]
        if anchor == "top":
            top = rows_any[0]
            band = np.nonzero(sm[top:top + 12])[1]
            ax, ay = round(band.mean()), top
        elif anchor == "cell":
            col = (f - 1) % cols
            ax, ay = round(col * cw + cw / 2), rows_any[-1]
        else:  # bottom
            bot = rows_any[-1]
            band = np.nonzero(sm[max(y0, bot - 40):bot + 1])[1]
            ax, ay = round((band.min() + band.max()) / 2), bot
        frames.append({"f": f, "box": (x0, y0, x1, y1), "anchor": (ax, ay), "mask": m})
    left = max(fr["anchor"][0] - fr["box"][0] for fr in frames)
    right = max(fr["box"][2] - fr["anchor"][0] for fr in frames)
    top = max(fr["anchor"][1] - fr["box"][1] for fr in frames)
    bottom = max(fr["box"][3] - fr["anchor"][1] for fr in frames)
    cell_w, cell_h = int(left + right + 2 * PAD), int(top + bottom + 2 * PAD)
    ax_cell, ay_cell = int(left + PAD), int(top + PAD)
    strip = np.zeros((cell_h, cell_w * count, 4), np.uint8)
    for i, fr in enumerate(frames):
        x0, y0, x1, y1 = fr["box"]
        fax, fay = fr["anchor"]
        ox, oy = i * cell_w + ax_cell - fax, ay_cell - fay
        part = np.where(fr["mask"][y0:y1, x0:x1, None], px[y0:y1, x0:x1], 0)
        strip[y0 + oy:y1 + oy, x0 + ox:x1 + ox] = part
    meta = {"w": cell_w, "h": cell_h, "count": count, "ax": ax_cell, "ay": ay_cell}
    return strip, meta


# The bar in Swappy's hands (swappy bar.png), measured in each cut frame as tools/prepare_assets.py did
# for Zippy's: its middle and width (bars flying to and from his hands match it), the middle of its front
# face, the face's height and the bar's tilt (where the game prints the number, how big, at what angle).
# The bar is told from his golden fur by its colour: deep gold with almost no blue (his fur has more).
BAR_FACE_Y = 0.57  # the front face's middle, down from the bar's top edge (as on the gold bar art)


def bar_in_hands(strip, meta):
    cw, h = meta["w"], meta["h"]
    out = []
    for f in range(meta["count"]):
        c = strip[:, f * cw:(f + 1) * cw].astype(int)
        r, g, b, a = c[..., 0], c[..., 1], c[..., 2], c[..., 3]
        lit = (r > 200) & (g > 120) & (b < 70) & (g * 100 > r * 55)
        shade = (r > 170) & (g > 95) & (b < 20) & (g * 100 > r * 50)  # its darker right end (his fur has more blue)
        gold = (a > 150) & (lit | shade)
        gold = ndimage.binary_opening(gold, np.ones((5, 5)))  # thin strands of fur go
        lab, n = ndimage.label(gold)
        big = 1 + int(np.argmax(ndimage.sum_labels(gold, lab, range(1, n + 1))))
        m = lab == big
        m = ndimage.binary_fill_holes(ndimage.binary_closing(m, np.ones((7, 7))))
        ys, xs = np.nonzero(m)
        x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
        # its top and bottom edges across the middle half (clear of his fingers), as straight lines
        q = (x1 - x0) // 4
        cols = [x for x in range(x0 + q, x1 - q + 1) if m[:, x].any()]
        tops = np.array([(x, np.nonzero(m[:, x])[0][0]) for x in cols], float)
        bots = np.array([(x, np.nonzero(m[:, x])[0][-1]) for x in cols], float)
        kt, bt = np.polyfit(tops[:, 0], tops[:, 1], 1)
        kb, bb = np.polyfit(bots[:, 0], bots[:, 1], 1)
        cx = xs.mean()
        t, btm = kt * cx + bt, kb * cx + bb
        out.append({"cx": round(float(x0 + x1) / 2, 1), "cy": round(float(y0 + y1) / 2, 1), "w": int(x1 - x0 + 1),
                    "fx": round(float(cx), 1), "fy": round(float(t + BAR_FACE_Y * (btm - t)), 1),
                    "fh": round(float(btm - t), 1), "tilt": round(math.degrees(math.atan((kt + kb) / 2)), 1)})
    return out


def save_webp(arr, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    Image.fromarray(arr).save(path, "WEBP", quality=88, alpha_quality=100, method=6)


def check_picture(strip, meta, path):
    """Every frame on a grey ground, with its anchor marked: to see the cut and the alignment."""
    im = Image.new("RGBA", (strip.shape[1], strip.shape[0]), (96, 112, 140, 255))
    im.alpha_composite(Image.fromarray(strip))
    px = im.load()
    for f in range(meta["count"]):
        x0 = f * meta["w"]
        for y in range(meta["h"]):
            px[x0, y] = (255, 0, 0, 255)
        for d in range(-6, 7):
            for x, y in ((x0 + meta["ax"] + d, meta["ay"]), (x0 + meta["ax"], meta["ay"] + d)):
                if 0 <= x < im.width and 0 <= y < im.height:
                    px[x, y] = (0, 255, 255, 255)
    im.convert("RGB").save(path)


def update_sprites_js(sprites, bar):
    path = os.path.join(OUT, "sprites.js")
    text = open(path, encoding="utf-8").read()
    for key in GONE:
        text = re.sub(r"^  %s: \{.*\},\n" % re.escape(key), "", text, flags=re.M)
    for key, meta in sprites.items():
        line = f"  {key}: {{ " + ", ".join(f"{k}: {json.dumps(v)}" for k, v in meta.items()) + " },"
        old = re.compile(r"^  %s: \{.*\},$" % re.escape(key), re.M)
        if old.search(text):
            text = old.sub(lambda _: line, text)
        else:
            text = text.replace("\n};\n\nwindow.IMAGES", "\n" + line + "\n};\n\nwindow.IMAGES", 1)
    if bar:
        new = '"zippyBar": ' + json.dumps(bar, indent=2).replace("\n", "\n  ")
        text, n = re.subn(r'"zippyBar": \[.*?\n  \]', lambda _: new, text, flags=re.S)
        if not n and "window.GEOM = {\n" in text:  # (a sprites.js just written by tools/prepare_assets.py)
            text = text.replace("window.GEOM = {\n", "window.GEOM = {\n  " + new + ",\n", 1)
        elif not n:
            text += "\nwindow.GEOM = {\n  " + new + "\n};\n"
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)


def main():
    check = "--check" in sys.argv
    check_dir = os.environ.get("CHECK_DIR", "/tmp")
    sprites, bar = {}, None
    for key, src, dst, anchor, cols, rows, scale in SHEETS:
        px = load(os.path.join(ART, src), scale)
        strip, meta = split_sheet(px, anchor, cols, rows)
        meta["src"] = f"assets/{dst}.webp"
        save_webp(strip, os.path.join(OUT, dst + ".webp"))
        sprites[key] = meta
        if key == "zippy_bar":
            bar = bar_in_hands(strip, meta)
            print("  the bar: " + ", ".join(f"{i + 1}: {b['fx']:.0f},{b['fy']:.0f} w{b['w']} {b['tilt']:+.0f}°" for i, b in enumerate(bar)))
        if check:
            check_picture(strip, meta, os.path.join(check_dir, f"check-{key}.png"))
        print(f"{key:19s} -> {meta['src']}  {meta['count']} x {meta['w']}x{meta['h']}, anchor ({meta['ax']},{meta['ay']})")
    update_sprites_js(sprites, bar)
    print("assets/sprites.js: window.SPRITES and GEOM.zippyBar updated")


if __name__ == "__main__":
    main()
