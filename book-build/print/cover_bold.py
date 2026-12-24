# -*- coding: utf-8 -*-
"""Bold, tightly cropped variant of the cover's Five-Pillar Map, for the PRINT copy.

Reads book-build/cover/cover_map_square.svg (the vector source of the master's
image1.jpg, rendered from the platform's FrameworkMapDiagram) and writes
book-build/cover/cover_map_bold.svg. Nothing about WHAT the diagram says changes:
same arrows, same verbs, same labels. Only weight, size and crop:

  * arrows 1.75 -> 3.25, Equity ring 2 -> 3.5 and fully opaque;
  * box outlines in each pillar's full colour (were pale tints) at 2.5;
  * edge verbs 7.5px/700 -> 9.5px/800; pillar names 12.5 -> 13.5px/800;
    questions 10px grey -> 10.5px bold dark grey; Equity ring text larger, opaque;
  * cropped to the diagram itself (square) so it can be placed as large as the
    title page allows.

Rasterise with book-build/print/render_svg.mjs (Playwright Chromium).
"""
import os, re

HERE = os.path.dirname(os.path.abspath(__file__))
COVER = os.path.join(os.path.dirname(HERE), "cover")
SRC = os.path.join(COVER, "cover_map_square.svg")
OUT = os.path.join(COVER, "cover_map_bold.svg")

PALE_TO_FULL = {"#bfdbfe": "#3b82f6", "#c7d2fe": "#6366f1", "#a7f3d0": "#10b981",
                "#fecaca": "#ef4444", "#fde68a": "#f59e0b"}


def sub(pattern, repl, s, expect):
    s2, n = re.subn(pattern, repl, s)
    if n != expect:
        raise SystemExit("pattern %r matched %d times, expected %d" % (pattern, n, expect))
    return s2


def build():
    s = open(SRC, encoding="utf-8").read()
    # crop: outer canvas and inner viewport become the diagram's own square
    s = sub(r'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 520" width="1890" height="1890"',
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 460" width="2400" height="2400"', s, 1)
    s = sub(r'<rect width="520" height="520" fill="#ffffff"/>', '<rect width="460" height="460" fill="#ffffff"/>', s, 1)
    s = sub(r'<svg x="0" y="35" width="520" height="450" viewBox="140 70 520 450"',
            '<svg x="0" y="0" width="460" height="460" viewBox="170 70 460 460"', s, 1)
    # lines
    s = sub(r'stroke-width="1\.75"', 'stroke-width="3.25"', s, 9)
    s = sub(r'stroke="#a855f7" stroke-width="2" opacity="0\.55"', 'stroke="#a855f7" stroke-width="3.5" opacity="0.95"', s, 2)
    s = sub(r'stroke-dasharray="3 3"', 'stroke-dasharray="5 4"', s, 2)
    for pale, full in PALE_TO_FULL.items():
        s = sub(r'stroke="%s" stroke-width="1\.5"' % pale, 'stroke="%s" stroke-width="2.5"' % full, s, 1)
    # type
    s = sub(r'font-size:7\.5px;font-weight:700', 'font-size:9.5px;font-weight:800', s, 9)
    s = sub(r'<text dy="-3\.5"', '<text dy="-5"', s, 9)
    s = sub(r'font-size:12\.5px;font-weight:700', 'font-size:13.5px;font-weight:800', s, 5)
    s = sub(r'font-size:10px;fill:#6b7280', 'font-size:10.5px;font-weight:700;fill:#374151', s, 5)
    s = sub(r'font-size:10\.5px;font-weight:700;fill:#fff', 'font-size:11px;font-weight:800;fill:#fff', s, 5)
    s = sub(r'fill="#a855f7" opacity="0\.75" style="font-size:10px;font-weight:600',
            'fill="#7e22ce" opacity="1" style="font-size:11.5px;font-weight:800', s, 1)
    s = sub(r'fill="#a855f7" opacity="0\.75" style="font-size:10\.5px;font-style:italic',
            'fill="#7e22ce" opacity="1" style="font-size:12.5px;font-weight:700;font-style:italic', s, 1)
    open(OUT, "w", encoding="utf-8").write(s)
    print("wrote", OUT)


if __name__ == "__main__":
    build()
