"""Zippy's Golden Swap: the moonlit valley background (user, 2026-12-18: "make a background like i have
shared you image ... use this background in game").

Cuts the pieces out of "background ui .png" (the sheet of separate elements: tree, leaves, moon, cloud,
cliff, waterfall, sky, grass, flowers, two bands of hills and the stone floor) and lays them out like the
reference picture the user shared with it (a tree at the left under its leaves, misty hills with a valley
in the middle, a cliff with a waterfall and the full moon at the right, the stone floor in front), in the
game's 1920 x 1080 stage, around where the game puts Zippy, Grumble, the balance and the bars.

The cliff and the waterfall stand on the ground (user, 2026-12-22, with a picture of them ending above the
floor, the misty hills showing under them: "the mountain is floating in the air, please fix the mountain
and the water also, and slightly more cover the mound with grass"): the cliff's foot is drawn longer, down
behind the floor (CLIFF_FOOT), and the waterfall too (FALL_LONGER), so the water falls behind the grass;
the sheet's patch of grass, turned round, grows at their feet behind the floor's back edge (bgBank); and a
few more of the cliff's own bushes grow on its bare rock (CLIFF_BUSHES): a bushy foot like the one at its
far side, and one more clump on its face.

Writes, into assets/bg/moonlit/:
  NN-<name>.webp   every layer, already sized (the sky at the back ... the flowers in front)
  fall-flow.webp   the streaks of light that run down the waterfall (js/world.js, bgFall)
  band.webp        a small copy of the whole scene, for the bands beside the stage (styles.css)
and replaces the background entries in assets/sprites.js (the bg* pictures in IMAGES, and BG_LAYERS); one
of them, bgFallMask, the waterfall's outline for the mask on its running light, is a small PNG written
right into sprites.js as a data: URL (a picture file can't be a CSS mask when the game is opened from
disk).
A preview of the whole scene goes to the path in PREVIEW (or the second argument), for checking.

The sky is drawn here (a gradient matched to the sheet's sky swatch and the reference, with the moon's
glow), not stretched from the small swatch. Which layers are props (they fade under the dark of a side
view, and are not mirrored past the scene's right edge) is set by their "anim": see PROPS in
js/world.js.

Needs Python 3 with numpy, Pillow and scipy. Run from the project folder:
    python3 tools/make_moonlit.py ["background ui .png"] [preview.png]
To move, resize or flip a piece, change LAYOUT below and run it again.
"""
import base64
import io
import json
import os
import re
import sys

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SHEET = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "background ui .png")
PREVIEW = sys.argv[2] if len(sys.argv) > 2 else None
OUT = os.path.join(ROOT, "assets", "bg", "moonlit")
SPRITES = os.path.join(ROOT, "assets", "sprites.js")
W, H = 1920, 1080

# ---------------------------------------------------------------- the pieces in the sheet
# name: a box round the piece in the sheet (px). Every shape on the sheet (a run of solid pixels) goes to
# the first piece in this order whose box holds the shape's centre (the moon's centre is inside the
# tree's box, so the moon comes first), and each piece is cut out by its own shapes' outline, so its
# neighbours' edges and the faint specks round the pieces on the sheet are dropped.
PIECES = {
    "moon": (230, 272, 346, 392),
    "cloud": (376, 310, 600, 362),
    "firefly": (606, 310, 660, 362),  # (not used: the fireflies are drawn by the game, js/world.js bgNight)
    "tuft": (854, 660, 944, 716),
    "flowers": (954, 610, 1121, 738),
    "lawn": (478, 620, 838, 748),  # the patch of grass
    "fall": (985, 218, 1115, 548),  # the waterfall, with the mist at its foot
    "cliff": (605, 150, 1018, 542),
    "canopy": (365, 10, 895, 230),  # the leaves over the branch
    "tree": (0, 50, 385, 535),  # the trunk and its long branch, no leaves
    "sky": (12, 560, 470, 772),  # (not used: the sky is drawn, in the swatch's colours)
    "hillsFar": (0, 808, 1122, 972),
    "hills": (0, 978, 1122, 1212),
    "floor": (0, 1230, 1122, 1398),
}

