#!/usr/bin/env python3
"""
The start screen's title sign, renamed: "Zippy's Golden Swap" -> "Swappy's Golden Swap" (2026-12-24; the
hero has been Swappy since 2026-12-18).

Run from anywhere:   python3 tools/make_sign.py && python3 tools/make_start.py     (numpy, scipy, Pillow)

The sign is the designer's own painting, on the sheet "start screen.png", which is left as it is. Only the
word on top changes, and it is made from the designer's own letters: the p, p, y, ' and s are the painted
ones, moved along; the S is the painted s, made a capital; the a is the p turned round (its stem cut to an
a's height); the w is the y's cup, twice. Those three are then painted as the others are: cream going down
to gold, a white rim, an amber side, and one dark outline round the whole word. The wood shows again where
the old word was. "GOLDEN SWAP", the board and its vines are not touched.

It writes art/ui/title sign.png (the sign's box on the sheet, SIGN); tools/make_start.py takes the title
sign from there.
"""
import os

import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHEET = os.path.join(ROOT, "start screen.png")
OUT = os.path.join(ROOT, "art", "ui", "title sign.png")
SIGN = (260, 60, 1260, 400)  # the sign's box on the sheet (px); below, px are in this box
K = 4  # the letters are worked on at 4 x
GOLD_TOP = 146  # "GOLDEN SWAP" begins here: the old word is above it

# the painted letters, each found by a point on its face
SEEDS = {"Z": (320, 80), "i": (400, 90), "dot": (403, 38), "p1": (435, 100), "p2": (505, 95), "y": (630, 70), "q": (665, 35), "s": (700, 100)}
KEEP = ("p1", "p2", "y", "q", "s")  # these stay as painted
# the new letters' boxes (left, top, width, height), before the word is made a little smaller to fit
S_AT = (152, 26, 92, 103)
W_AT = (246, 43.5, 103, 63.5)
A_AT = (351.5, 43.5, 69, 63.5)
FIT = 0.93  # the whole word's size
MID = (435.5, 88)  # the word's middle, which goes to...
TO = (497, 88)  # ...here on the sign
SIDE = (2.6, 7.2)  # the amber side: how far it goes to the right and down (px)


def boxed(m):
    ys, xs = np.nonzero(m)
    return m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def smooth(m, s):
    return boxed(nd.gaussian_filter(np.pad(m, 60).astype(float), s) > 0.5)


def fit(m, w, h):
    im = Image.fromarray((m * 255).astype(np.uint8)).resize((round(w * K), round(h * K)), Image.LANCZOS)
    return np.array(im) > 127


def letter_a(p):
    """The p turned round is a d; its stem's top cap comes down to the bowl's top: an a."""
    d = p[::-1, ::-1]
    cap, cut, back = 46, 172, 14  # rows of the cap; the row it comes down to; the stem's slant between (4 x px)
    out = np.zeros((d.shape[0] - (cut - cap), d.shape[1]), bool)
    out[cap:] = d[cut:]
    c = np.roll(d[:cap], -back, axis=1)
    out[:cap] |= c
    bowl = d[cut - cap:cut].copy()  # the bowl's own top, beside the cap
    bowl[:, 196:] = False
    out[:cap] |= bowl
    return smooth(out, 3.2)


def letter_w(y):
    """The y's cup (its two stems, no tail), twice, side by side."""
    pts = np.array([(0, 234), (102, 235), (142, 230), (182, 208), (227, 186), (267, 152), (303, 108), (330, 60)], float)
    X = np.arange(y.shape[1])
    line = np.interp(X, pts[:, 0], pts[:, 1])
    cup = y & (np.arange(y.shape[0])[:, None] <= line[None, :])
    cup[:, :44] &= np.arange(y.shape[0])[:, None] < 240
    step = 163
    out = np.zeros((cup.shape[0], cup.shape[1] + step), bool)
    out[:, :cup.shape[1]] |= cup
    out[:, step:] |= cup
    return smooth(nd.binary_closing(np.pad(out, 20), iterations=16), 5)


