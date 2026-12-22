#!/usr/bin/env python3
"""
Swappy's vine in the play scene, made from the vine he holds on the start screen (2026-12-22).

Review, 2026-12-22: "it's not looking like it's hanging on the vine ... let's make a natural look". He
hung under the pointed end of a leafy garland (tree bails.png), which only touched the curl of his tail.
Now his tail is wrapped round a real vine: the twisted green vine of the designer's own start screen
("start screen.png", the piece of Swappy swinging on it), drawn behind the arch of his tail, through
its curl, and in front of the tip of his tail (js/world.js, the vine section).

The vine on the sheet runs from the top of the piece down to his fist (CLEAN rows). Each row of it is
moved sideways so it hangs straight down (it leans at the top on the sheet) and made VW px wide; its
leaf (to the right of it) is kept apart and hung on the long vine again here and there. Drawn a little
longer (STRETCH: the twist of a vine pulled taut by his weight), the strip is stacked end to end into:

  assets/bg/liana.webp      the vine from above the screen down to his tail. (ax, ay): the point that
                            sits in the arch of his tail (the vine turns round it as he swings); a
                            little of the vine goes on below it, out of sight behind the arch.
  assets/bg/liana-low.webp  the bit of vine in the curl of his tail and on down behind his head (it
                            moves with him). (ax, ay): the same point. It fades out at its foot, where
                            his head hides it.

Both are coloured for the night scene (NIGHT, below): the tree's dark teal leaves, with the moon's light
down the vine's right side. It writes their entries (liana, lianaLow) in IMAGES in assets/sprites.js in
place of the old ones.
Needs numpy, scipy and Pillow (tools/make_start.py cuts the piece). Run it again after changing the
sheet; a new piece of Swappy on the sheet needs new CLEAN, LEAF and STALK rows.
"""
import os
import re
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_start as MS  # noqa: E402  (the sheet, and how a piece is cut from it)

ROOT = MS.ROOT
OUT = os.path.join(ROOT, "assets", "bg")
SPRITES = os.path.join(ROOT, "assets", "sprites.js")
PIECE_AT = next(p[2] for p in MS.PIECES if p[0] == "tZippy")  # Swappy on his vine, on the sheet

# In the piece's px (571 x 817):
CLEAN = (4, 186)  # rows of plain vine: from just under the sheet's edge to just above his fist
LEAF = (96, 176)  # rows of the vine's leaf, which hangs to the right of it
STALK = (98, 141)  # rows where the leaf's stalk hides the vine's right edge (the edge is guessed there)
VW = 40  # the vine's width in the strip (px; on the sheet it is 35-46)
OW = 52  # the strip's width (a little room each side for its soft edge)
STRETCH = 1.4  # the strip drawn this much longer
SEAM = 14  # rows where one length of the strip fades into the next

# The long vine, in px of the strip (the game draws it at LIANA.scale, js/world.js):
BELOW = 18  # how far it goes on below the point in the arch of his tail (out of sight behind it)
LENGTH = 2100  # how far it goes up from there: past the top of the screen in every swing
# its leaves: how far above the point in his tail the stalk joins the vine, and on which side
LEAVES = [(118, "right"), (330, "left"), (560, "right"), (820, "left"), (1090, "right"), (1380, "left")]
LOW = (18, 262)  # the bit in his curl: from above the point in his tail to below it
LOW_FADE = 40  # rows at its foot where it fades out
PAD = 64  # room for a leaf each side of the long vine

# By moonlight (user, 2026-12-22, with a picture of the vine in front of the tree's leaves: "The hanging
# vine should match with the tree, and this is a night theme"): the start screen's vine is lit like day,
# bright yellow-green. Its colours are made again from its own light and dark (its twist and the veins of
# its leaves stay), in the night colours of the tree's leaves (assets/bg/moonlit/12-canopy.webp, its own
# colours from dark to light, a touch greener here, as the vine is a stem in front of them) and the
# dark of the tree's bark in the lines of its twist. The moon is up at the right (tools/make_moonlit.py):
# its cool light runs down the right side of the vine and catches the leaves' tops; its left side is in
# shade.
NIGHT = [(0.0, "#0d1220"), (0.2, "#0d2c35"), (0.45, "#164a50"), (0.7, "#236864"), (0.88, "#367f75"), (1.0, "#5b9d8d")]
MOON = "#b4cdf0"  # the moonlight
RIM = 0.5  # how strong it is on the vine's right side
SHADE = 0.28  # how much darker the vine's left side is


