# -*- coding: utf-8 -*-
"""Iterate the float moves against GOOGLE DOCS' own pagination.

  python3 book-build/print/rounds.py build N        -> book-print/rounds/rN_marked.docx (+ sha256)
  python3 book-build/print/rounds.py analyze N PDF  -> measure Google's PDF of round N, decide next moves
  python3 book-build/print/rounds.py final OUT      -> unmarked print copy with the settled moves

State lives in book-print/rounds/state.json, so a session limit loses nothing.

Per chapter segment (hard page breaks make segments independent) we fix ONE
split group per round — the first one — because every change re-flows the rest
of that chapter. Earlier groups in the segment are then stable for good.
"""
import json, math, os, re, sys, hashlib

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import print_copy as pc  # noqa: E402
import measure  # noqa: E402
import zipfile  # noqa: E402

ROOT = pc.ROOT
RDIR = os.path.join(ROOT, "book-print", "rounds")
STATE = os.path.join(RDIR, "state.json")

TOP, BOT = 43.2, 612 - 43.2          # text area on a 7x8.5 page, in points
P = BOT - TOP
LINE = 12.0                           # first-line ascent above the marker baseline
MAX_WHITE = 0.40                      # largest gap we accept leaving blank (fraction of page)


def load_blocks():
    x = zipfile.ZipFile(pc.MASTER).read("word/document.xml").decode("utf-8")
    head, blocks, tail = pc.split_body(x)
    return blocks, pc.find_groups(blocks)


def state():
    if os.path.exists(STATE):
        return json.load(open(STATE))
    return {"moves": {}, "breaks": [], "done": {}, "hist": {}, "round": 0}


def save(st):
    json.dump(st, open(STATE, "w"), indent=1, sort_keys=True)


def cmd_build(n):
    st = state()
    out = os.path.join(RDIR, "r%d.docx" % n)
    # NO markers: a 1pt marker in a blank spacer line shrank that line and shifted
    # every later page (found 2026-12-08). We measure the exact copy we print.
    pc.build(out, moves={int(k): v for k, v in st["moves"].items()}, markers=False,
             breaks=[int(b) for b in st["breaks"]])
    h = hashlib.sha256(open(out, "rb").read()).hexdigest()
    print("sha256:%s:%s" % (h, out))


def probes(blocks, groups, st):
    """Text probes in OUTPUT order (moved paragraphs sit in front of their group)."""
    moves = {int(k): v for k, v in st["moves"].items()}
    moved = {}
    for g in groups:
        for j in g["movable"][:moves.get(g["id"], 0)]:
            moved[j] = True
    mkey = {}
    for g in groups:
        for n, j in enumerate(g["movable"]):
            mkey[j] = "QQM%03d_%02dQQ" % (g["id"], n)
    gstart = {g["start"]: g for g in groups}
    gend = {g["end"]: g for g in groups}
    out = []

    def paras(j):
        return [pc.text(p) for p in re.findall(r"<w:p[\s>].*?</w:p>", blocks[j], re.S) if pc.text(p).strip()]

    def emit(j):
        ps = paras(j)
        whole = pc.text(blocks[j])
        if j in gstart:
            out.append(("QQS%03dQQ" % gstart[j]["id"], [whole] + ps[:3]))
        if j in mkey:
            out.append((mkey[j], ps[:1]))
        if j in gend:
            out.append(("QQE%03dQQ" % gend[j]["id"], [whole] + ps[::-1][:3]))
    for j in range(len(blocks)):
        if j in moved:
            continue
        if j in gstart:
            g = gstart[j]
            for t in g["movable"][:moves.get(g["id"], 0)]:
                emit(t)
        emit(j)
    return out


def _pos(f, key):
    return f.get(key)


def _span_height(s, e):
    """Height of a group from its start marker to its end marker (points)."""
    if s[0] == e[0]:
        return e[1] - s[1] + LINE
    return (BOT - (s[1] - LINE)) + (e[1] - TOP) + (e[0] - s[0] - 1) * P


