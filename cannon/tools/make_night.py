"""Cannon Quest by night: the backdrop in Zippy's Golden Swap's moonlit colours.

Asked 2026-12-23, when Cannon Quest came after Golden Swap: "the theme should be same with this learning
section. Dark section, and all other things should be visible properly". The cannon game's day pictures
(art/day/: the sky, the mountains, the jungle, the two leafy plants, the deck with its railing, the
equation's cloud and its rim light) are recoloured into the palette of Golden Swap's moonlit valley
(../assets/bg/moonlit, the user's own design), sampled from its pieces:
  sky       #0e1e49 at the top -> #557fa5 at the horizon, the moon's glow round it
  hills     #254e7a .. #537da5 (the far hills)
  leaves    #001b26 .. #2b757c (the canopy), the plants a little lighter (the lawn)
  the deck  moonlit wood: the grey-violet of the valley's stone and its tree's bark, a little of the
            wood's own orange kept
  the cloud pale moonlit blue-white, so the equation's dark ink stays clear on it
Each piece keeps its own painted light and shade (it is recoloured by how light each pixel is), so the
light still comes from the top right, where the moon now stands (MOON, the same as src/32_scenery.js).
The props in front (the cannon, the tray and its orbs, x's cage, the question board, the FIRE button, the
start screen's sign and Play button) keep their colours: the night is behind them, as in Golden Swap,
where the balance and the gold stand out against the dark.

Writes assets/img/<name>.webp over the day ones, and assets/img/moon.webp (Golden Swap's own moon,
art/moon.webp). A preview of the whole backdrop goes to the path given as the first argument, if any.
Needs Python 3 with numpy and Pillow. Run from cannon/:  python3 tools/make_night.py [preview.png]
"""
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DAY = os.path.join(ROOT, "art", "day")
OUT = os.path.join(ROOT, "assets", "img")
FW, FH = 1672, 941          # the backdrop's frame (bg units, src/00_head.html)
MOON = (1470, 120, 44)       # its centre and radius in the frame (src/32_scenery.js MOON)


def load(name):
    return np.asarray(Image.open(os.path.join(DAY, name + ".webp")).convert("RGBA")).astype(np.float32) / 255.0


def save(a, name, q=88):
    a = np.clip(a, 0, 1)
    Image.fromarray((a * 255 + 0.5).astype(np.uint8), "RGBA").save(os.path.join(OUT, name + ".webp"), quality=q, method=6)


def lum(rgb):
    return rgb[..., 0] * 0.299 + rgb[..., 1] * 0.587 + rgb[..., 2] * 0.114


