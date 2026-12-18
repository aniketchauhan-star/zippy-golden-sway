#!/usr/bin/env python3
"""Makes the word problems' pictures (W1-W3) from real photographs of real things (needs numpy, scipy, Pillow;
curl to fetch).

Asked 2026-12-18 (on the notebooks of W2): "In this type of things, you can use a natural things, not AI generated
things, please fix that." Until then the pictures were flat drawings in code (SVG in js/golden.js). Now each one is a
photograph of the real object, cut out of its background here and nothing else changed (no drawing, no AI):
- W1, "A box holds some pencils. Add 6 and there are 18.": a wooden school pencil box with its sliding lid shut, so
  what is inside can't be seen (the ? goes on its lid), and six real pencils (five used ones, the sixth is one of
  them turned round);
- W2, "Three identical notebooks cost ₹45 in total.": a school exercise book with a blank name label;
- W3, "4 bonus points plus 3 points per task.": a hand-sewn fabric star for the bonus and a pad of sticky notes
  per task (a single note, photographed flat, looked like a drawn yellow square).

Every source is on Wikimedia Commons (SOURCES below: its page, author and licence). `python3 tools/make_word_pics.py
fetch` downloads any missing one to art/word/<name>.jpg (git-ignored) at one of Commons' standard thumbnail sizes,
slowly (Commons rate-limits). Each picture is written to assets/word/<name>.webp at twice the size it is shown, so it
is sharp on a high-density screen. The CC BY-SA cut-outs are under CC BY-SA too (README, Credits).

Run from the project folder:   python3 tools/make_word_pics.py          (fetch what is missing, then cut every picture)
                                python3 tools/make_word_pics.py fetch
                                python3 tools/make_word_pics.py <name>   (one: notebook, pencils, pbox, sticky, star)
"""
import json
import subprocess
import sys
import time
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "art" / "word"
OUT = ROOT / "assets" / "word"
UA = "EduGameAssetFetch/1.0 (offline educational game)"

# name: (Commons file, thumbnail width fetched, author, licence)
SOURCES = {
    "notebook": ("Produkt Schreibbuch80.jpg", 1920, "Sentulnase", "CC BY-SA 4.0"),
    "pencils": ("Assorted pencils 2006-02-11.jpg", 1280, "Henrik Abelsson", "Public domain"),
    "pbox": ("Astuccio di legno.jpg", 1280, "Carnby", "CC BY-SA 3.0"),
    "sticky": ("24 365 - Post-it notes (4303594235).jpg", 1920, "Paul Williams", "CC BY 2.0"),
    "star": ("2014 12 14 006 Weihnachtswaldbasar Dudenhofen.jpg", 1920, "Friedrich Haag", "CC BY-SA 4.0"),
}


def page(name):
    return "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(SOURCES[name][0].replace(" ", "_"))


