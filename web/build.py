#!/usr/bin/env python3
"""Build web/dist/qablak.html: one self-contained page with the hub and all four apps.

Usage: python3 web/build.py [ARTIFACT_URL]
The optional ARTIFACT_URL is the page's claude.ai link; the QR codes point phones to it.
"""
import pathlib
import sys

here = pathlib.Path(__file__).resolve().parent
src = here / 'src'
url = sys.argv[1] if len(sys.argv) > 1 else ''

css = (src / 'style.css').read_text(encoding='utf-8')
qr = (here.parent / 'public' / 'vendor' / 'qrcode.js').read_text(encoding='utf-8')
app = '\n'.join((src / name).read_text(encoding='utf-8') for name in ('i18n.js', 'planner.js', 'engine.js', 'sync.js', 'app.js'))
app = app.replace("if (typeof module !== 'undefined') module.exports = Engine;", '').replace("if (typeof module !== 'undefined') module.exports = Planner;", '')
app = app.replace('__ARTIFACT_URL__', url)
for chunk in (css, qr, app):
    assert '</script' not in chunk.lower(), 'a closing script tag would end the page early'

page = (src / 'index.html').read_text(encoding='utf-8')
page = page.replace('/*__CSS__*/', css).replace('/*__QRCODE__*/', qr).replace('/*__APP__*/', app)

out = here / 'dist' / 'qablak.html'
out.parent.mkdir(exist_ok=True)
out.write_text(page, encoding='utf-8')
print(f'{out} {len(page.encode("utf-8")) // 1024} KB')