# ---------------------------------------------------------------- where each layer goes (stage px)
# Back to front. x, y: the piece's top left; s: its scale (sheet px -> stage px); flip: turned round.
# anim (js/world.js, buildBackground): null for the open landscape; for props (in front, fading under
# the dark of a side view): "still", "canopy" (the leaves sway from the trunk), "fall" (the water runs),
# "tuft" / "sway" (a plant sways from its foot). Props in a run share one box: the cliff, the waterfall
# and the grass at their feet stand behind the floor, the tree and the plants in front of it.
#   The game around it (js/engine.js, CQ.L): Zippy hangs by his tail from a vine at x 420 that comes down
# out of the leaves; Grumble sleeps at the bottom left (x 30-500, y 650-950) on the grass under the tree;
# the balance stands in the middle (x 690-1480) with its base on the floor (y ~880); the bars' stools at
# y 880-1040 (x 690-1480). After a wrong swap Zippy's head peeks out from behind the trunk at y 412
# (js/world.js, PEEK), so the trunk must be wide there (its right edge is at x ~163).
LAYOUT = [
    # key, file, piece, x, y, s, anim, extra
    ("bgSky", "01-sky", "SKY", 0, 0, 1, None, {}),
    ("bgMoon", "02-moon", "moon", 1518, 246, 0.9, "still", {}),
    ("bgClouds", "03-clouds", "CLOUDS", 0, 110, 1, "drift", {}),
    ("bgHillsFar", "04-hills-far", "hillsFar", -24, 426, 1.77, None, {}),
    ("bgHills", "05-hills", "hills", -24, 478, 1.77, None, {}),
    ("bgCliff", "06-cliff", "cliff", 1578, 196, 1.62, "still", {"flip": True}),
    ("bgFall", "07-waterfall", "fall", 1716, 300, 1.6, "fall", {}),
    # the grass at the cliff's foot: the patch of grass, turned round, behind the floor, so only its back
    # edge and its blades show over the floor's back edge (y ~810-840 there), hiding where the cliff and
    # the water meet the ground; its left end, low, is all behind the floor, clear of the balance
    ("bgBank", "08-bank", "lawn", 1470, 736, 1.6, "still", {"flip": True}),
    ("bgFloor", "09-floor", "floor", -96, 796, 1.9, None, {}),
    ("bgLawn", "10-lawn", "lawn", -96, 702, 1.85, None, {}),
    ("bgTree", "11-tree", "tree", -35, -2, 2.0, "still", {}),
    ("bgCanopy", "12-canopy", "canopy", -150, -172, 1.82, "canopy", {}),
    ("bgTuft", "13-tuft", "tuft", 1772, 770, 1.8, "tuft", {}),
    ("bgFlowers", "14-flowers", "flowers", 1662, 900, 1.62, "sway", {}),
]
# The cliff on the ground (2026-12-22). In the cut piece's own px (the sheet's, before the turn and the
# scale; the game shows its right part, turned round to the left, x ~290-400).
#  - its foot: the rows from y 330 down drawn 45 rows taller, so the rock goes down behind the grass and
#    the floor (it ended at stage y ~790-806, above the floor's back edge at ~810-838);
#  - bushes: a clump of the cliff's own bushes (the one round a point, in the piece's px), its foot's middle
#    at (x, y), at a scale, maybe turned round. Each casts a soft shadow on the rock under it.
CLIFF_FOOT = (330, 45)
CLIFF_BUSHES = [
    # from (x, y), to foot (x, y), scale, turned round
    ((60, 345), (318, 392), 1.0, True),  # the bushy far foot, turned round, at the near foot
    ((325, 160), (318, 238), 0.8, False),  # the small clump under the top, once more on the bare face below
]
# The waterfall down to the ground: its rows from y 60 to 260 (the falling water, all streaks) drawn 31 rows
# taller, so its foot and the mist there move down behind the grass (stage y ~795 -> ~845).
FALL_LONGER = (60, 260, 31)
# the clouds: the sheet's one wisp, a few times over, in a strip the width of the stage that drifts
# round (js/world.js, bgClouds: two copies, one stage width apart). None comes near the strip's ends.
CLOUDS_H = 260
WISPS = [
    # centre x, centre y (in the strip), scale, flip, opacity
    (1060, 100, 1.65, False, 0.85),
    (1520, 38, 1.15, True, 0.7),
    (690, 205, 1.05, True, 0.6),
    (330, 150, 1.3, False, 0.65),
]
MOON = (1565, 294)  # the moon's centre (stage px), for its glow in the sky
# the sky: colour by stage y, matched to the reference (top) and the sheet's swatch (lower down)
# (lower down, in the valley between the hills, it turns to the hills' own mist)
SKY_STOPS = [(0, (15, 33, 77)), (180, (17, 37, 84)), (270, (23, 44, 96)), (350, (30, 53, 109)), (420, (37, 61, 121)),
             (480, (46, 70, 134)), (560, (56, 88, 148)), (640, (74, 114, 160)), (700, (85, 126, 165)),
             (1080, (85, 126, 165))]


