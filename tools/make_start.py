#!/usr/bin/env python3
"""
The start screen's pictures, cut from the designer's sheet of pieces "start screen.png" (2026-12-18).

Run from anywhere:   python3 tools/make_start.py        (needs numpy, scipy and Pillow)

The sheet holds every piece of the start screen on a transparent ground, each at the size it has on the
start screen as designed (1672 x 941: the jungle behind is exactly that size). Each piece is found by a
point inside it on the sheet (SHEET_AT), trimmed to what is drawn, saved as WebP in assets/title/, and put
where the design has it (AT: its top-left, in the design's px, measured by matching each piece against the
designed start screen). The scale is also cut into the parts that move in the opening (its beam turns,
its pans hang from the beam's ends), and the waterfall and the title sign get masks, so its water can run
and a shine can run over the sign (js/main.js). The masks are kept in sprites.js as data: URLs: a browser
refuses a CSS mask read from a file when the game is opened from disk.

The title sign on the sheet says "Zippy's Golden Swap"; the game is "Swappy's Golden Swap" (2026-12-24), so
the sign is taken from SIGN instead, the same sign with the new name (tools/make_sign.py makes it: run it
first after changing the sheet).

It writes assets/title/title.json and the title's entries in assets/sprites.js (IMAGES.t*: src, w, h and
x, y on the design); tools/prepare_assets.py reads title.json when it writes sprites.js afresh.
Run it again after changing the sheet; if a piece moves on the sheet, change SHEET_AT, and if it moves on
the start screen, AT (and the points in js/main.js that its comments list).
"""
import base64
import io
import json
import os
import re
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHEET = os.path.join(ROOT, "start screen.png")
OUT = os.path.join(ROOT, "assets", "title")
SPRITES = os.path.join(ROOT, "assets", "sprites.js")
W, H = 1672, 941  # the start screen as designed

# key in IMAGES, file in assets/title, a point inside the piece on the sheet, its top-left on the design.
# (Drawn in this order, back to front, as js/main.js builds the scene.)
PIECES = [
    ("tPlate", "plate", (2374, 525), (0, 0)),  # the jungle valley, its waterfall and the two stone pillars
    ("tPedestal", "pedestal", (433, 1634), (402, 644)),  # the mossy stone the scale and the play button stand on
    ("tScale", None, (1818, 1240), (534, 302)),  # the golden scale (only cut into its parts, below)
    ("tBar", "bar", (2284, 1346), (573, 536)),  # the gold bar on the left pan
    ("tCrown", "crown", (2284, 1173), (868, 458)),  # the crown on the right pan
    ("tLedge", "ledge", (1140, 1657), (1122, 690)),  # the stone ledge the gorilla leans on
    ("tSprig1", "sprig-1", (2865, 1159), (364, 758)),  # leaves at the pedestal's foot, left
    ("tSprig3", "sprig-3", (2865, 1323), (492, 872)),
    ("tSprig2", "sprig-2", (3102, 1240), (1112, 784)),  # leaves between the pedestal and the ledge
    ("tGrumble", "gorilla", (1110, 906), (1078, 148)),  # the gorilla, his hands on the ledge
    ("tZippy", "swappy", (367, 905), (4, 0)),  # Zippy on his vine
    ("tLogo", "logo", (756, 228), (354, 8)),  # the title sign (its picture: SIGN, below)
    ("tBranchL", "branch-left", (2535, 1610), (0, 0)),  # the branch over the top left corner
    ("tBranchR", "branch-right", (3039, 1578), (1332, 0)),  # leaves over the top right corner
    ("tBushL", "bush-left", (1666, 1671), (0, 720)),  # the leaves and red flowers at the bottom corners
    ("tBushR", "bush-right", (2060, 1677), (1388, 732)),
    ("tPlay", "play", (2604, 1240), (688, 676)),  # the green play button
]
SIGN = os.path.join(ROOT, "art", "ui", "title sign.png")  # the title sign with the game's name now...
SIGN_AT = (340, -9)  # ...and where the top-left of that picture is on the design (the sign as it was, in the same place)
SNAP = 3  # a piece within this many px of the screen's edge is moved onto it (no gap shows there)

