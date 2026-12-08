# -*- coding: utf-8 -*-
"""Full verification of a rendered print copy: tables by pages spanned,
stranded headings, and white space at page feet (chapter ends excluded)."""
import sys, os, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pypdf
import rounds as R, measure, headings as H


def report(pdf, st):
    blocks, groups = R.load_blocks()
    f, miss, n = measure.locate_text(pdf, R.probes(blocks, groups, st))
    sp = {g["id"]: f["QQE%03dQQ" % g["id"]][0] - f["QQS%03dQQ" % g["id"]][0] + 1 for g in groups}
    strand, _ = H.stranded(pdf, blocks)
    low = measure.page_fill(pdf)
    texts = [(p.extract_text() or "").lstrip()[:40] for p in pypdf.PdfReader(pdf).pages]
    gaps = []
    for pg in range(n - 1):
        nxt = texts[pg + 1]
        if nxt.startswith(("Chapter", "Appendix", "CONCLUSION", "INTRODUCTION", "PREFACE", "Table of Contents")):
            continue
        if pg not in low:
            continue
        blank = (R.BOT - low[pg]) / R.P
        if blank > 0.2:
            gaps.append((pg + 1, round(blank * 100)))
    bands = collections.Counter("20-30%" if b < 30 else "30-40%" if b < 40 else "40-50%" if b < 50 else
                                "50-60%" if b < 60 else "60%+" for _, b in gaps)
    return dict(pages=n, spans=sorted(collections.Counter(sp.values()).items()), stranded=len(strand),
                gaps=len(gaps), bands=dict(sorted(bands.items())), worst=sorted(gaps, key=lambda t: -t[1])[:8],
                three=[g for g in sp if sp[g] >= 3])


if __name__ == "__main__":
    import json
    st = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else {"moves": {}, "breaks": []}
    for k, v in report(sys.argv[1], st).items():
        print(k, v)