def edges(alpha):
    """For each row down to the fist: the vine's left and right edge (smoothed)."""
    n = CLEAN[1]
    left, right = np.zeros(n), np.zeros(n)
    for y in range(n):
        row = alpha[y, :260] > 128
        xs = np.nonzero(row)[0]
        x = xs[0]
        while x < 259 and row[x + 1]:
            x += 1
        left[y], right[y] = xs[0], x
    a, b = STALK
    right[a:b] = right[a - 2] + (right[b] - right[a - 2]) * (np.arange(a, b) - a) / (b - a)
    k = np.ones(5) / 5
    smooth = lambda v: np.convolve(np.pad(v, 2, mode="edge"), k, "valid")
    return smooth(left), smooth(right)


def premul(p):
    q = p.astype(np.float64)
    q[..., :3] *= q[..., 3:4] / 255.0
    return q


def unpremul(q):
    p = q.copy()
    a = p[..., 3:4]
    p[..., :3] = np.where(a > 0, p[..., :3] * 255.0 / np.maximum(a, 1e-6), 0)
    return np.clip(np.rint(p), 0, 255).astype(np.uint8)


def strip_and_leaf(piece):
    """The vine straightened (premultiplied, CLEAN rows, OW wide) and its leaf (premultiplied, its
    stalk's end at its left edge, in the row stalk_y)."""
    pm = premul(piece)
    left, right = edges(piece[..., 3])
    mid, width = (left + right) / 2, right - left + 1
    xs = np.arange(piece.shape[1])
    xo = np.arange(OW) - (OW - 1) / 2
    rows = []
    for y in range(*CLEAN):
        src = mid[y] + xo * width[y] / VW
        row = np.stack([np.interp(src, xs, pm[y, :, c], left=0, right=0) for c in range(4)], -1)
        if LEAF[0] <= y < LEAF[1]:  # the leaf goes: only the vine is kept
            row *= np.clip((right[y] + 1.5 - src) / 1.5, 0, 1)[:, None]
        rows.append(row)
    strip = np.array(rows)
    # the leaf: what is right of the vine in its rows
    a, b = LEAF
    x0 = int(np.floor(right[a:b].min()))
    leaf = pm[a:b, x0:x0 + 80].copy()
    for i, y in enumerate(range(a, b)):
        cut = np.clip((np.arange(x0, x0 + 80) - right[y] - 0.5) / 1.5, 0, 1)
        leaf[i] *= cut[:, None]
    ys, xs_ = np.nonzero(leaf[..., 3] > 8)
    leaf = leaf[: ys.max() + 1, xs_.min(): xs_.max() + 1]
    stalk_y = int(ys[xs_ == xs_.min()].mean())
    return strip, leaf, stalk_y


def hexc(h):
    return np.array([int(h[i: i + 2], 16) for i in (1, 3, 5)], np.float64) / 255.0


def ramp(t, stops):
    """t (0..1) -> the colour between the stops it falls between."""
    t = np.clip(t, 0, 1)
    ps = np.array([p for p, _ in stops])
    cs = np.array([hexc(c) for _, c in stops])
    return np.stack([np.interp(t, ps, cs[:, c]) for c in range(3)], -1)


def light_range(pm):
    """The vine's darkest and lightest (2nd and 98th percentile of its solid pixels' lightness)."""
    p = unpremul(pm).astype(np.float64) / 255.0
    lum = p[..., :3] @ [0.299, 0.587, 0.114]
    solid = p[..., 3] > 0.8
    return np.percentile(lum[solid], 2), np.percentile(lum[solid], 98)


def by_moonlight(pm, lo, hi, side=None):
    """pm (premultiplied) in the night's colours (NIGHT), by its own lightness between lo and hi. side:
    for each column, where it is across the vine (-1 its left edge, 1 its right edge), for the moon's
    light down its right side and the shade on its left; without it (a leaf), the moon catches only its
    lightest parts."""
    p = unpremul(pm).astype(np.float64) / 255.0
    rgb, a = p[..., :3], p[..., 3:]
    t = np.clip((rgb @ [0.299, 0.587, 0.114] - lo) / (hi - lo), 0, 1)
    c = ramp(t, NIGHT)
    if side is not None:
        u = np.broadcast_to(side, t.shape)
        rim = np.clip((u - 0.1) / 0.8, 0, 1) ** 1.8 * RIM * (0.35 + 0.65 * t)
        c = c * (1 - SHADE * np.clip((-u - 0.2) / 0.8, 0, 1))[..., None]
    else:
        rim = np.clip((t - 0.7) / 0.3, 0, 1) ** 2 * RIM * 0.6
    c = c + rim[..., None] * hexc(MOON)
    out = np.concatenate([np.clip(c, 0, 1), a], -1)
    return premul(np.rint(out * 255).astype(np.uint8))


def stretched(strip):
    h = int(round(strip.shape[0] * STRETCH))
    im = Image.fromarray(unpremul(strip)).resize((OW, h), Image.LANCZOS)
    return premul(np.array(im))