def ramp(v, stops):
    """Colours along v: stops = [(value, (r, g, b)), ...]"""
    xs = [s[0] for s in stops]
    return np.stack([np.interp(v, xs, [s[1][c] for s in stops]) for c in range(3)], -1)


def over(rgb, a, top, t):
    """top (alpha t, 0..1) painted over rgb (alpha a), all floats"""
    t = t[..., None]
    A = t + a[..., None] * (1 - t)
    out = np.where(A > 0, (top * t + rgb * a[..., None] * (1 - t)) / np.maximum(A, 1e-6), 0)
    return out, A[..., 0]


def paint(face):
    """A letter painted as the designer's: (rgb, alpha) at 4 x, from its face's shape."""
    H, W = face.shape
    y = np.arange(H)[:, None] / K
    soft = lambda m, s=1.6: np.clip(nd.gaussian_filter(m.astype(float), s), 0, 1)
    # the amber side: the face drawn again and again, a little further right and down, over a thin amber rim
    side = nd.binary_dilation(face, iterations=int(1.1 * K))
    depth = np.where(side, 0.0, np.inf)
    n = 24
    for i in range(1, n + 1):
        dx, dy = round(SIDE[0] * K * i / n), round(SIDE[1] * K * i / n)
        m = np.zeros_like(face)
        m[dy:, dx:] = side[:H - dy, :W - dx]
        depth = np.where(m & np.isinf(depth), i / n, depth)
    body = np.isfinite(depth)
    dist = nd.distance_transform_edt(~face) / K
    v = np.where(body, dist, 0)
    rgb = ramp(v, [(0, (253, 180, 34)), (1.4, (246, 152, 12)), (2.2, (226, 120, 4)), (3.0, (184, 84, 2)), (7, (164, 70, 0))])
    rgb = nd.gaussian_filter(rgb, (1.4, 1.4, 0))
    a = soft(body)
    # the face: cream at the top of the word, gold at its foot
    g = ramp(np.repeat(y, W, 1), [(26, (254, 248, 196)), (46, (254, 245, 178)), (66, (253, 241, 154)), (86, (254, 231, 119)), (104, (253, 219, 90)), (124, (254, 208, 67)), (138, (253, 194, 46))])
    inn = nd.distance_transform_edt(face) / K
    # its rim: white where the edge looks up, pale gold elsewhere
    f = nd.gaussian_filter(face.astype(float), 5)
    gy, gx = np.gradient(f)
    up = np.clip((gy * 0.95 + gx * 0.3) / np.maximum(np.hypot(gx, gy), 1e-6), 0, 1)
    up = nd.gaussian_filter(up, 3)
    white = np.clip(1.5 - np.abs(inn - 1.2) / 1.1, 0, 1) * np.clip(up * 1.9, 0, 1) * np.clip(1.25 - (y - 40) / 190, 0.6, 1)
    pale = np.clip(1.3 - np.abs(inn - 1.8) / 1.1, 0, 1) * 0.6
    g = g + (np.array([255, 243, 190.0]) - g) * pale[..., None]
    g = g + (np.array([255, 254, 248.0]) - g) * white[..., None]
    return over(rgb, a, g, soft(face))


