#!/usr/bin/env python3
"""
The crown Swappy wears on his head in his rest pose, made from the pan's crown (2026-12-22).

Review, 2026-12-22 (a picture of him hanging with the crown on): "Please fix this crown". The game put
the pan's crown (assets/props/crown.webp) on his head as it is. That picture is a crown seen from a
little below, standing on its own: under its band is the open rim, the inside of the crown. On his
head it looked stuck on in front of his forehead, not worn.

Here the open rim goes: the band is drawn on down to a bottom edge that curves down in the middle, the
way a band does round a head seen from the front (the crown sheet, swappy crown.png, draws it so), and
it keeps the dark line of the rim as its outline. Under the band it casts a soft shadow on his fur.
The tines, the gems and the band above BAND_TOP are the pan's crown's own pixels.

  assets/props/crown-worn.webp  (ax, ay): the middle of the band's bottom edge, where it sits on his
                                head (js/world.js, WORN, places that point).

It writes its entry (crownWorn) in IMAGES in assets/sprites.js, after the crown's. Needs numpy, scipy
and Pillow. Run it again after changing the crown.
"""
import os
import re
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "props", "crown.webp")
OUT = os.path.join(ROOT, "assets", "props", "crown-worn.webp")
SPRITES = os.path.join(ROOT, "assets", "sprites.js")

# In the crown's px (414 x 338). Its open rim, under the band, is an ellipse: the top of it (the first
# row of its dark line) is at OPEN_YC - OPEN_B * sqrt(1 - u^2), u = (x - OPEN_CX) / OPEN_A.
OPEN_CX = 207.0
OPEN_A = 165.0
OPEN_YC = 316.0
OPEN_B = 26.0
LINE = 2.5  # the rim's dark line, kept as the band's outline
BAND_TOP = 236  # rows above this stay as they are (tines, gems, the top of the band)
# The band's new bottom edge: BASE at its ends, SAG lower in the middle.
BASE = 300.0
SAG = 10.0
# Its shadow on his fur: the band, SHADOW_DROP px lower, blurred, this dark and this colour.
SHADOW_DROP = 10
SHADOW_BLUR = 6  # sigma, px
SHADOW = 0.5
SHADOW_RGB = (60, 28, 8)  # his fur's dark brown
PAD = 30  # room under the band for the shadow


def premul(p):
    q = p.astype(np.float64)
    q[..., :3] *= q[..., 3:4] / 255.0
    return q


def unpremul(q):
    p = q.copy()
    a = p[..., 3:4]
    p[..., :3] = np.where(a > 0, p[..., :3] * 255.0 / np.maximum(a, 1e-6), 0)
    return np.clip(np.rint(p), 0, 255).astype(np.uint8)


def u_of(x):
    return min(1.0, abs(x - OPEN_CX) / OPEN_A)


def rim_top(x):
    """The top of the open rim in column x (the first row of its dark line)."""
    u = u_of(x)
    return OPEN_YC - OPEN_B * np.sqrt(1 - u * u)


def new_bottom(x):
    """The band's new bottom edge in column x (the top of its outline)."""
    u = u_of(x)
    return BASE + SAG * (1 - u * u)


def worn(src):
    h, w = src.shape[:2]
    out = np.zeros((h + PAD, w, 4))
    out[:BAND_TOP] = src[:BAND_TOP]
    for x in range(w):
        col = src[:, x]
        if col[:, 3].max() == 0:
            continue
        # rows BAND_TOP .. the rim's dark line (with it) are drawn on BAND_TOP .. the new edge (and its line)
        old_end = rim_top(x) + LINE
        new_end = new_bottom(x) + LINE
        ys = np.arange(BAND_TOP, int(np.ceil(new_end))) + 0.5
        sy = BAND_TOP + (ys - BAND_TOP) * (old_end - BAND_TOP) / (new_end - BAND_TOP) - 0.5
        y0 = np.clip(np.floor(sy).astype(int), 0, h - 1)
        y1 = np.clip(y0 + 1, 0, h - 1)
        f = (sy - y0)[:, None]
        seg = col[y0] * (1 - f) + col[y1] * f
        cover = np.clip(new_end - (ys - 0.5), 0, 1)[:, None]  # a soft cut along the edge
        out[BAND_TOP : BAND_TOP + len(ys), x] = seg * cover
    # its shadow on his fur, under the crown
    band = out[..., 3].copy()
    band[:BAND_TOP] = 0
    shade = np.zeros_like(band)
    shade[SHADOW_DROP:] = band[:-SHADOW_DROP]
    shade = gaussian_filter(shade, SHADOW_BLUR) * SHADOW
    under = np.zeros_like(out)
    under[..., 3] = shade
    for i, c in enumerate(SHADOW_RGB):
        under[..., i] = shade * c / 255.0
    return out + under * (1 - out[..., 3:4] / 255.0)


def main():
    if not os.path.exists(SRC):
        sys.exit("assets/props/crown.webp (the pan's crown) is missing")
    img = worn(premul(np.array(Image.open(SRC).convert("RGBA"))))
    ys, xs = np.nonzero(img[..., 3] >= 1)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    img = img[y0:y1, x0:x1]
    ax, ay = round(OPEN_CX - x0, 1), round(BASE + SAG + LINE - y0, 1)
    Image.fromarray(unpremul(img)).save(OUT, "WEBP", quality=92, alpha_quality=100, method=6)
    w, h = img.shape[1], img.shape[0]
    print(f"crownWorn assets/props/crown-worn.webp {w} x {h}, the middle of the band's bottom edge at {ax}, {ay}")

    # IMAGES in sprites.js: crownWorn (again) after crown
    entry = f'  crownWorn: {{ src: "assets/props/crown-worn.webp", w: {w}, h: {h}, ax: {ax}, ay: {ay} }},\n'
    text = open(SPRITES, encoding="utf-8").read()
    text = re.sub(r"^  crownWorn: \{.*\},\n", "", text, flags=re.M)
    crown = re.search(r"^  crown: \{.*\},\n", text, re.M)
    if not crown:
        sys.exit("assets/sprites.js has no crown entry to put crownWorn after")
    text = text[: crown.end()] + entry + text[crown.end() :]
    with open(SPRITES, "w", encoding="utf-8") as f:
        f.write(text)
    print("assets/sprites.js: IMAGES.crownWorn written")


if __name__ == "__main__":
    main()
