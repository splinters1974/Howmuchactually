"""Builds the 1200x630 preview images that show when a page is shared (WhatsApp, Facebook, X, LinkedIn).
Run after `node build.mjs` whenever page headlines change:  python3 tools/og-images.py
Reads tools/og-manifest.json (written by the build) and writes assets/og/<slug>.png. Skips images that are already up to date."""
import json, hashlib, os, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'og')
FONT = os.path.join(ROOT, 'tools', 'fonts', 'manrope-var.ttf')
NAVY, INK, MUTED, CREAM, ORANGE, KICK = (11, 27, 63), (20, 33, 61), (82, 92, 114), (251, 242, 228), (245, 124, 0), (180, 83, 9)
W, H, PAD = 1200, 630, 72

def font(size, weight):
    f = ImageFont.truetype(FONT, size)
    try: f.set_variation_by_axes([weight])
    except Exception: pass
    return f

def wrap(draw, text, f, width):
    words, lines, line = text.split(), [], ''
    for w in words:
        t = (line + ' ' + w).strip()
        if draw.textlength(t, font=f) <= width: line = t
        else: lines.append(line); line = w
    lines.append(line)
    return lines

def render(item, logo):
    im = Image.new('RGB', (W, H), CREAM)
    d = ImageDraw.Draw(im)
    d.rectangle([0, H - 14, W, H], fill=NAVY)
    d.rectangle([0, H - 14, 260, H], fill=ORANGE)
    im.paste(logo, (PAD - 8, 40), logo)
    y = 40 + logo.height + 26
    if item['kicker']:
        k = font(26, 800)
        d.text((PAD, y), item['kicker'].upper(), font=k, fill=KICK)
        y += 46
    box_w, box_h = W - 2 * PAD, H - y - 110
    for size in (76, 70, 64, 58, 52, 46):
        f = font(size, 800)
        lines = wrap(d, item['headline'], f, box_w)
        lh = int(size * 1.14)
        if len(lines) * lh <= box_h and len(lines) <= 3: break
    for i, l in enumerate(lines): d.text((PAD, y + i * lh), l, font=f, fill=NAVY)
    s = font(26, 600)
    d.text((PAD, H - 78), 'Free UK calculators  ·  howmuchactually.com', font=s, fill=MUTED)
    return im

def main():
    items = json.load(open(os.path.join(ROOT, 'tools', 'og-manifest.json')))
    os.makedirs(OUT, exist_ok=True)
    stamp_file = os.path.join(OUT, '.stamps.json')
    stamps = json.load(open(stamp_file)) if os.path.exists(stamp_file) else {}
    logo = Image.open(os.path.join(ROOT, 'assets', 'img', 'logo-full.webp')).convert('RGBA')
    logo = logo.resize((250, int(250 * logo.height / logo.width)), Image.LANCZOS)
    force = '--all' in sys.argv
    made = 0
    for it in items:
        key = hashlib.sha1((it['headline'] + '|' + it['kicker'] + '|v1').encode()).hexdigest()[:12]
        path = os.path.join(OUT, it['slug'] + '.png')
        if not force and stamps.get(it['slug']) == key and os.path.exists(path): continue
        render(it, logo).quantize(colors=128, method=Image.Quantize.FASTOCTREE).save(path, optimize=True)
        stamps[it['slug']] = key; made += 1
    json.dump(stamps, open(stamp_file, 'w'), indent=1)
    print(f'{made} image(s) written, {len(items) - made} already up to date')

main()