def main():
    box = np.array(Image.open(SHEET).convert("RGBA").crop(SIGN))
    H, W = box.shape[:2]
    big = np.array(Image.fromarray(box[..., :3]).resize((W * K, H * K), Image.LANCZOS)).astype(float)
    red, green = big[..., 0], nd.gaussian_filter(big[..., 1], 1.2)
    faces = (green > 176) & (red > 215)
    faces[GOLD_TOP * K:] = False
    lab, _ = nd.label(faces)
    old = {k: lab == lab[y * K, x * K] for k, (x, y) in SEEDS.items()}

    # ---- the word, at 4 x, on its own sheet
    PAD = 60 * K
    word = np.zeros((GOLD_TOP * K + PAD, W * K, 3))
    alpha = np.zeros(word.shape[:2])
    full = np.zeros(word.shape[:2], bool)

    def place(m, at):
        out = np.zeros(word.shape[:2], bool)
        x, y = round(at[0] * K), round(at[1] * K)
        out[y:y + m.shape[0], x:x + m.shape[1]] = m
        return out

    s, p, y = boxed(old["s"]), boxed(old["p1"]), boxed(old["y"])
    new = [
        place(smooth(fit(s, S_AT[2], S_AT[3]), 3), S_AT),
        place(fit(letter_w(y), W_AT[2], W_AT[3]), W_AT),
        place(fit(letter_a(p), A_AT[2], A_AT[3]), A_AT),
    ]
    for m in new:
        rgb, a = paint(m)
        word, alpha = over(word, alpha, rgb, a)
    # the painted letters: their faces and amber sides, as they are (their dark outline is drawn again below)
    for k in KEEP:
        m = np.zeros_like(full)
        m[:faces.shape[0]] = old[k][:m.shape[0]] if faces.shape[0] >= m.shape[0] else old[k]
        near = nd.binary_dilation(m, iterations=int(1.8 * K))
        reach = near.copy()
        for i in range(1, 9):
            dx, dy = round((SIDE[0] + 0.8) * K * i / 8), round((SIDE[1] + 0.6) * K * i / 8)
            reach[dy:, dx:] |= near[:near.shape[0] - dy, :near.shape[1] - dx]
        for o in KEEP:  # (a neighbour's face is not this letter's side)
            if o != k:
                reach[:faces.shape[0]] &= ~old[o][:reach.shape[0]]
        src = np.zeros_like(word)
        src[:] = big[:word.shape[0]]
        lit = np.clip((nd.gaussian_filter(src[..., 0], 1) - 88) / 50, 0, 1)
        lit[(GOLD_TOP - 1) * K:] = 0
        t = np.where(nd.binary_erosion(m, iterations=3), 1.0, lit) * np.clip(nd.gaussian_filter(reach.astype(float), 1.5), 0, 1)
        word, alpha = over(word, alpha, src, t)

    # ---- made to fit, and put in its place (a layer of the sign's own size, still at 4 x)
    im = Image.fromarray(np.dstack([word, alpha * 255]).clip(0, 255).round().astype(np.uint8))
    inv = 1 / FIT
    im = im.convert("RGBa").transform((W * K, H * K), Image.AFFINE, (inv, 0, (MID[0] - TO[0] * inv) * K, 0, inv, (MID[1] - TO[1] * inv) * K), Image.BICUBIC)
    wa = np.array(im)[..., 3] / 255

    # ---- one dark outline round it, as the designer's: nearly black at the letters, brown further out
    body = wa > 0.5
    d = nd.distance_transform_edt(~body) / K
    R = 7.6
    halo = ramp(d, OUTLINE)
    ha = np.clip((R - d) * K / 2 + 0.5, 0, 1)
    ha = nd.gaussian_filter(ha, 1.4)

    # ---- the board without the old word: its wood again, and nothing above its top edge
    rgb, al = box[..., :3].astype(float), box[..., 3].astype(float) / 255
    # ("GOLDEN SWAP": its letters, and how far each px above them is from them)
    bright = (box[..., 0] > 205) & (box[..., 1] > 120) & (box[..., 3] > 200)
    glab, _ = nd.label(bright)
    gold = np.isin(glab, np.setdiff1d(np.unique(glab[GOLD_TOP + 14:GOLD_TOP + 40, 60:940]), [0]))
    gd = nd.distance_transform_edt(~gold)
    yy, xx = np.mgrid[0:H, 0:W]
    L0, L1, R0, R1 = WOOD
    was = np.zeros((H, W), bool)
    for m in old.values():
        was |= m[::K, ::K]
    was = nd.distance_transform_edt(~was)
    gone = (xx >= L1 - 8) & (xx < R0 + 4) & (yy < GOLD_TOP + 6) & (gd > 7.5) | (was < 13) & (yy < GOLD_TOP + 6) & (gd > 1.5)
    # each row's wood from the clear boards at the word's two sides, mirrored along, one into the other
    # (higher up there are vines on them, and lower down "GOLDEN SWAP": there, clear rows up and down again)
    def mirrored(v, a, b):
        n = b - a
        q = np.mod(v - a, 2 * n)
        return (a + np.where(q < n, q, 2 * n - 1 - q)).astype(int)
    x0, y0, x1, y1 = CLEAR
    low = mirrored(yy, PLANK, ROWS)
    left, right = rgb[low, mirrored(xx, L0, L1)], rgb[low, mirrored(xx, R0, R1)]
    high = rgb[mirrored(yy, y0, y1), mirrored(xx, x0, x1)]
    left, right = (np.where((yy < PLANK)[..., None], high, v) for v in (left, right))
    mix = np.clip((xx - 262) / 480, 0, 1)[..., None]
    wood = left * (1 - mix) + right * mix
    # and the dark outline of "GOLDEN SWAP" on it, where the old word's feet were
    o = np.clip((8.2 - gd) / 1.6, 0, 1)[..., None]
    wood = wood * (1 - o) + ramp(gd, OUTLINE) * o
    g = nd.gaussian_filter(gone.astype(float), 1.0)
    g = np.where(gone, 1, g) * (gd > 1.5)
    rgb = rgb * (1 - g[..., None]) + wood * g[..., None]
    top = np.interp(np.arange(W), EDGE_X, EDGE_Y)[None, :]
    al = np.where(gone & (yy < PLANK), np.clip(yy - top + 0.5, 0, 1), al)

    # ---- together (the word's shadow on the wood, its outline, the word; "GOLDEN SWAP" stays in front)
    small = lambda arr: np.array(Image.fromarray(arr.clip(0, 255).astype(np.uint8)).resize((W, H), Image.LANCZOS)).astype(float)
    outline_a = small(ha * 255) / 255
    outline = small(halo)
    shade = nd.shift(nd.gaussian_filter(outline_a, 3.5), (4, 1.5)) * 0.6 * (al > 0)
    front = np.clip(1.6 - gd / 1.4, 0, 1)
    rgb = rgb * (1 - (shade * (1 - front))[..., None])
    rgb, al = over(rgb, al, outline, outline_a * (1 - front))
    lay = np.array(im.resize((W, H), Image.LANCZOS)).astype(float)
    la = lay[..., 3] / 255
    lrgb = np.where(la[..., None] > 0, lay[..., :3] / np.maximum(la[..., None], 1e-6), 0)
    rgb, al = over(rgb, al, lrgb, la * (1 - front))
    out = np.dstack([rgb, al * 255]).clip(0, 255).round().astype(np.uint8)
    out[out[..., 3] == 0] = 0
    Image.fromarray(out).save(OUT, optimize=True)
    ys, xs = np.nonzero(out[..., 3])
    print(f"{os.path.relpath(OUT, ROOT)}: the sign is at {xs.min()}, {ys.min()} to {xs.max() + 1}, {ys.max() + 1} in its box")


# the board's top edge behind the old word (x, y), and the clear wood at its two sides (from x to x)
EDGE_X, EDGE_Y = [250, 400, 600, 740], [71, 66, 64, 67]
WOOD = (214, 262, 742, 800)
PLANK, ROWS = 112, 140  # the plank under the old word: its rows, clear of vines and of "GOLDEN SWAP"
CLEAR = (238, 102, 262, 111)  # a clear bit of the plank above it (box)
# the dark outline round the letters: its colour, so many px out
OUTLINE = [(0, (30, 7, 0)), (2.4, (42, 12, 0)), (4.6, (66, 22, 2)), (7.6, (88, 33, 4))]

if __name__ == "__main__":
    main()