# ---------------------------------------------------------------- helpers
def load_sheet():
    return np.asarray(Image.open(SHEET).convert("RGBA")).astype(np.float32)


_SHAPES = None


def shapes(sheet):
    """Every shape on the sheet, given to its piece: {piece: mask of its shapes}."""
    global _SHAPES
    if _SHAPES is None:
        solid = sheet[..., 3] > 24
        lab, n = ndi.label(ndi.binary_closing(solid, iterations=3))
        sizes = ndi.sum(solid, lab, range(1, n + 1))
        centres = ndi.center_of_mass(solid, lab, range(1, n + 1))
        owner = np.zeros(n + 1, np.int32)  # shape -> piece number + 1 (0: a speck, dropped)
        names = list(PIECES)
        for i, (size, (cy, cx)) in enumerate(zip(sizes, centres)):
            if size < 200:
                continue
            for k, nm in enumerate(names):
                x0, y0, x1, y1 = PIECES[nm]
                if x0 <= cx < x1 and y0 <= cy < y1:
                    owner[i + 1] = k + 1
                    break
        _SHAPES = {nm: owner[lab] == k + 1 for k, nm in enumerate(names)}
    return _SHAPES


def cut(sheet, name):
    """The piece, cut out by its own shapes' outline (RGBA float array, straight alpha)."""
    mine = shapes(sheet)[name]
    if not mine.any():
        raise SystemExit(f"no shape found for {name}")
    keep = ndi.binary_dilation(mine, iterations=2) & ~ndi.binary_dilation(
        np.logical_or.reduce([m for nm, m in shapes(sheet).items() if nm != name]), iterations=1)
    a = sheet.copy()
    a[..., 3] = np.where(keep, a[..., 3], 0)  # (keeps the soft edge round each shape, not its neighbours')
    ys, xs = np.nonzero(a[..., 3] > 0)
    return a[ys.min(): ys.max() + 1, xs.min(): xs.max() + 1]


def to_img(a):
    return Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8))


def resize(a, s, flip=False):
    """Lanczos resize on premultiplied alpha (no dark fringes), then a light sharpen, as the sheet's pieces
    are drawn bigger than they are."""
    img = to_img(a)
    if flip:
        img = img.transpose(Image.FLIP_LEFT_RIGHT)
    w, h = max(1, round(img.width * s)), max(1, round(img.height * s))
    out = img.convert("RGBa").resize((w, h), Image.LANCZOS)
    if s > 1.2:
        out = out.filter(ImageFilter.UnsharpMask(radius=1.6, percent=55, threshold=2))
    return out.convert("RGBA")


def lerp_stops(stops, y):
    ys = np.array([p for p, _ in stops], np.float32)
    cs = np.array([c for _, c in stops], np.float32)
    return np.stack([np.interp(y, ys, cs[:, i]) for i in range(3)], -1)