def cmd_analyze(n, pdf):
    st = state()
    blocks, groups = load_blocks()
    seg = pc.segment_of(blocks)
    f, miss, npages = measure.locate_text(pdf, probes(blocks, groups, st))
    missing = [g["id"] for g in groups if "QQS%03dQQ" % g["id"] not in f or "QQE%03dQQ" % g["id"] not in f]
    assert not missing, ("groups not found in PDF", missing[:10])

    def span(g):
        s, e = f["QQS%03dQQ" % g["id"]], f["QQE%03dQQ" % g["id"]]
        return e[0] - s[0] + 1, s, e

    acted, report = 0, []
    by_seg = {}
    for g in groups:
        by_seg.setdefault(seg[g["start"]], []).append(g)
    for sg, gs in sorted(by_seg.items()):
        for g in gs:
            gid = str(g["id"])
            sp, s, e = span(g)
            hist = st["hist"].setdefault(gid, [])
            if gid in st["done"]:
                continue
            cur = (st["moves"].get(gid, 0), gid in st["breaks"])
            if hist and hist[-1]["cfg"] == list(cur):
                pass
            else:
                hist.append({"cfg": list(cur), "span": sp, "start_y": round(s[1], 1), "page": s[0] + 1})
            if sp == 1:
                st["done"][gid] = "whole" if cur == (0, False) else "fixed"
                continue
            # --- this group is split: decide, act, and stop this segment ----------
            H = _span_height(s, e)
            # H includes the repeated header row and the blank a non-splittable row
            # leaves at a page foot, so be generous before calling a table "tall".
            min_span = max(1, math.ceil((H - 80) / P))
            if sp <= min_span:
                st["done"][gid] = "tall: %d pages is the minimum for its height" % sp
                continue
            gap = BOT - (s[1] - LINE)
            mov = g["movable"]
            k0 = st["moves"].get(gid, 0)
            tried = {tuple(h["cfg"]) for h in hist}
            # heights of movable paragraphs from their markers (current layout)
            hts = []
            for j in range(len(mov)):
                a = f.get("QQM%03d_%02dQQ" % (g["id"], j))
                b = f.get("QQM%03d_%02dQQ" % (g["id"], j + 1))
                if a is None:
                    hts.append(None); continue
                if b is None:
                    hts.append(None); continue
                hts.append(_span_height(a, b) - LINE)
            decision = None
            can_move = k0 < len(mov) and (g["lead"] or not g["heading_before"])
            if can_move:
                # moved text already in front counts toward the gap; add more
                need, k, acc = gap, k0, 0.0
                while k < len(mov):
                    acc += hts[k] if hts[k] is not None else 40.0
                    k += 1
                    if acc >= need:
                        break
                if (k, False) not in tried and acc >= need * 0.85:
                    decision = (k, False)
                elif (len(mov), True) not in tried and gap - acc <= MAX_WHITE * P:
                    decision = (len(mov), True)   # move all, then break: small leftover gap
            # A table taller than a page that starts mid-page costs an extra page;
            # a fresh page is worth up to 60% blank there (author: fewest pages per table).
            white_ok = MAX_WHITE * P if H <= P + 80 else 0.60 * P
            if decision is None and (k0, True) not in tried and gap <= white_ok:
                decision = (k0, True)
            if decision is None:
                best = min(hist, key=lambda h: (h["span"], h["cfg"][0] + h["cfg"][1]))
                st["moves"][gid] = best["cfg"][0]
                if best["cfg"][1]:
                    st["breaks"] = sorted(set(st["breaks"]) | {gid})
                else:
                    st["breaks"] = [b for b in st["breaks"] if b != gid]
                st["done"][gid] = "left split (%d pages): gap %.0fpt, movable %d, heading_before %s" % (
                    best["span"], gap, len(mov), g["heading_before"])
                if best["cfg"] != list(cur):
                    acted += 1
                    report.append((g["id"], "revert to best", best["cfg"]))
                    break
                continue
            k, brk = decision
            if k:
                st["moves"][gid] = k
            else:
                st["moves"].pop(gid, None)
            st["breaks"] = sorted(set(st["breaks"]) | {gid}) if brk else [b for b in st["breaks"] if b != gid]
            acted += 1
            report.append((g["id"], "page %d gap %.0f" % (s[0] + 1, gap), "move %d%s" % (k, " + break" if brk else "")))
            break
    st["round"] = n
    save(st)
    splits = sum(1 for g in groups if span(g)[0] > 1)
    print("round %d: %d pages, %d split groups, %d actions this round, %d settled" % (
        n, npages, splits, acted, len(st["done"])))
    for r in report:
        print("  ", r)
    return acted


def cmd_final(out):
    st = state()
    pc.build(out, moves={int(k): v for k, v in st["moves"].items()}, markers=False,
             breaks=[int(b) for b in st["breaks"]])
    h = hashlib.sha256(open(out, "rb").read()).hexdigest()
    print("sha256:%s:%s" % (h, out))


if __name__ == "__main__":
    c = sys.argv[1]
    if c == "build":
        cmd_build(int(sys.argv[2]))
    elif c == "analyze":
        cmd_analyze(int(sys.argv[2]), sys.argv[3])
    elif c == "final":
        cmd_final(sys.argv[2])
