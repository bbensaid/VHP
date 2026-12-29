# -*- coding: utf-8 -*-
"""Find headings stranded at a page foot (heading on page N, its text on N+1)
in a rendered PDF. Searches only the body: the table of contents lists every
heading, so the search starts at the SECOND occurrence of the first heading."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import print_copy as pc
import measure

FOOT = 612 - 43.2 - 30   # heading's last line within ~2 lines of the text bottom


def positions(pdf, blocks):
    """{block_index: (page, y_of_first_char)} for every body heading."""
    s, where, n = measure.page_stream(pdf)
    heads = [(j, measure._norm(pc.text(b))) for j, b in enumerate(blocks)
             if pc.is_heading(b) and pc.style(b) != "Title" and len(measure._norm(pc.text(b))) >= 6]
    first = heads[0][1][:40]
    cur = s.find(first, s.find(first) + 1)
    out = {}
    for j, t in heads:
        k = s.find(t[:40], cur, cur + 40000)
        if k < 0:
            continue
        cur = k + 1
        out[j] = where[k]
    return out


def stranded(pdf, blocks):
    s, where, n = measure.page_stream(pdf)
    heads = [(j, measure._norm(pc.text(b))) for j, b in enumerate(blocks)
             if pc.is_heading(b) and pc.style(b) != "Title" and len(measure._norm(pc.text(b))) >= 6]
    first = heads[0][1][:40]
    cur = s.find(first, s.find(first) + 1)
    # A heading is also stranded when it is the last body text on its page, however
    # high it sits (found 2026-12-28: a heading above FOOT with nothing under it).
    last = {}
    for pg, y in where:
        if y < 612 - 43.2 + 4:            # ignore the folio
            last[pg] = max(last.get(pg, 0), y)
    out = []
    for j, t in heads:
        k = s.find(t[:40], cur, cur + 40000)
        if k < 0:
            continue
        cur = k + 1
        e = min(k + len(t) - 1, len(where) - 1)
        if where[e][1] > FOOT or last.get(where[e][0], 0) - where[e][1] < 3:
            out.append((j, where[e][0] + 1, pc.text(blocks[j])[:60]))
    return out, n