# The scale's parts (in the scale's own px): the beam (with the knob and the pin it turns on) is
# everything above BEAM_FOOT; below it the post and the two pans with their chains are apart, each its own
# shape. The post starts a little higher (POST_TOP), under the beam's hub, and is drawn over the beam, so
# no gap opens under the hub as the beam turns.
BEAM_FOOT = 100
POST_TOP = 96
# The waterfall on the jungle (its box, in the design's px): where its water is light, its mask is white.
FALLS_BOX = (1030, 330, 1150, 640)


def components(alpha, solid=8, grow=6):
    """The sheet's separate pieces: a label for each (soft edges joined to their piece)."""
    lab, _ = ndimage.label(ndimage.binary_dilation(alpha > solid, iterations=grow))
    return lab


def cut(arr, lab, at):
    """The piece of the sheet at the point at, or nearest to it (within 80 px): its pixels, trimmed to
    what is drawn."""
    x, y = at
    win = lab[max(0, y - 80):y + 81, max(0, x - 80):x + 81]
    ys, xs = np.nonzero(win)
    if not len(ys):
        sys.exit(f"no piece on the sheet near {at}: check PIECES in tools/make_start.py")
    i = np.argmin((ys + max(0, y - 80) - y) ** 2 + (xs + max(0, x - 80) - x) ** 2)
    k = win[ys[i], xs[i]]
    mine = lab == k
    ys, xs = np.nonzero(mine & (arr[..., 3] > 0))
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    piece = arr[y0:y1, x0:x1].copy()
    piece[..., 3] = np.where(mine[y0:y1, x0:x1], piece[..., 3], 0)
    piece[piece[..., 3] == 0] = 0
    return piece


def save(piece, name, opaque=False):
    im = Image.fromarray(piece if not opaque else piece[..., :3])
    path = os.path.join(OUT, name + ".webp")
    if opaque:
        im.save(path, "WEBP", quality=88, method=6)
    else:
        im.save(path, "WEBP", quality=90, alpha_quality=100, method=6)
    return f"assets/title/{name}.webp"


def trim(piece):
    """(the part of piece that is drawn, its left, its top)"""
    ys, xs = np.nonzero(piece[..., 3] > 0)
    return piece[ys.min():ys.max() + 1, xs.min():xs.max() + 1], int(xs.min()), int(ys.min())


def scale_parts(scale):
    """The scale cut into beam, post and the two pans: {part: (pixels, left, top)} in the scale's px."""
    a = scale[..., 3]
    below = np.zeros_like(a, dtype=bool)
    below[POST_TOP:] = True
    lab, n = ndimage.label((a > 40) & below)
    if n != 3:
        sys.exit(f"the scale should come apart into 3 shapes under its beam, not {n}: check BEAM_FOOT")
    # every faint edge pixel goes with the shape nearest to it
    _, (iy, ix) = ndimage.distance_transform_edt(lab == 0, return_indices=True)
    near = lab[iy, ix]
    order = sorted(range(1, 4), key=lambda k: np.nonzero(lab == k)[1].mean())  # left pan, post, right pan
    rows = np.arange(a.shape[0])[:, None]
    parts = {}
    for name, k, top in (("panL", order[0], BEAM_FOOT), ("post", order[1], POST_TOP), ("panR", order[2], BEAM_FOOT)):
        p = scale.copy()
        p[(near != k) | (rows < top) | (a == 0)] = 0
        parts[name] = trim(p)
    p = scale.copy()
    p[BEAM_FOOT:] = 0
    parts["beam"] = trim(p)
    return parts


def falls_mask(plate):
    """The waterfall's mask: white where its water is light, fading out at the box's edges."""
    x0, y0, x1, y1 = FALLS_BOX
    rgb = plate[y0:y1, x0:x1, :3].astype(float)
    lum = rgb @ np.array([0.3, 0.55, 0.15])
    blue = rgb[..., 2] - rgb[..., 0]
    m = np.clip((lum - 105) / 55, 0, 1) * np.clip(blue / 40, 0, 1)
    m = ndimage.gaussian_filter(m, 1.2)
    h, w = m.shape
    fy = np.clip(np.minimum(np.arange(h) / 18, (h - 1 - np.arange(h)) / 60), 0, 1)[:, None]
    fx = np.clip(np.minimum(np.arange(w) / 6, (w - 1 - np.arange(w)) / 6), 0, 1)[None, :]
    m = (m * fy * fx * 255).astype(np.uint8)
    out = np.zeros((h, w, 4), np.uint8)
    out[..., :3] = 255
    out[..., 3] = m
    return out