def hexc(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


def ramp(t, stops):
    t = np.clip(t, 0, 1)[..., None]
    out = np.zeros(t.shape[:-1] + (3,), np.float32)
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        k = (t - a) / max(1e-6, b - a)
        m = (t >= a) & (t <= b)
        out = np.where(m, hexc(ca) * (1 - k) + hexc(cb) * k, out)
    return out


def recolor(a, stops, keep=0.0, keep_tint=(1, 1, 1)):
    """Each pixel takes the ramp's colour for how light it is (from the piece's own darkest to its lightest),
    with keep of its own colour (tinted by keep_tint) mixed back in."""
    rgb, al = a[..., :3], a[..., 3:]
    L = lum(rgb)
    m = al[..., 0] > 0.5
    lo, hi = np.percentile(L[m], 1), np.percentile(L[m], 99)
    c = ramp((L - lo) / max(1e-6, hi - lo), stops)
    c = c * (1 - keep) + rgb * keep * np.array(keep_tint, np.float32)
    return np.concatenate([c, al], -1)


# ---------------------------------------------------------------- the pieces
# the night sky, drawn here (the day sky was a gradient too, saved at 1/4 size and stretched): Golden Swap's sky
# from its top down to its horizon, fitted to where this backdrop's mountains begin (y ~ 290 of 941), and the
# moon's glow
def sky():
    w, h = FW // 2, (FH + 1) // 2
    y = (np.arange(h)[:, None] + 0.5) / h * np.ones((1, w))
    s = ramp(y, [(0, "#0e1e49"), (0.13, "#102451"), (0.19, "#152b5c"), (0.26, "#1f366e"), (0.32, "#2c4480"),
                 (0.385, "#3b5a94"), (0.45, "#4a72a2"), (0.52, "#557fa5"), (1, "#557fa5")])
    xx, yy = np.meshgrid((np.arange(w) + 0.5) * 2, (np.arange(h) + 0.5) * 2)
    d = np.maximum(np.hypot(xx - MOON[0], yy - MOON[1]) - MOON[2], 0)
    halo = np.exp(-(d / 95) ** 2) * 0.32 + np.exp(-(d / 360) ** 2) * 0.13
    s = s + halo[..., None] * hexc("#c9d8ff")
    a = np.concatenate([np.clip(s, 0, 1), np.ones((h, w, 1), np.float32)], -1)
    save(a, "bg_sky", q=92)
    return a


PIECES = {
    # the far mountains: Golden Swap's far hills
    "bg_mount": dict(stops=[(0, "#1d416c"), (0.3, "#2a547f"), (0.6, "#36628d"), (0.85, "#467198"), (1, "#5a84aa")], keep=0.05),
    # the jungle: the canopy's dark teal, its sunlit tops now moonlit
    "bg_trees": dict(stops=[(0, "#00141d"), (0.2, "#01202c"), (0.45, "#063745"), (0.7, "#0f4c58"), (0.88, "#1f6a70"), (1, "#3c8a88")], keep=0.06),
    # the two leafy plants behind the railing: the lawn's teal, a little lighter, as they are nearer
    "bg_plantL": dict(stops=[(0, "#02222f"), (0.3, "#094250"), (0.6, "#165b63"), (0.85, "#236e71"), (1, "#3f8f88")], keep=0.06),
    "bg_plantR": dict(stops=[(0, "#02222f"), (0.3, "#094250"), (0.6, "#165b63"), (0.85, "#236e71"), (1, "#3f8f88")], keep=0.06),
    # the deck and its railing: moonlit wood, grey-violet like the valley's stone and bark, its plank edges catching
    # the moon, and a little of the wood's own orange kept, so it still reads as wood
    "bg_deck": dict(stops=[(0, "#141626"), (0.25, "#272840"), (0.5, "#403e58"), (0.72, "#5f566c"), (0.88, "#857585"), (1, "#b39f9f")],
                    keep=0.16, keep_tint=(0.95, 0.8, 0.75)),
    # the equation's cloud: pale moonlit blue-white, its underside in the night's blue (the equation's dark ink and
    # violet x keep more than 7:1 on its body)
    "cloud": dict(stops=[(0, "#4b5d90"), (0.35, "#7d90c0"), (0.7, "#c3d0ef"), (0.9, "#e4ebfc"), (1, "#f5f8ff")], keep=0.08),
}


def rim():
    # the cloud's rim light, now the moon's: cool white instead of the sun's warm gold, a little softer
    a = load("cloud_rim")
    a[..., :3] = hexc("#e6eeff")
    a[..., 3] *= 0.85
    save(a, "cloud_rim")


def main():
    os.makedirs(OUT, exist_ok=True)
    out = {"bg_sky": sky()}
    for name, o in PIECES.items():
        a = recolor(load(name), o["stops"], o.get("keep", 0), o.get("keep_tint", (1, 1, 1)))
        save(a, name)
        out[name] = a
    rim()
    Image.open(os.path.join(ROOT, "art", "moon.webp")).save(os.path.join(OUT, "moon.webp"), quality=92, method=6)
    if len(sys.argv) > 1:
        preview(out, sys.argv[1])


# the backdrop as the game lays it out (src/00_head.html: #bgSky, #bgMount, #bgTrees, #bgPlantL/R, #bgDeck), with
# the moon and the cloud, to check the whole
def preview(out, path):
    can = Image.new("RGBA", (FW, FH))
    boxes = [("bg_sky", 0, 0, FW, FH), ("bg_mount", 0, 261.5, FW, 229.5), ("bg_trees", 0, 263.5, FW, 455.5),
             ("bg_plantL", 82, 557, 114.5, 107), ("bg_plantR", 1496.5, 554.5, 93, 108.5), ("bg_deck", 0, 464, FW, 477)]
    for name, x, y, w, h in boxes:
        im = Image.fromarray((np.clip(out[name], 0, 1) * 255).astype(np.uint8), "RGBA").resize((round(w), round(h)), Image.LANCZOS)
        can.alpha_composite(im, (round(x), round(y)))
    moon = Image.open(os.path.join(OUT, "moon.webp")).convert("RGBA").resize((MOON[2] * 2, MOON[2] * 2), Image.LANCZOS)
    can.alpha_composite(moon, (MOON[0] - MOON[2], MOON[1] - MOON[2]))
    cl = Image.fromarray((np.clip(out["cloud"], 0, 1) * 255).astype(np.uint8), "RGBA").resize((760, 281), Image.LANCZOS)
    can.alpha_composite(cl, (448, 100))
    can.convert("RGB").save(path)


if __name__ == "__main__":
    main()
