# -*- coding: utf-8 -*-
"""Locate the QQ markers of a measurement copy in a rendered PDF.

Returns {marker: (page_index, y_from_top_in_points)} using pypdf's text visitor.
Markers are 1pt white runs, so they can be split across text-show operations;
we rebuild each page's text stream in order and map character offsets back to
the y of the operation that produced them.
"""
import re, sys
import pypdf

MARK = re.compile(r"QQ([SEM])(\d{3})(?:_(\d{2}))?QQ")


def locate(pdf_path):
    r = pypdf.PdfReader(pdf_path)
    found = {}
    page_h = None
    for pi, page in enumerate(r.pages):
        h = float(page.mediabox.height)
        page_h = page_h or h
        chunks = []  # (text, y)

        def visit(t, cm, tm, fd, fs):
            if t:
                # absolute y = tm y transformed by cm
                y = tm[5] * cm[3] + tm[4] * cm[1] + cm[5]
                chunks.append((t, y))

        page.extract_text(visitor_text=visit)
        s, ys = "", []
        for t, y in chunks:
            s += t
            ys.extend([y] * len(t))
        flat = []
        idx = []
        for i, ch in enumerate(s):
            if not ch.isspace():
                flat.append(ch); idx.append(i)
        flat = "".join(flat)
        for m in MARK.finditer(flat):
            key = m.group(0)
            y = ys[idx[m.start()]]
            found.setdefault(key, (pi, h - y))
    return found, len(r.pages), page_h


import unicodedata


def _norm(s):
    s = unicodedata.normalize("NFKC", s)
    s = s.replace("­", "")
    return "".join(c for c in s if not c.isspace())


_CACHE = {}


def page_stream(pdf_path):
    """Whole document as one whitespace-free string, with page and y per char."""
    if pdf_path in _CACHE:
        return _CACHE[pdf_path]
    _CACHE[pdf_path] = _page_stream(pdf_path)
    return _CACHE[pdf_path]


def page_fill(pdf_path, bottom=612 - 43.2):
    """{page_index: lowest text baseline y (from top)}, ignoring the footer folio."""
    s, where, n = page_stream(pdf_path)
    low = {}
    for pg, y in where:
        if y < bottom - 2:
            low[pg] = max(low.get(pg, 0.0), y)
    return low


def _page_stream(pdf_path):
    r = pypdf.PdfReader(pdf_path)
    text, where = [], []
    for pi, page in enumerate(r.pages):
        h = float(page.mediabox.height)

        def visit(t, cm, tm, fd, fs):
            if t:
                y = tm[5] * cm[3] + tm[4] * cm[1] + cm[5]
                for ch in _norm(t):
                    text.append(ch); where.append((pi, h - y))

        page.extract_text(visitor_text=visit)
    return "".join(text), where, len(r.pages)


def locate_text(pdf_path, probes, window=16000):
    """probes: ordered list of (key, [candidate texts]) in DOCUMENT order.
    S keys use a block's first paragraphs (prefix match), E keys its last
    paragraphs (suffix match), M keys the paragraph itself. Each search starts at
    the previous hit and looks at most `window` chars (~7 pages) ahead, so a
    callout label drawn out of order or a recurring phrase cannot run away.
    Returns ({key: (page, y)}, missing, npages)."""
    s, where, n = page_stream(pdf_path)
    found, missing, cur = {}, [], 0
    approx = []
    for key, cands in probes:
        end = key.startswith("QQE")
        hit = -1
        # pass 1: near the previous hit, any fragment length;
        # pass 2: anywhere ahead, but only long (distinctive) fragments.
        for lengths, lim in (((150, 80, 40, 24), cur + window), ((150, 80), len(s))):
            # Longest fragments first ACROSS all candidates: a short prefix such as
            # "VERMONT EVIDENCE Vermont's" opens several boxes and matched the wrong
            # one before the paragraph's full, unique sentence was tried.
            for L in lengths:
                for ci, c in enumerate(cands):
                    c = _norm(c)
                    # paragraph fallbacks must be distinctive (callout labels recur)
                    if len(c) < 10 or (ci > 0 and (len(c) < 25 or c.upper() == c)):
                        continue
                    f = c[-L:] if end else c[:L]
                    if len(f) < min(L, 10) or (lim == len(s) and len(f) < 60):
                        continue
                    if len(f) < L and len(c) > L:
                        continue
                    hit = s.find(f, cur, lim)
                    if hit >= 0:
                        if end:
                            hit = hit + len(f) - 1
                        break
                if hit >= 0:
                    break
            if hit >= 0:
                break
        if hit < 0:
            if key.startswith("QQS"):
                # e.g. stat strips: big numerals and short labels are drawn apart, so
                # no long run survives. The group must begin right after the previous
                # located item; use that, and report it as approximate.
                found[key] = where[min(cur + 1, len(where) - 1)]
                approx.append(key)
                continue
            if any(len(_norm(c)) >= 10 for c in cands):
                missing.append(key)
            continue
        if key.startswith("QQS") and cands:
            # Callout boxes keep their label ("VERMONT EVIDENCE") apart from the body
            # in Google's PDF; if the body matched, the label just before it is the
            # box's true top (a label stranded at a page foot was missed 2026-12-08).
            lab = _norm(cands[1]) if len(cands) > 1 else ""
            if lab and lab.upper() == lab and 4 <= len(lab) < 60:
                k = s.rfind(lab, max(0, hit - 600), hit)
                if k >= 0:
                    hit = k
        found[key] = where[hit]
        cur = hit if key.startswith("QQS") else hit + 1
    if approx:
        print("approximate group starts:", approx)
    return found, missing, n


if __name__ == "__main__":
    f, n, h = locate(sys.argv[1])
    print("pages", n, "page height pt", h, "markers", len(f))
    for k in list(f)[:10]:
        print(k, f[k])