def stack(tile, rows, cut=0):
    """rows of vine, one length of the tile on another from the bottom up. Where two meet they overlap
    by SEAM rows, the lower one fading into the upper one. The lowest length is cut rows short at its
    foot (so the vine's foot is another part of the twist)."""
    out = np.zeros((rows, OW, 4))
    seg = tile[: tile.shape[0] - cut]
    foot = rows  # the row under this length's foot
    first = True
    while foot > 0:
        n = seg.shape[0]
        top = foot - n
        part = seg[max(0, -top):]
        lo = max(top, 0)
        if first:
            out[lo:foot] = part
        else:
            # its last SEAM rows lie over the top of the length below: the upper one comes in going up
            k = min(SEAM, foot - lo)
            w = np.linspace(1, 0, SEAM)[SEAM - k:][:, None, None]
            out[foot - k: foot] = part[len(part) - k:] * w + out[foot - k: foot] * (1 - w)
            out[lo: foot - k] = part[: len(part) - k]
        if top <= 0:
            break
        foot = top + SEAM
        seg = tile
        first = False
    return out


def put(canvas, img, x, y):
    """Lay img (premultiplied) over canvas at (x, y) (its top-left)."""
    h, w = img.shape[:2]
    region = canvas[y: y + h, x: x + w]
    a = img[..., 3:4] / 255.0
    region[:] = img + region * (1 - a)


def entry(key, src, w, h, ax, ay):
    return f'  {key}: {{ src: "{src}", w: {w}, h: {h}, ax: {ax}, ay: {ay} }},'


def main():
    if not os.path.exists(MS.SHEET):
        sys.exit('"start screen.png" (the sheet of the start screen\'s pieces) is not in the game\'s folder')
    sheet = np.array(Image.open(MS.SHEET).convert("RGBA"))
    piece = MS.cut(sheet, MS.components(sheet[..., 3]), PIECE_AT)
    strip, leaf, stalk_y = strip_and_leaf(piece)
    tile = stretched(strip)
    # by moonlight: the vine and its leaf in the night's colours, on one scale of light and dark
    lo, hi = light_range(tile)
    tile = by_moonlight(tile, lo, hi, side=(np.arange(OW) - (OW - 1) / 2) / (VW / 2))
    leaf = by_moonlight(leaf, lo, hi)

    # the long vine: LENGTH rows above the point in his tail and BELOW under it, leaves on both sides
    rows = LENGTH + BELOW
    vine = stack(tile, rows)
    W = OW + 2 * PAD
    long_ = np.zeros((rows, W, 4))
    long_[:, PAD: PAD + OW] = vine
    edge = (OW - 1) / 2 + VW / 2  # the vine's right edge, from the strip's left
    for up, side in LEAVES:
        y = LENGTH - up - stalk_y
        if side == "right":
            put(long_, leaf, PAD + int(edge) - 2, y)
        else:
            m = leaf[:, ::-1]  # the same leaf, on the other side
            put(long_, m, PAD + int(round((OW - 1) / 2 - VW / 2)) + 2 - m.shape[1], y)
    ys, xs = np.nonzero(long_[..., 3] > 0)
    x0, x1 = xs.min(), xs.max() + 1
    long_ = long_[:, x0:x1]
    ax, ay = PAD + (OW - 1) / 2 - x0, LENGTH

    # the bit in the curl of his tail, from another part of the strip than the one just above it
    a, b = LOW
    low = stack(tile, a + b, cut=tile.shape[0] // 2)
    fade = np.ones(a + b)
    fade[-LOW_FADE:] = np.linspace(1, 0, LOW_FADE)
    low *= fade[:, None, None]

    os.makedirs(OUT, exist_ok=True)
    out = []
    for key, name, img, gx, gy in (("liana", "liana", long_, ax, ay), ("lianaLow", "liana-low", low, (OW - 1) / 2, a)):
        Image.fromarray(unpremul(img)).save(os.path.join(OUT, name + ".webp"), "WEBP", quality=90, alpha_quality=100, method=6)
        out.append(entry(key, f"assets/bg/{name}.webp", img.shape[1], img.shape[0], round(gx, 1), gy))
        print(f"{key:9s} assets/bg/{name}.webp {img.shape[1]} x {img.shape[0]}, the point in his tail at {round(gx, 1)}, {gy}")

    # IMAGES in sprites.js: the vine's entries (or the old vine, vineE) out, these in where they were
    text = open(SPRITES, encoding="utf-8").read()
    old = re.compile(r"^  (?:vineE|liana|lianaLow): \{.*\},\n", re.M)
    first = old.search(text)
    if not first:
        sys.exit("assets/sprites.js has no vine entry (vineE or liana) to replace")
    at = first.start()
    text = old.sub("", text)
    text = text[:at] + "".join(e + "\n" for e in out) + text[at:]
    with open(SPRITES, "w", encoding="utf-8") as f:
        f.write(text)
    print("assets/sprites.js: IMAGES.liana and IMAGES.lianaLow written")


if __name__ == "__main__":
    main()