def build_sky():
    y = np.arange(H, dtype=np.float32) + 0.5
    col = lerp_stops(SKY_STOPS, y)
    sky = np.repeat(col[:, None, :], W, 1)
    xx, yy = np.meshgrid(np.arange(W, dtype=np.float32), y)
    # the moon's glow: a close halo and a wide soft light
    d = np.hypot(xx - MOON[0], yy - MOON[1])
    glow = np.exp(-((np.maximum(d - 40, 0) / 70) ** 2)) * 0.30 + np.exp(-((np.maximum(d - 40, 0) / 330) ** 2)) * 0.13
    sky = sky + glow[..., None] * (np.array([205, 218, 255], np.float32) - sky)
    # a little haze over the horizon, lighter where the valley opens in the middle
    haze = np.exp(-(((yy - 560) / 120) ** 2)) * (0.10 + 0.06 * np.exp(-(((xx - 1000) / 520) ** 2)))
    sky = sky + haze[..., None] * (np.array([96, 136, 174], np.float32) - sky)
    # and faintly darker in the top corners, as in the reference
    vig = np.clip(1 - 0.10 * (((xx - W / 2) / (W / 2)) ** 2) * np.clip(1 - yy / 500, 0, 1), 0.85, 1)
    sky = sky * vig[..., None]
    # a touch of grain, so the wide gradient does not band
    rng = np.random.default_rng(3)
    sky = sky + rng.normal(0, 0.7, sky.shape[:2])[..., None]
    a = np.concatenate([np.clip(sky, 0, 255), np.full((H, W, 1), 255, np.float32)], -1)
    return to_img(a)


def build_clouds(sheet):
    wisp = cut(sheet, "cloud")
    strip = Image.new("RGBA", (W, CLOUDS_H), (0, 0, 0, 0))
    for cx, cy, s, flip, op in WISPS:
        im = resize(wisp, s, flip)
        a = np.asarray(im).astype(np.float32)
        a[..., 3] *= op
        im = to_img(a)
        strip.alpha_composite(im, (round(cx - im.width / 2), round(cy - im.height / 2)))
    return strip


def taller(a, y0, y1, extra):
    """The rows y0..y1 of a piece drawn `extra` rows taller (the rows under them move down). For the
    cliff's rock and the falling water, which run up and down, so being drawn longer doesn't show."""
    band = to_img(a[y0:y1]).convert("RGBa").resize((a.shape[1], y1 - y0 + extra), Image.LANCZOS)
    return np.concatenate([a[:y0], np.asarray(band.convert("RGBA")).astype(np.float32), a[y1:]], 0)


def bush_clumps(a):
    """The clumps of bushes on the cliff, numbered (scipy labels): its leaves are teal (hue 130-205), its
    rock blue-violet (212-290); a clump is its leaves, holes filled, with the dark outline round them."""
    hsv = np.asarray(to_img(a).convert("RGB").convert("HSV")).astype(np.float32)
    hue, sat = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255
    solid = a[..., 3] > 100
    leaves = solid & (hue > 130) & (hue < 205) & (sat > 0.12)
    rock = solid & (hue > 212) & (hue < 290)
    m = ndi.binary_fill_holes(ndi.binary_closing(leaves, iterations=2))
    m |= ndi.binary_dilation(m, iterations=2) & ~rock & (a[..., 3] > 60)
    return ndi.label(m)[0]