def data_url(arr):
    """A small picture as a data: URL (WebP)."""
    buf = io.BytesIO()
    Image.fromarray(arr).save(buf, "WEBP", quality=80, alpha_quality=90, method=6)
    return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()


def shape(piece, k=0.5):
    """A piece's shape (white, its alpha), k x its size: a mask the shine runs under."""
    out = np.zeros_like(piece)
    out[..., :3] = 255
    out[..., 3] = piece[..., 3]
    im = Image.fromarray(out).resize((round(piece.shape[1] * k), round(piece.shape[0] * k)), Image.LANCZOS)
    return np.array(im)


def line(key, e):
    return f"  {key}: {{ " + ", ".join(f"{k}: {json.dumps(v)}" for k, v in e.items()) + " },"


def main():
    if not os.path.exists(SHEET):
        sys.exit('"start screen.png" (the sheet of the start screen\'s pieces) is not in the game\'s folder')
    os.makedirs(OUT, exist_ok=True)
    arr = np.array(Image.open(SHEET).convert("RGBA"))
    lab = components(arr[..., 3])
    entries = {}
    for key, name, sheet_at, (x, y) in PIECES:
        piece = cut(arr, lab, sheet_at)
        if key == "tLogo":
            piece, x, y = trim(np.array(Image.open(SIGN).convert("RGBA")))
            x, y = x + SIGN_AT[0], y + SIGN_AT[1]
        h, w = piece.shape[:2]
        # a piece at the screen's edge goes right onto it
        if abs(x) <= SNAP:
            x = 0
        if abs(y) <= SNAP:
            y = 0
        if abs(x + w - W) <= SNAP:
            x = W - w
        if abs(y + h - H) <= SNAP:
            y = H - h
        if key == "tScale":
            for part, (p, px, py) in scale_parts(piece).items():
                k = "t" + part[0].upper() + part[1:]
                entries[k] = {"src": save(p, "scale-" + part.lower().replace("pan", "pan-")), "w": p.shape[1], "h": p.shape[0], "x": x + px, "y": y + py}
            continue
        if key == "tPlate":
            if (w, h) != (W, H):
                sys.exit(f"the jungle on the sheet is {w} x {h}, not {W} x {H}")
            entries[key] = {"src": save(piece, name, opaque=True), "w": w, "h": h, "x": 0, "y": 0}
            fx0, fy0, fx1, fy1 = FALLS_BOX
            entries["tFalls"] = {"src": data_url(falls_mask(piece)), "w": fx1 - fx0, "h": fy1 - fy0, "x": fx0, "y": fy0}
            continue
        entries[key] = {"src": save(piece, name), "w": w, "h": h, "x": x, "y": y}
        if key == "tLogo":
            m = shape(piece)
            entries["tLogoMask"] = {"src": data_url(m), "w": m.shape[1], "h": m.shape[0]}
    with open(os.path.join(OUT, "title.json"), "w") as f:
        json.dump({"w": W, "h": H, "pieces": entries}, f, indent=1)
    # IMAGES.t* in sprites.js: the old ones out, these in where they were
    text = open(SPRITES, encoding="utf-8").read()
    old = re.compile(r"^  t[A-Z]\w*: \{.*\},\n", re.M)
    first = old.search(text)
    if not first:
        sys.exit("assets/sprites.js has no IMAGES.t* entries to replace")
    at = first.start()
    text = old.sub("", text)
    text = text[:at] + "".join(line(k, e) + "\n" for k, e in entries.items()) + text[at:]
    with open(SPRITES, "w", encoding="utf-8") as f:
        f.write(text)
    for k, e in entries.items():
        src = e["src"] if not e["src"].startswith("data:") else f"(data: URL, {len(e['src']) // 1024} KB)"
        print(f"{k:10s} {src:34s} {e['w']:5d} x {e['h']:<4d}" + (f" at {e['x']}, {e['y']}" if "x" in e else ""))
    print("assets/title/title.json and IMAGES.t* in assets/sprites.js written")


if __name__ == "__main__":
    main()
