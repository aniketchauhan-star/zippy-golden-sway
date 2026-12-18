"""Moonlit version of the jungle-lake layers: Zippy's Golden Swap happens at night, while Grumble sleeps."""
import sys, os
import numpy as np
from PIL import Image
SRC, DST = sys.argv[1], sys.argv[2]
os.makedirs(DST, exist_ok=True)
rng = np.random.default_rng(7)
def load(n):
    return np.asarray(Image.open(os.path.join(SRC, n)).convert("RGBA")).astype(np.float32) / 255.0
def save(a, n, q=88):
    a = np.clip(a, 0, 1)
    Image.fromarray((a * 255 + 0.5).astype(np.uint8), "RGBA").save(os.path.join(DST, n), quality=q, method=6)
def lum(rgb):
    return rgb[..., 0] * 0.299 + rgb[..., 1] * 0.587 + rgb[..., 2] * 0.114
def hexc(h):
    h = h.lstrip("#"); return np.array([int(h[i:i+2], 16) / 255 for i in (0, 2, 4)], np.float32)
def ramp(t, stops):
    t = np.clip(t, 0, 1)[..., None]
    out = np.zeros(t.shape[:-1] + (3,), np.float32)
    ps = [p for p, _ in stops]; cs = [hexc(c) for _, c in stops]
    for i in range(len(stops) - 1):
        a, b = ps[i], ps[i + 1]
        m = (t >= a) & (t <= b)
        k = (t - a) / max(1e-6, b - a)
        out = np.where(m, cs[i] * (1 - k) + cs[i + 1] * k, out)
    return out
def recolor(a, stops, keep=0.15, lo=None, hi=None):
    rgb, al = a[..., :3], a[..., 3:]
    L = lum(rgb)
    m = al[..., 0] > 0.5
    lo = np.percentile(L[m], 2) if lo is None else lo
    hi = np.percentile(L[m], 98) if hi is None else hi
    c = ramp((L - lo) / max(1e-6, hi - lo), stops)
    return np.concatenate([c * (1 - keep) + rgb * keep * np.array([0.6, 0.7, 1.0], np.float32), al], -1)
def tint(a, mul, add=(0, 0, 0), sat=1.0, gamma=1.0):
    rgb, al = a[..., :3], a[..., 3:]
    L = lum(rgb)[..., None]
    rgb = L + (rgb - L) * sat
    rgb = np.clip(rgb, 0, 1) ** gamma
    rgb = rgb * np.array(mul, np.float32) + np.array(add, np.float32)
    return np.concatenate([rgb, al], -1)

W, H = 1920, 1080
MOON = (1268, 205, 54)  # stage x, y, radius
# --- sky: deep blue night, lighter at the horizon, stars, a full moon with a soft halo
y = np.linspace(0, 1, H)[:, None] * np.ones((1, W))
sky = ramp(y / 0.6, [(0, "#0a1238"), (0.45, "#18286a"), (0.8, "#2f4590"), (1.0, "#4d63ad")])
xx, yy = np.meshgrid(np.arange(W), np.arange(H))
d = np.hypot(xx - MOON[0], yy - MOON[1])
halo = np.exp(-(np.maximum(d - MOON[2], 0) / 90) ** 2) * 0.35 + np.exp(-(np.maximum(d - MOON[2], 0) / 380) ** 2) * 0.16
sky = sky + halo[..., None] * hexc("#c9d8ff")
# stars: more of them high up, a few bigger ones with a soft glow
n = 520
sx = rng.uniform(0, W, n); sy = (rng.uniform(0, 1, n) ** 1.7) * 560
sb = rng.uniform(0.35, 1.0, n); sr = np.where(rng.uniform(0, 1, n) < 0.12, rng.uniform(1.6, 2.4, n), rng.uniform(0.7, 1.3, n))
star = np.zeros((H, W), np.float32)
for x0, y0, b, r in zip(sx, sy, sb, sr):
    if np.hypot(x0 - MOON[0], y0 - MOON[1]) < MOON[2] + 40: continue
    x1, x2 = int(max(0, x0 - 6)), int(min(W, x0 + 7)); y1, y2 = int(max(0, y0 - 6)), int(min(H, y0 + 7))
    gx, gy = np.meshgrid(np.arange(x1, x2), np.arange(y1, y2))
    dd = np.hypot(gx - x0, gy - y0)
    s = np.clip(r + 0.5 - dd, 0, 1) * b + (np.exp(-(dd / (r * 2.2)) ** 2) * 0.35 * b if r > 1.5 else 0)
    star[y1:y2, x1:x2] = np.maximum(star[y1:y2, x1:x2], s)