def add_bush(a, src, lab, at, foot, s, flip):
    """The clump of src round the point `at` (its own outline, soft-edged), scaled s and maybe turned round,
    onto a with its foot's middle at `foot`; first its soft shadow, a little lower, on the rock under it."""
    k = lab[at[1], at[0]]
    if not k:
        raise SystemExit(f"no bush at {at} on the cliff")
    sl = ndi.find_objects(lab)[k - 1]
    bush = src[sl].copy()
    bush[..., 3] *= np.clip(ndi.gaussian_filter((lab[sl] == k).astype(np.float32), 0.6) * 1.15, 0, 1)
    im = to_img(bush)
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    im = im.convert("RGBa").resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    p = np.asarray(im.convert("RGBA")).astype(np.float32)
    h, w = a.shape[:2]
    x0, y0 = round(foot[0] - p.shape[1] / 2), round(foot[1] - p.shape[0])

    def overlap(dy):  # (where it lands on a, and which part of it does)
        ys = slice(max(0, y0 + dy), min(h, y0 + dy + p.shape[0]))
        xs = slice(max(0, x0), min(w, x0 + p.shape[1]))
        return (ys, xs), (slice(ys.start - y0 - dy, ys.stop - y0 - dy), slice(xs.start - x0, xs.stop - x0))

    shade = np.zeros((h, w), np.float32)
    on, of = overlap(5)
    shade[on] = p[of][..., 3] / 255
    a[..., :3] *= (1 - ndi.gaussian_filter(shade, 3) * 0.45)[..., None]
    on, of = overlap(0)
    q, qa, da = p[of], p[of][..., 3:] / 255, a[on][..., 3:] / 255
    oa = qa + da * (1 - qa)
    a[on + (slice(0, 3),)] = (q[..., :3] * qa + a[on][..., :3] * da * (1 - qa)) / np.maximum(oa, 1e-6)
    a[on + (slice(3, 4),)] = oa * 255
    return a


def cliff_piece(sheet):
    """The cliff, on the ground: its foot longer (CLIFF_FOOT), and more of its own bushes (CLIFF_BUSHES)."""
    a = cut(sheet, "cliff")
    src, lab = a.copy(), bush_clumps(a)
    a = taller(a, CLIFF_FOOT[0], a.shape[0], CLIFF_FOOT[1])
    for at, foot, s, flip in CLIFF_BUSHES:
        a = add_bush(a, src, lab, at, foot, s, flip)
    return a


def fall_piece(sheet):
    """The waterfall, down to the ground (FALL_LONGER)."""
    return taller(cut(sheet, "fall"), *FALL_LONGER)


PIECE_MAKERS = {"cliff": cliff_piece, "fall": fall_piece}


def build_flow(w, h, period=240):
    """Thin streaks of light, falling: a picture as wide as the waterfall, one period tall, that tiles from
    top to bottom (js/world.js, bgFall, runs two copies of it down the water)."""
    rng = np.random.default_rng(5)
    yy, xx = np.meshgrid(np.arange(period, dtype=np.float32), np.arange(w, dtype=np.float32), indexing="ij")
    a = np.zeros((period, w), np.float32)
    for _ in range(int(w * 0.38)):
        x0 = rng.uniform(0, w)
        y0 = rng.uniform(0, period)
        ln = rng.uniform(30, 120)
        wd = rng.uniform(0.8, 2.2)
        br = rng.uniform(0.25, 0.75)
        dy = (yy - y0) % period  # wraps, so the picture tiles
        along = np.where(dy < ln, np.sin(np.pi * dy / ln), 0)
        across = np.exp(-(((xx - x0) / wd) ** 2))
        a = np.maximum(a, along * across * br)
    rgb = np.empty((period, w, 3), np.float32)
    rgb[...] = (225, 238, 255)
    out = np.concatenate([rgb, (a * 255)[..., None]], -1)
    return to_img(out)


