import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
SRC = sys.argv[1]; FONT = sys.argv[2]; OUT = sys.argv[3]; TEXT = sys.argv[4] if len(sys.argv) > 4 else "Golden Swap"
im = Image.open(SRC).convert("RGBA")
a = np.asarray(im).astype(np.float32)
H, W = a.shape[:2]
rgb, al = a[..., :3], a[..., 3]
L = rgb @ np.array([0.299, 0.587, 0.114])
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
green = (g > r + 8) & (g > b) & (al > 40)
cream = (L > 195) & ((r - b) < 75) & (al > 40)
gold = (r > 175) & (g > 120) & (b < 110) & (r - b > 90) & ~cream & (al > 40)
dark = (L < 75) & (al > 40) & ~green
wood = (al > 200) & ~green & ~cream & ~gold & ~dark & (L >= 75)
def dilate(m, k):
    img = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(k))
    return np.asarray(img) > 127
# "Zippy's": its gold glyphs and the dark outline round them (within ~20 px)
zippy = dilate(gold & (np.arange(H)[:, None] < 175), 33)
# the zone of the old second line
Y0, Y1, X0, X1 = 138, 296, 50, 722
zone = np.zeros((H, W), bool); zone[Y0:Y1, X0:X1] = True
# --- the new text, sized and placed where the old line was
font = ImageFont.truetype(FONT, 200)
font.set_variation_by_axes([800])
S = 3  # supersampling
def text_mask(size, stroke):
    f = ImageFont.truetype(FONT, size * S); f.set_variation_by_axes([800])
    bb = f.getbbox(TEXT, stroke_width=stroke * S)
    w, h = bb[2] - bb[0], bb[3] - bb[1]
    m = Image.new("L", (w + 8 * S, h + 8 * S), 0)
    ImageDraw.Draw(m).text((-bb[0] + 4 * S, -bb[1] + 4 * S), TEXT, font=f, fill=255, stroke_width=stroke * S, stroke_fill=255)
    return m, f, bb
# old line's ink box: cream pixels in the zone
ys, xs = np.where(cream & zone & ~zippy)
ox0, ox1, oy0, oy1 = xs.min(), xs.max(), ys.min(), ys.max()
print("old text box", ox0, ox1, oy0, oy1)
target_w = (ox1 - ox0) * 0.98
# find the size whose fill (no stroke) is target_w wide
size = 120
for _ in range(30):
    f = ImageFont.truetype(FONT, size); f.set_variation_by_axes([800])
    bb = f.getbbox(TEXT)
    w = bb[2] - bb[0]
    size = size * target_w / w
size = int(size)
f = ImageFont.truetype(FONT, size * S); f.set_variation_by_axes([800])
bb = f.getbbox(TEXT)
cx, cy = (ox0 + ox1) / 2, (oy0 + oy1) / 2 + 2
def render(stroke, dy=0):
    m = Image.new("L", (W * S, H * S), 0)
    d = ImageDraw.Draw(m)
    x = cx * S - (bb[0] + bb[2]) / 2
    y = (cy + dy) * S - (bb[1] + bb[3]) / 2
    d.text((x, y), TEXT, font=f, fill=255, stroke_width=int(stroke * S), stroke_fill=255)
    return np.asarray(m.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
fill = render(0)
shade = render(0, dy=5)          # the letters' lower edge, a darker cream (the original's 3D look)
outline = render(15)             # the dark outline
backing = render(17)             # a little wider: where the old ink may stay hidden
# --- restore the wood where the old line was and the new one isn't
rowcol = np.zeros((H, 3), np.float32)
for y in range(H):
    m = wood[y] & zone[y]
    if m.sum() < 6: m = wood[y]
    rowcol[y] = np.median(rgb[y][m], axis=0) if m.sum() else (140, 80, 40)
# smooth the row colours a little, and add grain along x
from scipy.ndimage import gaussian_filter1d, gaussian_filter
rowcol = gaussian_filter1d(rowcol, 1.2, axis=0)
rng = np.random.default_rng(3)
grain = gaussian_filter(rng.normal(0, 1, (H, W)), (0.8, 9)) * 22
woodfill = rowcol[:, None, :] + grain[..., None] * np.array([1.0, 0.8, 0.55])
restore = zone & ((cream & ~gold) | ((dark | gold) & ~zippy)) & ~green
restore = (dilate(restore, 3) & zone & ~green & ~(zippy & ~cream)) & (outline < 0.5)
out = a.copy()
out[..., :3] = np.where(restore[..., None], woodfill, out[..., :3])
out[..., 3] = np.where(restore, 255, out[..., 3])
# soften the seam between restored wood and what stays
blur = np.asarray(Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)
edge = dilate(restore, 5) & ~dilate(~restore, 1)
seam = dilate(restore, 3) & ~restore | (restore & dilate(~restore & zone, 3))
out = np.where(seam[..., None], blur, out)
# --- draw the new line: outline, then the cream letters with their darker lower edge and a top shine
OUTLINE = np.array([72, 33, 12], np.float32)
def comp(base, color, alpha):
    alpha = alpha[..., None]
    base[..., :3] = base[..., :3] * (1 - alpha) + color * alpha
    base[..., 3] = np.maximum(base[..., 3], alpha[..., 0] * 255)
comp(out, OUTLINE, outline)
yy = (np.arange(H)[:, None] - (cy - size / 2)) / max(1, size)
cream_top = np.array([255, 251, 240], np.float32); cream_bot = np.array([244, 228, 196], np.float32)
grad = cream_top[None, None, :] * (1 - np.clip(yy, 0, 1)[..., None]) + cream_bot[None, None, :] * np.clip(yy, 0, 1)[..., None]
lower = np.clip(shade - fill, 0, 1)
comp(out, np.array([206, 170, 120], np.float32), np.clip(shade, 0, 1) * (outline > 0.2))
a3 = out.copy()
alpha = fill[..., None]
out[..., :3] = out[..., :3] * (1 - alpha) + grad * alpha
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGBA").save(OUT)
print("size", size, "center", cx, cy)