def fetch():
    SRC.mkdir(parents=True, exist_ok=True)
    for name, (file, width, _, _) in SOURCES.items():
        dest = SRC / f"{name}.jpg"
        if dest.exists() and dest.stat().st_size > 10000:
            continue
        q = {"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url", "iiurlwidth": str(width), "titles": "File:" + file}
        info = subprocess.run(["curl", "-sL", "--max-time", "60", "-A", UA, "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(q)],
                              check=True, capture_output=True).stdout
        ii = list(json.loads(info)["query"]["pages"].values())[0]["imageinfo"][0]
        time.sleep(4)
        subprocess.run(["curl", "-sL", "--max-time", "300", "--retry", "3", "--retry-delay", "20", "-A", UA, "-o", str(dest), ii.get("thumburl") or ii["url"]], check=True)
        if dest.read_bytes()[:3] != b"\xff\xd8\xff":
            dest.unlink()
            sys.exit(f"{name}: Commons sent no picture (rate limit?): try again in a few minutes")
        print(f"fetched {name} <- {page(name)}")
        time.sleep(6)


# ---------------------------------------------------------------------------------------------------------- cutting
def load(name):
    import numpy as np
    from PIL import Image

    return np.asarray(Image.open(SRC / f"{name}.jpg").convert("RGB")).astype(np.float32)


def keep_largest(mask, n=1):
    """The n largest connected parts of a mask (as a list of masks, largest first), each with its holes filled."""
    import numpy as np
    from scipy import ndimage as nd

    lab, cnt = nd.label(mask)
    if not cnt:
        raise SystemExit("nothing found to cut out")
    sizes = nd.sum(mask, lab, range(1, cnt + 1))
    order = np.argsort(sizes)[::-1][:n]
    return [nd.binary_fill_holes(lab == i + 1) for i in order]


def smooth(mask, close=3, open_=2):
    from scipy import ndimage as nd

    if close:
        mask = nd.binary_closing(mask, structure=disk(close))
    if open_:
        mask = nd.binary_opening(mask, structure=disk(open_))
    return nd.binary_fill_holes(mask)


def disk(r):
    import numpy as np

    y, x = np.mgrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r


def alpha_of(mask, soft=1.2, shrink=1.0):
    """A soft edge: the mask pulled in by `shrink` px (so no background fringe is left) and blurred by `soft` px."""
    import numpy as np
    from scipy import ndimage as nd

    inside = nd.distance_transform_edt(mask) - nd.distance_transform_edt(~mask)
    return np.clip((inside - shrink) / (2 * soft) + 0.5, 0, 1)


def save(rgb, alpha, name, width, pad=6):
    """Crops to the picture, scales it to `width` px wide (twice its shown width) and writes assets/word/<name>.webp."""
    import numpy as np
    from PIL import Image

    ys, xs = np.nonzero(alpha > 0.02)
    y0, y1, x0, x1 = max(ys.min() - pad, 0), ys.max() + pad + 1, max(xs.min() - pad, 0), xs.max() + pad + 1
    rgba = np.dstack([rgb[y0:y1, x0:x1], alpha[y0:y1, x0:x1] * 255]).clip(0, 255).astype(np.uint8)
    im = Image.fromarray(rgba)
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    OUT.mkdir(parents=True, exist_ok=True)
    im.save(OUT / f"{name}.webp", "WEBP", quality=86, method=6, alpha_quality=90)
    kb = (OUT / f"{name}.webp").stat().st_size / 1024
    print(f"{name}: assets/word/{name}.webp {im.width}x{im.height} ({kb:.0f} KB)")
    return im.size


def chroma(a):
    return a.max(2) - a.min(2)


def notebook():
    """The exercise book, on black: everything brighter than the black. Its maker's small mark on the name label
    is taken off (the label's own paper colour put over it), so the label is blank."""
    import numpy as np
    from scipy import ndimage as nd

    a = load("notebook")
    book = smooth(keep_largest(a.mean(2) > 55)[0], close=4, open_=3)
    # the label: the large pale, near-grey patch on the cover; the mark: the bluish pixels inside it
    pale = (a.mean(2) > 175) & (chroma(a) < 28) & book
    label = keep_largest(nd.binary_opening(pale, structure=disk(6)))[0]
    ys, xs = np.nonzero(label)
    box = (slice(ys.min() + 4, ys.max() - 3), slice(xs.min() + 4, xs.max() - 3))
    patch = a[box]
    mark = (patch[..., 2] - patch[..., 0] > 18) | (patch.mean(2) < 150)
    mark = nd.binary_dilation(mark, structure=disk(4))
    paper = np.median(patch[~mark], axis=0)
    soft = nd.gaussian_filter(mark.astype(np.float32), 2)[..., None]
    grain = nd.gaussian_filter(np.random.default_rng(7).normal(0, 2.2, patch.shape[:2]), 0.8)[..., None]
    a[box] = patch * (1 - soft) + (paper + grain) * soft
    return save(a, alpha_of(book), "notebook", 300)


def pencils():
    """The five pencils, on white: each one is a part of the picture that isn't white. Written one file each
    (pencil-1 … pencil-5, left to right in the photo) at one scale, so their real sizes stay as they are."""
    import numpy as np

    a = load("pencils")
    ink = (chroma(a) > 38) | (a.mean(2) < 150)
    parts = keep_largest(ink, 5)
    parts.sort(key=lambda m: np.nonzero(m)[1].mean())
    tallest = max(np.ptp(np.nonzero(m)[0]) for m in parts)
    scale = 500 / tallest  # the longest pencil 500 px tall (shown 250)
    sizes = []
    for i, m in enumerate(parts, 1):
        m = smooth(m, close=3, open_=1)
        width = round((np.ptp(np.nonzero(m)[1]) + 13) * scale)
        sizes.append(save(a, alpha_of(m, soft=1.0, shrink=1.3), f"pencil-{i}", width))
    return sizes


def pbox():
    """The wooden pencil box, on white: everything that isn't the white paper."""
    a = load("pbox")
    m = smooth(keep_largest((a.mean(2) < 190) | (chroma(a) > 34))[0], close=4, open_=2)
    return save(a, alpha_of(m), "pbox", 640)


def sticky():
    """The pad of sticky notes, on a dark cloth: everything pale enough to be its paper."""
    a = load("sticky")
    m = smooth(keep_largest(a.mean(2) > 105)[0], close=3, open_=3)
    return save(a, alpha_of(m, soft=1.0, shrink=1.0), "sticky", 240)


def star():
    """The fabric star hanging at a Christmas market: its golden orange (hue, saturation, brightness), the white
    dots of its cloth filled in; the bead and ribbon it hangs from are a different colour, so they stay behind."""
    import numpy as np
    from scipy import ndimage as nd

    a = load("star")
    r, g, b = a[..., 0] / 255, a[..., 1] / 255, a[..., 2] / 255
    mx, mn = a.max(2) / 255, a.min(2) / 255
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    hue = np.degrees(np.arctan2(np.sqrt(3) * (g - b), 2 * r - g - b)) % 360
    gold = (hue > 22) & (hue < 52) & (sat > 0.5) & (mx > 0.42)
    m = keep_largest(gold)[0]
    m = nd.binary_closing(m, structure=disk(9))  # the white dots at its edges
    m = smooth(m, close=0, open_=5)
    m = keep_largest(m)[0]
    return save(a, alpha_of(m, soft=1.4, shrink=1.5), "star", 340)


CUT = {"notebook": notebook, "pencils": pencils, "pbox": pbox, "sticky": sticky, "star": star}

if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else None
    fetch()
    if what == "fetch":
        sys.exit(0)
    for name, fn in CUT.items():
        if what in (None, name):
            fn()
