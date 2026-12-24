# -*- coding: utf-8 -*-
"""Impose 7 x 8.5 in book pages onto 8.5 x 14 in (legal) sheets, landscape,
two pages per side, folded into signatures for hand binding.

  python3 book-build/print/impose.py IN.pdf OUT.pdf [--sheets 4] [--gutter 0.15]
  python3 book-build/print/impose.py --test OUT.pdf      # one labelled test sheet

Each signature is S sheets = 4S pages, folded in the middle and nested. For
sheet i (0-based) of a signature of n pages (pages 1..n within it):
    front side: left = n - 2i,  right = 2i + 1
    back  side: left = 2i + 2,  right = n - 2i - 1
Print duplex, "flip on short edge". The last signature uses only as many sheets
as it needs; leftover slots are blank.

Gutter: every page is shifted `gutter` inches AWAY from the fold, so the inner
(binding) margin grows and the outer one shrinks by the same amount. Google
Docs has no mirror margins, so this is where the gutter has to come from.
"""
import argparse, math, sys
import pypdf
from pypdf import PageObject, Transformation

W, H = 504.0, 612.0          # 7 x 8.5 in, points
SHEET_W, SHEET_H = 2 * W, H  # 14 x 8.5 in landscape


def sig_sizes(npages, sheets_per_sig, merge_last=False):
    """Sheets in each signature. merge_last folds a short final signature into the
    one before it (author, 2026-12-24: no thin 2-sheet signature at the end)."""
    sizes, start = [], 0
    while start < npages:
        s = min(sheets_per_sig, math.ceil((npages - start) / 4))
        sizes.append(s); start += 4 * s
    if merge_last and len(sizes) > 1 and sizes[-1] < sheets_per_sig:
        rem = npages - 4 * sum(sizes[:-2])
        sizes[-2:] = [math.ceil(rem / 4)]
    return sizes


def plan(npages, sheets_per_sig, merge_last=False):
    """List of sheet sides; each side is (left_page_index, right_page_index), None = blank.
    Indices are 0-based into the book."""
    sides = []
    start = 0
    for s in sig_sizes(npages, sheets_per_sig, merge_last):
        n = 4 * s

        def idx(p):  # p is 1-based within the signature
            k = start + p - 1
            return k if k < npages else None
        for i in range(s):
            sides.append((idx(n - 2 * i), idx(2 * i + 1)))       # front
            sides.append((idx(2 * i + 2), idx(n - 2 * i - 1)))   # back
        start += n
    return sides


def check_plan(npages, sides):
    seen = [p for side in sides for p in side if p is not None]
    assert sorted(seen) == list(range(npages)), "every page exactly once"
    return True


def impose(src, out, sheets_per_sig=4, gutter_in=0.15, merge_last=False):
    r = pypdf.PdfReader(src)
    n = len(r.pages)
    for p in r.pages:
        mb = p.mediabox
        assert abs(float(mb.width) - W) < 1 and abs(float(mb.height) - H) < 1, \
            "expected 7x8.5 pages, got %sx%s" % (mb.width, mb.height)
    sides = plan(n, sheets_per_sig, merge_last)
    check_plan(n, sides)
    g = gutter_in * 72
    w = pypdf.PdfWriter()
    for left, right in sides:
        sheet = PageObject.create_blank_page(width=SHEET_W, height=SHEET_H)
        if left is not None:   # left half: fold is on its right edge -> shift left
            sheet.merge_transformed_page(r.pages[left], Transformation().translate(-g, 0))
        if right is not None:  # right half: fold on its left edge -> shift right
            sheet.merge_transformed_page(r.pages[right], Transformation().translate(W + g, 0))
        sheet.mediabox = pypdf.generic.RectangleObject([0, 0, SHEET_W, SHEET_H])
        w.add_page(sheet)
    with open(out, "wb") as f:
        w.write(f)
    return n, len(sides) // 2, sig_sizes(n, sheets_per_sig, merge_last)


def test_sheet(out):
    """A 1-signature, 1-sheet test: four big page numbers, to check the printer's
    duplex orientation before printing the book."""
    from io import BytesIO
    w = pypdf.PdfWriter()
    # build 4 labelled pages with minimal content streams
    pages = []
    for k in range(1, 5):
        p = PageObject.create_blank_page(width=W, height=H)
        content = ("BT /F1 160 Tf %d %d Td (%d) Tj ET "
                   "BT /F1 14 Tf 160 80 Td (page %d - top of page) Tj ET" % (W / 2 - 45, H / 2 - 50, k, k))
        stream = pypdf.generic.DecodedStreamObject()
        stream.set_data(content.encode())
        font = pypdf.generic.DictionaryObject({
            pypdf.generic.NameObject("/Type"): pypdf.generic.NameObject("/Font"),
            pypdf.generic.NameObject("/Subtype"): pypdf.generic.NameObject("/Type1"),
            pypdf.generic.NameObject("/BaseFont"): pypdf.generic.NameObject("/Helvetica")})
        p[pypdf.generic.NameObject("/Resources")] = pypdf.generic.DictionaryObject({
            pypdf.generic.NameObject("/Font"): pypdf.generic.DictionaryObject({
                pypdf.generic.NameObject("/F1"): font})})
        p[pypdf.generic.NameObject("/Contents")] = w._add_object(stream)
        w.add_page(p)
    buf = BytesIO(); w.write(buf); buf.seek(0)
    tmp = out + ".pages.pdf"
    open(tmp, "wb").write(buf.getvalue())
    return impose(tmp, out, sheets_per_sig=1)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("src", nargs="?")
    ap.add_argument("out")
    ap.add_argument("--sheets", type=int, default=4)
    ap.add_argument("--gutter", type=float, default=0.15)
    ap.add_argument("--test", action="store_true")
    ap.add_argument("--merge-last", action="store_true", help="fold a short last signature into the previous one")
    a = ap.parse_args()
    if a.test:
        print(test_sheet(a.out))
        sys.exit()
    n, nsheets, sigs = impose(a.src, a.out, a.sheets, a.gutter, a.merge_last)
    print("pages %d -> %d legal sheets (%d sides), signatures: %s" % (n, nsheets, 2 * nsheets, sigs))
