#!/usr/bin/env python3
"""Makes the word problems' pictures (W1-W3) from the user's own pictures in art/props/ (needs Pillow, numpy, scipy).

2026-12-22: the user made these in ChatGPT, in the cartoon style of a pencil box they drew ("this type of things I
want to create by ChatGPT"), from the prompts in docs/prompts/Word-Problem-Picture-Prompts.md. Until then they were
photographs from Wikimedia Commons, cut out here (asked 2026-12-18: "natural things, not AI generated"), and before
that flat drawings in code. Every label in them is empty: the game writes on them (js/golden.js, wordPic).

- W1, "A box holds some pencils. Add 6 and there are 18.": art/props/pencil box.png (the game writes ?, x, 12 and
  18 on its label) and art/props/pencils.png, six pencils standing in a row, cut apart here into pencil-1 ... pencil-6
  (left to right: red, orange, yellow, green, blue, purple);
- W2, "Three identical notebooks cost ₹45 in total.": art/props/notebook.png;
- W3, "4 bonus points plus 3 points per task.": art/props/star.png (the game writes +4 on it) and
  art/props/sticky notes.png (+3 on its top note).

Each picture is trimmed to what is drawn (anything else the picture holds, such as a faint speck, is cleared) and
written to assets/word/<name>.webp at twice the size it is shown (SHOWN, in px of the 1920 x 1080 stage; js/golden.js,
PICS and PENCILS, holds the same sizes), so it is sharp on a high-density screen.

Run from the project folder:   python3 tools/make_word_pics.py            (every picture)
                                python3 tools/make_word_pics.py <name>     (one: pbox, pencils, notebook, star, sticky)
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "art" / "props"
OUT = ROOT / "assets" / "word"

# name: (the user's picture in art/props/, its width as shown in the game)
SHOWN = {
    "pbox": ("pencil box.png", 480),
    "notebook": ("notebook.png", 185),
    "star": ("star.png", 204),
    "sticky": ("sticky notes.png", 150),
}
PENCIL_H = 240  # each pencil's height as shown (js/golden.js, PENCIL_H)


def load(file):
    import numpy as np
    from PIL import Image

    return np.asarray(Image.open(SRC / file).convert("RGBA")).astype(np.float32)


def parts(a, min_px=2000):
    """The drawn parts of a picture: (mask, box) for each connected part of its alpha bigger than min_px, left to
    right. A part's mask also takes its soft edge (alpha down to 1)."""
    import numpy as np
    from scipy import ndimage as nd

    solid = a[..., 3] > 40
    lab, n = nd.label(solid)
    found = []
    for i, sl in enumerate(nd.find_objects(lab), 1):
        if sl is None or (lab[sl] == i).sum() < min_px:
            continue
        m = nd.binary_dilation(lab == i, iterations=3) & (a[..., 3] > 0)
        found.append((m, sl))
    if not found:
        raise SystemExit("nothing drawn found")
    return sorted(found, key=lambda p: p[1][1].start)


def save(a, mask, name, width=None, height=None, pad=4):
    """The part of `a` under `mask`, trimmed (pad px round it), scaled to `width` (or `height`) px and written to
    assets/word/<name>.webp. Scaled with its colour premultiplied by its alpha, so no dark fringe."""
    import numpy as np
    from PIL import Image

    rgba = a.copy()
    rgba[~mask] = 0
    ys, xs = np.nonzero(rgba[..., 3] > 0)
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, a.shape[0])
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, a.shape[1])
    im = Image.fromarray(rgba[y0:y1, x0:x1].clip(0, 255).astype(np.uint8), "RGBA").convert("RGBa")
    w, h = (width, round(im.height * width / im.width)) if width else (round(im.width * height / im.height), height)
    im = im.resize((w, h), Image.LANCZOS).convert("RGBA")
    OUT.mkdir(parents=True, exist_ok=True)
    im.save(OUT / f"{name}.webp", "WEBP", quality=90, method=6, alpha_quality=100)
    kb = (OUT / f"{name}.webp").stat().st_size / 1024
    print(f"{name}: assets/word/{name}.webp {w}x{h}, shown {w / 2:g} x {h / 2:g} ({kb:.0f} KB)")
    return w, h


def one(name):
    file, shown = SHOWN[name]
    a = load(file)
    found = parts(a)
    mask = found[0][0]
    for m, _ in found[1:]:  # all its parts (only specks are left out)
        mask |= m
    return save(a, mask, name, width=shown * 2)


def pencils():
    a = load("pencils.png")
    found = parts(a)
    if len(found) != 6:
        raise SystemExit(f"pencils.png: {len(found)} pencils found, 6 expected")
    return [save(a, m, f"pencil-{i}", height=PENCIL_H * 2) for i, (m, _) in enumerate(found, 1)]


CUT = {"pbox": lambda: one("pbox"), "pencils": pencils, "notebook": lambda: one("notebook"), "star": lambda: one("star"),
       "sticky": lambda: one("sticky")}

if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else None
    if what and what not in CUT:
        sys.exit(f"unknown picture {what!r}: one of {', '.join(CUT)}")
    for name, fn in CUT.items():
        if what in (None, name):
            fn()
