# -*- coding: utf-8 -*-
"""Real page numbers for every TOC entry, read from Google's render of the copy.

Each TOC hyperlink anchor is a bookmark inside a body heading. We find that
heading's text in the body (searching after the TOC, which repeats every
heading) and read the printed folio from that page's footer."""
import sys, os, re, zipfile, json, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import print_copy as pc
import measure


def folio_by_page(pdf):
    s, where, n = measure.page_stream(pdf)
    out = {}
    for ch, (pg, y) in zip(s, where):
        if y > 612 - 43.2 + 4 and ch.isdigit():      # footer band
            out[pg] = out.get(pg, "") + ch
    return out


def toc_folios(pdf, master=pc.MASTER):
    x = zipfile.ZipFile(master).read("word/document.xml").decode("utf-8")
    head, blocks, tail = pc.split_body(x)
    sdt = next(b for b in blocks if b.startswith("<w:sdt"))
    anchors = re.findall(r'<w:hyperlink w:anchor="([^"]+)">', sdt)
    where_block = {}
    for j, b in enumerate(blocks):
        for name in re.findall(r'<w:bookmarkStart [^>]*w:name="([^"]+)"', b):
            where_block[name] = j
    s, where, n = measure.page_stream(pdf)
    fol = folio_by_page(pdf)
    # start searching after the TOC: second occurrence of the first entry's heading
    order = sorted((where_block[a], a) for a in anchors if a in where_block)
    first = measure._norm(pc.text(blocks[order[0][0]]))[:30]
    cur = s.find(first, s.find(first) + 1)
    res, missing = {}, []
    for j, a in order:
        t = measure._norm(html.unescape(pc.text(blocks[j])))[:40]
        k = s.find(t, cur, cur + 60000) if t else -1
        if k < 0:
            missing.append((a, pc.text(blocks[j])[:50])); continue
        cur = k + 1
        pg = where[k][0]
        if pg in fol:
            res[a] = fol[pg]
        else:
            missing.append((a, "no folio on page %d" % (pg + 1)))
    return res, missing, len(anchors)


if __name__ == "__main__":
    res, missing, n = toc_folios(sys.argv[1])
    print("entries", n, "resolved", len(res), "missing", missing[:10])
    json.dump(res, open(sys.argv[2], "w"), indent=0)