fade = np.clip(1.15 - y / 0.55, 0, 1)
sky = sky + (star * fade)[..., None] * hexc("#fff7e0")
# the moon: a pale disc with soft grey maria, lit edge
md = d / MOON[2]
disc = np.clip((MOON[2] - d) / 1.6, 0, 1)
mx = (xx - MOON[0]) / MOON[2]; my = (yy - MOON[1]) / MOON[2]
maria = (np.exp(-(((mx + 0.28) ** 2 + (my + 0.18) ** 2) / 0.06)) * 0.06 + np.exp(-(((mx - 0.22) ** 2 + (my - 0.25) ** 2) / 0.05)) * 0.05
         + np.exp(-(((mx - 0.05) ** 2 + (my + 0.42) ** 2) / 0.03)) * 0.04)
moon = hexc("#fff8e6")[None, None, :] * (1 - maria[..., None]) - np.clip(md - 0.75, 0, 1)[..., None] * 0.15
sky = sky * (1 - disc[..., None]) + moon * disc[..., None]
sky = np.clip(sky, 0, 1)
Image.fromarray((sky * 255 + .5).astype(np.uint8)).save(os.path.join(DST, "01-sky.webp"), quality=90, method=6)

c = load("02-clouds.webp"); c = tint(c, (0.6, 0.66, 0.9), (0.0, 0.01, 0.04), sat=0.6); c[..., 3] *= 0.9; save(c, "02-clouds.webp")
m = load("03-mountains-far.webp"); save(recolor(m, [(0, "#22336f"), (1, "#3d5496")], keep=0.05), "03-mountains-far.webp")
m = load("04-mountains.webp"); save(recolor(m, [(0, "#182660"), (0.6, "#26397a"), (1, "#41579a")], keep=0.05), "04-mountains.webp")
f = load("05-forest.webp"); save(recolor(f, [(0, "#0b2433"), (0.45, "#163a4a"), (0.8, "#2c5d66"), (1, "#5f8f93")], keep=0.08), "05-forest.webp")
lk = load("06-lake.webp"); h, w = lk.shape[:2]
yy2 = np.linspace(0, 1, h)[:, None] * np.ones((1, w))
base = ramp(yy2 / 0.55, [(0, "#5a74bd"), (0.5, "#34509a"), (1, "#22397a")])
L = lum(lk[..., :3])[..., None]
rgb = base + (L - L.mean()) * 0.45
x0 = MOON[0] - 465
path = np.exp(-((np.arange(w)[None, :] - x0) / (40 + 220 * yy2)) ** 2) * (1 - yy2 * 0.5)
ripple = 0.5 + 0.5 * np.sin(yy2 * 140 + np.sin(np.arange(w)[None, :] / 23.0) * 2.0)
rgb = rgb + (path * (0.55 + 0.45 * ripple))[..., None] * hexc("#e8eeff") * 0.55
save(np.concatenate([rgb, lk[..., 3:]], -1), "06-lake.webp")
fl = load("07-floor.webp"); save(tint(fl, (0.46, 0.53, 0.8), (0.02, 0.03, 0.08), sat=0.5, gamma=1.08), "07-floor.webp")
lw = load("08-lawn.webp"); save(tint(lw, (0.3, 0.5, 0.6), (0.0, 0.02, 0.06), sat=0.8, gamma=1.15), "08-lawn.webp")
br = load("09-branch.webp"); save(tint(br, (0.36, 0.52, 0.66), (0.01, 0.03, 0.07), sat=0.8, gamma=1.1), "09-branch.webp")
tr = load("10-tree.webp"); save(tint(tr, (0.42, 0.52, 0.7), (0.01, 0.03, 0.07), sat=0.8, gamma=1.1), "10-tree.webp")
print("night graded")
