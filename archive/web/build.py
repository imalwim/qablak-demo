#!/usr/bin/env python3
"""Build web/dist/qablak.html: one self-contained page with the hub and all four apps.

Usage: python3 archive/web/build.py [ARTIFACT_URL]   -> archive/web/dist/qablak.html (the claude.ai artifact)
       python3 archive/web/build.py --site           -> site/fiber/index.html (the old fiber demo; QR codes use its own address)
"""
import pathlib
import sys

here = pathlib.Path(__file__).resolve().parent
src = here / 'src'
site = '--site' in sys.argv
url = '' if site else (sys.argv[1] if len(sys.argv) > 1 else '')

css = (src / 'style.css').read_text(encoding='utf-8')
# Fonts ride inside the page (Arabic + Latin subsets) so the stage never depends on a font CDN
import base64 as _b64
fonts = (src / 'fonts.css').read_text(encoding='utf-8')
for f in sorted((here / 'fonts').glob('*.woff2')):
    fonts = fonts.replace(f'__FONT_{f.name}__', "'data:font/woff2;base64," + _b64.b64encode(f.read_bytes()).decode() + "'")
css = fonts + css + (src / 'moment.css').read_text(encoding='utf-8')
qr = (here.parent / 'public' / 'vendor' / 'qrcode.js').read_text(encoding='utf-8')
app = '\n'.join((src / name).read_text(encoding='utf-8') for name in ('i18n.js', 'planner.js', 'engine.js', 'sync.js', 'moments.js', 'app.js'))
app = app.replace("if (typeof module !== 'undefined') module.exports = Engine;", '').replace("if (typeof module !== 'undefined') module.exports = Planner;", '')
app = app.replace('__ARTIFACT_URL__', url)
# Real photographs (Wikimedia Commons, credited on the landing page), inlined so the page stays one file
import base64
for img in sorted((here / 'assets').glob('*.jpg')) if (here / 'assets').exists() else []:
    app = app.replace(f'__PHOTO_{img.stem}__', 'data:image/jpeg;base64,' + base64.b64encode(img.read_bytes()).decode())
for chunk in (css, qr, app):
    assert '</script' not in chunk.lower(), 'a closing script tag would end the page early'

page = (src / 'index.html').read_text(encoding='utf-8')
page = page.replace('/*__CSS__*/', css).replace('/*__QRCODE__*/', qr).replace('/*__APP__*/', app)

out = (here.parent.parent / 'site' / 'fiber' / 'index.html') if site else (here / 'dist' / 'qablak.html')
out.parent.mkdir(exist_ok=True)
out.write_text(page, encoding='utf-8')
print(f'{out} {len(page.encode("utf-8")) // 1024} KB')