def fall_mask(fall):
    """The waterfall's outline, as a small picture inside a data: URL, for the mask that keeps the running
    light on the water (js/world.js, bgFall). It fades out over the mist at the foot. (A data: URL because
    a picture file can't be a CSS mask on a page opened from disk, file://: the light would not show.)"""
    a = np.asarray(fall).astype(np.float32)[..., 3] / 255
    h = a.shape[0]
    y = (np.arange(h, dtype=np.float32) + 0.5) / h
    a = a * np.clip((0.95 - y) / 0.17, 0, 1)[:, None]
    m = np.zeros(a.shape + (4,), np.float32)
    m[..., :3] = 255
    m[..., 3] = a * 255
    small = to_img(m).resize((max(1, fall.width // 2), max(1, fall.height // 2)), Image.LANCZOS)
    buf = io.BytesIO()
    small.save(buf, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode(), small.width, small.height


def place(canvas, im, x, y):
    """im over canvas at (x, y), cut at the canvas's edges (alpha_composite takes no negative offsets)."""
    sx, sy = max(0, -x), max(0, -y)
    dx, dy = max(0, x), max(0, y)
    crop = im.crop((sx, sy, min(im.width, sx + W - dx), min(im.height, sy + H - dy)))
    if crop.width > 0 and crop.height > 0:
        canvas.alpha_composite(crop, (dx, dy))


# ---------------------------------------------------------------- sprites.js
def patch_sprites(images, layers):
    text = open(SPRITES, encoding="utf-8").read()
    # drop the old background pictures (bgSky ... bgTree, bgBand) from IMAGES, put the new ones in their place
    lines = text.split("\n")
    out, inserted = [], False
    for ln in lines:
        if re.match(r"\s*bg[A-Z]\w*: \{ src: \"(assets/bg/|data:)", ln):
            if not inserted:
                for k, v in images.items():
                    out.append(f'  {k}: {{ src: "{v["src"]}", w: {v["w"]}, h: {v["h"]} }},')
                inserted = True
            continue
        out.append(ln)
    if not inserted:
        raise SystemExit("assets/sprites.js: no bg* pictures in IMAGES to replace")
    text = "\n".join(out)
    new = "window.BG_LAYERS = " + json.dumps(layers, indent=2) + ";"
    text, n = re.subn(r"window\.BG_LAYERS = \[.*?\n\];", lambda m: new, text, count=1, flags=re.S)
    if n != 1:
        raise SystemExit("assets/sprites.js: BG_LAYERS not found")
    open(SPRITES, "w", encoding="utf-8").write(text)


def main():
    os.makedirs(OUT, exist_ok=True)
    sheet = load_sheet()
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    images, layers = {}, []
    for key, name, piece, x, y, s, anim, extra in LAYOUT:
        if piece == "SKY":
            im = build_sky()
        elif piece == "CLOUDS":
            im = build_clouds(sheet)
        else:
            a = PIECE_MAKERS[piece](sheet) if piece in PIECE_MAKERS else cut(sheet, piece)
            im = resize(a, s, extra.get("flip", False))
        path = os.path.join(OUT, name + ".webp")
        im.save(path, quality=88 if key != "bgSky" else 92, method=6)
        images[key] = {"src": f"assets/bg/moonlit/{name}.webp", "w": im.width, "h": im.height}
        ly = {"key": key, "x": x, "y": y, "w": im.width, "h": im.height, "anim": anim}
        layers.append(ly)
        place(canvas, im, x, y)
        print(f"{key:11s} {im.width:5d} x {im.height:<5d} at {x:5d}, {y:5d}  {anim or ''}")
    # the waterfall's running light
    fall = next(l for l in layers if l["key"] == "bgFall")
    flow = build_flow(fall["w"], fall["h"])
    flow.save(os.path.join(OUT, "fall-flow.webp"), quality=85, method=6)
    images["bgFallFlow"] = {"src": "assets/bg/moonlit/fall-flow.webp", "w": flow.width, "h": flow.height}
    src, mw, mh = fall_mask(Image.open(os.path.join(OUT, "07-waterfall.webp")).convert("RGBA"))
    images["bgFallMask"] = {"src": src, "w": mw, "h": mh}
    # the bands beside the stage: a small copy of the whole scene
    band = canvas.convert("RGB").resize((480, 270), Image.LANCZOS)
    band.save(os.path.join(OUT, "band.webp"), quality=80, method=6)
    images["bgBand"] = {"src": "assets/bg/moonlit/band.webp", "w": 480, "h": 270}
    patch_sprites(images, layers)
    if PREVIEW:
        canvas.convert("RGB").save(PREVIEW)
        print("preview:", PREVIEW)
    print(f"{len(layers)} layers -> assets/bg/moonlit/, assets/sprites.js updated")


main()
