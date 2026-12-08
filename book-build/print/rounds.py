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
import headings  # noqa: E402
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
             breaks=[int(b) for b in st["breaks"]], hbreaks=st.get("hbreaks", []))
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
    low = measure.page_fill(pdf)

    def near_empty(page_index):
        """True when the page holds only a few lines (blank > 60% of the text area)."""
        y = low.get(page_index)
        return y is not None and (BOT - y) / P > 0.60

    # Heading breaks that left the page before them nearly empty: take them out
    # for good (a stranded heading is the lesser evil than a one-line page).
    st.setdefault("hkeep", [])
    hpos = headings.positions(pdf, blocks)
    for j in list(st.get("hbreaks", [])):
        if j in hpos and near_empty(hpos[j][0] - 1):
            st["hbreaks"].remove(j); st["hkeep"].append(j)
            for g2 in groups:
                if seg[g2["start"]] == seg[j] and g2["start"] > j:
                    st["done"].pop(str(g2["id"]), None); st["hist"].pop(str(g2["id"]), None)
            acted += 1
            report.append(("heading break removed (near-empty page)", hpos[j][0] + 1, pc.text(blocks[j])[:40]))
    strand, _n = headings.stranded(pdf, blocks)
    st.setdefault("hbreaks", [])
    hs_by_seg = {}
    for j, pg, t in strand:
        if j not in st["hbreaks"] and j not in st["hkeep"]:
            hs_by_seg.setdefault(seg[j], []).append((j, pg, t))

    def fix_heading(sg, h):
        j, pg, t = h
        st["hbreaks"] = sorted(set(st["hbreaks"]) | {j})
        for g2 in groups:            # everything after it in the chapter re-flows
            if seg[g2["start"]] == sg and g2["start"] > j:
                st["done"].pop(str(g2["id"]), None)
                st["hist"].pop(str(g2["id"]), None)
        report.append(("heading", "page %d" % pg, t[:50]))

    by_seg = {}
    for g in groups:
        by_seg.setdefault(seg[g["start"]], []).append(g)
    for sg in sorted(set(by_seg) | set(hs_by_seg)):
        gs = by_seg.get(sg, [])
        hs = sorted(hs_by_seg.get(sg, []))
        handled = False
        for g in gs:
            gid = str(g["id"])
            if hs and hs[0][0] < g["start"]:
                fix_heading(sg, hs[0]); acted += 1; handled = True
                break
            sp, s, e = span(g)
            hist = st["hist"].setdefault(gid, [])
            if gid in st["done"]:
                continue
            cur = (st["moves"].get(gid, 0), gid in st["breaks"])
            orphan = cur[1] and near_empty(s[0] - 1)
            if hist and hist[-1]["cfg"] == list(cur):
                pass
            else:
                hist.append({"cfg": list(cur), "span": 99 if orphan else sp,
                             "start_y": round(s[1], 1), "page": s[0] + 1})
            if orphan:
                # the break left a near-empty page: drop the break, keep any moves,
                # and brand this layout worst in EVERY history entry so "revert to
                # best" can never bring it back (it did, 2026-12-08)
                for h in hist:
                    if h["cfg"] == list(cur):
                        h["span"] = 99
                st.setdefault("banned", {}).setdefault(gid, [])
                if list(cur) not in st["banned"][gid]:
                    st["banned"][gid].append(list(cur))
                st["breaks"] = [b for b in st["breaks"] if b != gid]
                acted += 1; handled = True
                report.append((g["id"], "break left near-empty page %d" % s[0], "drop break"))
                break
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
            banned = st.get("banned", {}).get(gid, [])
            if decision is not None and list(decision) in banned:
                decision = None
            if decision is None:
                ok = [h for h in hist if h["cfg"] not in banned] or [{"cfg": [0, False], "span": sp}]
                best = min(ok, key=lambda h: (h["span"], h["cfg"][0] + h["cfg"][1]))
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
            handled = True
            report.append((g["id"], "page %d gap %.0f" % (s[0] + 1, gap), "move %d%s" % (k, " + break" if brk else "")))
            break
        else:
            if hs and not handled:
                fix_heading(sg, hs[0]); acted += 1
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
    tocf = os.path.join(RDIR, "toc_folios.json")
    toc = json.load(open(tocf)) if os.path.exists(tocf) else None
    groups, counts = pc.build(out, moves={int(k): v for k, v in st["moves"].items()}, markers=False,
                              breaks=[int(b) for b in st["breaks"]], hbreaks=st.get("hbreaks", []), toc=toc)
    print("counts (tblW, gridCol, tcW, rebalanced, toc entries):", counts)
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
