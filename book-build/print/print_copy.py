# -*- coding: utf-8 -*-
"""Build the 7 x 8.5 in PRINT COPY of the master book (hand-bound edition).

READS the master (book-build/BOOK_STEM); NEVER writes it. Output is a separate file.

What it changes, in the copy only:
  * page size 7 x 8.5 in, margins 0.6 in top/bottom, 0.75 in sides (the binding
    gutter is added at imposition time, not here — Google Docs has no mirror margins);
  * every fixed-width table and image scaled to the 5.5 in text column;
  * "float" moves: when a table group (lead-in + table + caption) would break
    across pages, the body paragraphs that FOLLOW it are moved up in front of it
    so the table starts whole on the next page with no gap. Rules (agreed with
    the author 2026-12-08): never across a heading; the lead-in and caption stay
    attached; a paragraph that says "above"/"preceding" never jumps the table;
    moved text keeps its order.

Usage as a library: see build().  Moves are a {group_id: k} dict — move the first
k movable paragraphs after group `group_id` in front of it.
"""
import os, re, sys, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from docx_build import run  # noqa: E402  (rule 24: never hand-roll runs)

ROOT = os.path.dirname(os.path.dirname(HERE))
import book_file  # noqa: E402  (book-build/BOOK_STEM names the live master)
MASTER = book_file.DOCX
COVER_JPG = os.path.join(ROOT, "book-build", "cover", "cover_map_bold.jpg")

# --- page geometry (twips) ---------------------------------------------------
PG_W, PG_H = 10080, 12240                 # 7 x 8.5 in
MAR_TB, MAR_LR, HDR_FTR = 864, 1080, 432  # 0.6 in, 0.75 in, 0.3 in
TEXT_W = PG_W - 2 * MAR_LR                # 7920 = 5.5 in
OLD_TEXT_W = 12240 - 2 * 1584             # 9072 = 6.3 in
SCALE = TEXT_W / OLD_TEXT_W
EMU_MAX = TEXT_W * 635                    # twips -> EMU

# --- top-level block scanner --------------------------------------------------
_TAG = re.compile(r"<(/?)w:(p|tbl|sdt)(?=[\s>/])[^>]*?(/?)>")


def split_body(xml):
    """Return (head, blocks, tail). blocks are the top-level children of <w:body>
    (paragraphs, tables, sdts); tail starts at the final <w:sectPr>."""
    b0 = xml.index("<w:body>") + len("<w:body>")
    b1 = xml.rindex("<w:sectPr")
    head, body, tail = xml[:b0], xml[b0:b1], xml[b1:]
    blocks, depth, start, pos = [], 0, None, 0
    for m in _TAG.finditer(body):
        closing, selfclose = m.group(1) == "/", m.group(3) == "/"
        if not closing:
            if depth == 0:
                if body[pos:m.start()].strip():
                    raise ValueError("stray content between blocks: %r" % body[pos:m.start()][:80])
                start = m.start()
            if selfclose:
                if depth == 0:
                    blocks.append(body[start:m.end()]); pos = m.end()
                continue
            depth += 1
        else:
            depth -= 1
            if depth == 0:
                blocks.append(body[start:m.end()]); pos = m.end()
    if body[pos:].strip():
        raise ValueError("stray trailing content: %r" % body[pos:][:80])
    assert "".join(blocks) == body.strip() or "".join(blocks) == body, "scanner lost bytes"
    return head, blocks, tail


def text(b):
    return "".join(re.findall(r"<w:t(?:\s[^>]*)?>([^<]*)</w:t>", b))


def style(b):
    m = re.match(r"<w:p[\s>][^<]*(?:<w:pPr>.*?</w:pPr>)?", b, re.S)
    m2 = re.search(r'<w:pStyle w:val="([^"]+)"', m.group(0) if m else "")
    return m2.group(1) if m2 else ""


def kind(b):
    return "tbl" if b.startswith("<w:tbl") else "sdt" if b.startswith("<w:sdt") else "p"


def is_heading(b):
    s = style(b)
    return kind(b) == "p" and (s.startswith("Heading") or s == "Title")


CAPTION = re.compile(r"^\s*(Figure|Table|Exhibit)\s+[\dA-Z]+[.\d]*\s*[—–:-]|^\s*Sources?:|^\s*Note[s]?:")
BACKREF = re.compile(r"\b(above|preceding|previous (table|figure|exhibit|chart))\b", re.I)
LEADIN = re.compile(r"(:\s*$)|\b(below|the following (table|figure|exhibit|chart))\b", re.I)


def movable(b):
    """May this paragraph be moved up in front of a table group?"""
    if kind(b) != "p" or is_heading(b):
        return False
    if "<w:drawing" in b or 'w:type="page"' in b or "<w:sectPr" in b:
        return False
    t = text(b)
    if CAPTION.match(t) or BACKREF.search(t):
        return False
    return True


def find_groups(blocks):
    """Each top-level table becomes a group: [heading?][lead-in?] table [captions...]."""
    groups = []
    for i, b in enumerate(blocks):
        if kind(b) != "tbl":
            continue
        s = i
        lead = False
        if i > 0 and kind(blocks[i - 1]) == "p" and not is_heading(blocks[i - 1]) \
                and LEADIN.search(text(blocks[i - 1])) and not CAPTION.match(text(blocks[i - 1])):
            s, lead = i - 1, True
        heading = s > 0 and is_heading(blocks[s - 1])
        e = i
        while e + 1 < len(blocks) and kind(blocks[e + 1]) == "p" and CAPTION.match(text(blocks[e + 1])):
            e += 1
        mov = []
        j = e + 1
        while j < len(blocks) and movable(blocks[j]):
            mov.append(j); j += 1
        stop = blocks[j] if j < len(blocks) else ""
        groups.append(dict(
            id=len(groups), table=i, start=s, end=e, lead=lead,
            heading_before=heading,  # text may not move in front of a heading
            movable=mov,
            stop_reason=("heading" if stop and is_heading(stop) else
                         "back-reference" if stop and kind(stop) == "p" and BACKREF.search(text(stop)) else
                         "table/figure" if stop else "end"),
            title=text(blocks[i])[:70]))
    # A group cannot take paragraphs that belong to another group.
    starts = {g["start"] for g in groups}
    for g in groups:
        cut = [j for j in g["movable"] if j in starts]
        if cut:
            g["movable"] = g["movable"][:g["movable"].index(cut[0])]
    return groups


# --- page setup / scaling ----------------------------------------------------
def page_setup(xml):
    xml, n1 = re.subn(r'<w:pgSz [^>]*/>',
                      '<w:pgSz w:h="%d" w:w="%d" w:orient="portrait"/>' % (PG_H, PG_W), xml)
    xml, n2 = re.subn(r'<w:pgMar [^>]*/>',
                      '<w:pgMar w:bottom="%d" w:top="%d" w:left="%d" w:right="%d" w:header="%d" w:footer="%d"/>'
                      % (MAR_TB, MAR_TB, MAR_LR, MAR_LR, HDR_FTR, HDR_FTR), xml)
    assert n1 == n2 == 2, (n1, n2)
    return xml


def _scale_attr(m):
    return '%s"%d"' % (m.group(1), round(float(m.group(2)) * SCALE))


def scale_tables(xml):
    xml, a = re.subn(r'(<w:tblW w:w=)"([\d.]+)"(?= w:type="dxa")', _scale_attr, xml)
    xml, b = re.subn(r'(<w:gridCol w:w=)"([\d.]+)"', _scale_attr, xml)
    xml, c = re.subn(r'(<w:tcW w:w=)"([\d.]+)"(?= w:type="dxa")', _scale_attr, xml)
    return xml, (a, b, c)


def fit_wide_tables(xml):
    """After scaling, a table the author dragged wider than the master's text column
    (2026-12-24: callouts at 9375 vs 9072 twips) would overrun the 5.5in print column.
    Shrink any such table's grid to TEXT_W, keeping the author's column proportions."""
    n = [0]

    def fix(m):
        t = m.group(0)
        pre_end = t.index("<w:tr")
        pre = t[:pre_end]
        allw = [int(v) for v in re.findall(r'<w:gridCol w:w="(\d+)"/>', pre)]
        copies = 2 if "<w:tblGridChange" in pre else 1
        k = len(allw) // copies
        total = sum(allw[:k])
        if total <= TEXT_W:
            return t
        f = TEXT_W / total
        new = [round(w * f) for w in allw[:k]]
        new[-1] += TEXT_W - sum(new)
        it = iter(new * copies)
        pre2 = re.sub(r'<w:gridCol w:w="\d+"/>', lambda _: '<w:gridCol w:w="%d"/>' % next(it), pre)
        pre2 = re.sub(r'(<w:tblW w:w=)"\d+"(?= w:type="dxa")', r'\1"%d"' % TEXT_W, pre2)
        n[0] += 1
        return pre2 + t[pre_end:]
    return re.sub(r"<w:tbl>.*?</w:tbl>", fix, xml, flags=re.S), n[0]


# Rough Garamond/Calibri advance widths in em. Deliberately generous: the cost of
# overestimating is a slightly wider column; underestimating breaks a word.
def _char_em(c):
    if c.isupper():
        return 0.68
    if c.isdigit():
        return 0.52
    if c in "ilj.,:;'’|!()[]":
        return 0.30
    if c in "mwMW":
        return 0.80
    return 0.47


def _longest_word_twips(cell):
    best = 0
    for r in re.findall(r"<w:r[\s>].*?</w:r>", cell, re.S):
        m = re.search(r'<w:sz w:val="(\d+)"', r)
        pt = int(m.group(1)) / 2 if m else 9.0
        bold = 1.08 if re.search(r'<w:b(?: w:val="(?:1|true|on)")?/>', r) else 1.0
        for w in re.split(r"[\s/—–-]+", text(r)):
            if w:
                best = max(best, sum(_char_em(c) for c in w) * pt * bold * 20)
    return best


PAD = 216 + 60  # both cell paddings + slack


def rebalance_columns(xml):
    """Widen columns too narrow for their longest word, taking width from columns
    with room to spare. Total table width is unchanged."""
    report = []

    def fix(m):
        t = m.group(0)
        # Everything before the first row: the grid, plus Google's duplicate copy
        # of it inside <w:tblGridChange>. Both copies get the same new widths.
        pre_end = t.index("<w:tr")
        pre = t[:pre_end]
        allw = [int(v) for v in re.findall(r'<w:gridCol w:w="(\d+)"/>', pre)]
        copies = 2 if "<w:tblGridChange" in pre else 1
        n = len(allw) // copies
        widths = allw[:n]
        # The copy in tblGridChange is only the pre-edit record; it may differ after a
        # surgical width fix (v46 round 5). The first grid is the live one.
        assert len(allw) == n * copies, ("grid column counts differ", allw)
        need = [0] * n
        for tr in re.findall(r"<w:tr[\s>].*?</w:tr>", t, re.S):
            col = 0
            for tc in re.findall(r"<w:tc>.*?</w:tc>|<w:tc .*?</w:tc>", tr, re.S):
                span = re.search(r'<w:gridSpan w:val="(\d+)"', tc)
                span = int(span.group(1)) if span else 1
                if span == 1 and col < n:
                    need[col] = max(need[col], _longest_word_twips(tc) + PAD)
                col += span
        total = sum(widths)
        need = [min(v, 0.45 * total) for v in need]
        deficit = sum(max(0, need[i] - widths[i]) for i in range(n))
        if deficit <= 0:
            return t
        surplus = [max(0, widths[i] - need[i]) for i in range(n)]
        avail = sum(surplus)
        if avail <= 0:
            return t
        take = min(deficit, avail)
        new = []
        for i in range(n):
            if need[i] > widths[i]:
                new.append(widths[i] + (need[i] - widths[i]) * take / deficit)
            else:
                new.append(widths[i] - surplus[i] * take / avail)
        new = [round(v) for v in new]
        new[-1] += total - sum(new)
        report.append((text(t)[:40], widths, new))
        it = iter(new * copies)
        pre2 = re.sub(r'<w:gridCol w:w="\d+"/>', lambda _m: '<w:gridCol w:w="%d"/>' % next(it), pre)
        return pre2 + t[pre_end:]

    xml = re.sub(r"<w:tbl>.*?</w:tbl>", fix, xml, flags=re.S)
    return xml, report


def scale_images(xml):
    def fix(m):
        d = m.group(0)
        cx, cy = map(int, re.search(r'<wp:extent cx="(\d+)" cy="(\d+)"', d).groups())
        if cx <= EMU_MAX:
            return d
        f = EMU_MAX / cx
        ncx, ncy = EMU_MAX, round(cy * f)
        d = d.replace('cx="%d" cy="%d"' % (cx, cy), 'cx="%d" cy="%d"' % (ncx, ncy))
        return d
    return re.sub(r"<w:drawing>.*?</w:drawing>", fix, xml, flags=re.S)


# --- title page ------------------------------------------------------------------
# Author, 2026-12-24: the cover diagram must sit on the title page under the title,
# subtitle and author, as large as possible, lines and type bold. So the title page
# is its own section with narrow margins (the section break rides on the image
# paragraph itself, so it adds no line), the 1in drop above the title goes, and
# the image fills the column. The table of contents then starts on a fresh page.
TITLE_MAR_LR, TITLE_MAR_T, TITLE_MAR_B = 504, 504, 432     # 0.35 / 0.35 / 0.3 in
COVER_IN = 6.25                                            # placed size, inches (square)


def title_page(xml):
    b0 = xml.index("<w:body>") + len("<w:body>")
    k = xml.index("</w:drawing>", b0)                      # the first drawing is the cover
    p_end = xml.index("</w:p>", k)
    p_start = xml.rindex("<w:p ", b0, k)
    head = xml[b0:p_start]
    assert "TRANSFORMING HEALTHCARE" in head and head.count("<w:p ") == 4, "title block changed"
    para = xml[p_start:p_end]
    emu = round(COVER_IN * 914400)
    para, n = re.subn(r'<wp:extent cx="\d+" cy="\d+"/>', '<wp:extent cx="%d" cy="%d"/>' % (emu, emu), para)
    para, m = re.subn(r'<a:ext cx="\d+" cy="\d+"/>', '<a:ext cx="%d" cy="%d"/>' % (emu, emu), para)
    assert n == 1 and m == 1, (n, m)
    sect = ('<w:sectPr><w:pgSz w:h="%d" w:w="%d" w:orient="portrait"/>'
            '<w:pgMar w:bottom="%d" w:top="%d" w:left="%d" w:right="%d" w:header="288" w:footer="288"/>'
            '</w:sectPr>' % (PG_H, PG_W, TITLE_MAR_B, TITLE_MAR_T, TITLE_MAR_LR, TITLE_MAR_LR))
    para = para.replace('<w:spacing w:after="0" w:line="276" w:lineRule="auto"/><w:rPr/></w:pPr>',
                        '<w:spacing w:after="0" w:before="0" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/>'
                        '<w:rPr/>' + sect + '</w:pPr>', 1)
    assert sect in para, "cover paragraph pPr changed"
    head = head.replace('<w:spacing w:after="120" w:before="1440" w:lineRule="auto"/>',
                        '<w:spacing w:after="120" w:before="0" w:lineRule="auto"/>', 1)
    head = head.replace('<w:spacing w:after="280" w:lineRule="auto"/>',
                        '<w:spacing w:after="60" w:lineRule="auto"/>', 1)
    return xml[:b0] + head + para + xml[p_end:]


# --- markers (measurement copies only) ----------------------------------------
def _mark_start(b, tag):
    r = run(tag, color="ffffff", sz=2)
    # first paragraph inside the block, after its pPr
    m = re.search(r"<w:p(?:\s[^>]*)?>(?:<w:pPr>.*?</w:pPr>)?", b, re.S)
    return b[:m.end()] + r + b[m.end():]


def _mark_end(b, tag):
    r = run(tag, color="ffffff", sz=2)
    k = b.rindex("</w:p>")
    return b[:k] + r + b[k:]


# --- assembly -----------------------------------------------------------------
# The book's own chapter page-break paragraph (copied from the master, paraId dropped).
PAGE_BREAK = ('<w:p w:rsidR="00000000" w:rsidDel="00000000" w:rsidP="00000000" w:rsidRDefault="00000000" '
              'w:rsidRPr="00000000"><w:pPr><w:rPr/></w:pPr><w:r w:rsidDel="00000000" w:rsidR="00000000" '
              'w:rsidRPr="00000000"><w:br w:type="page"/></w:r><w:r w:rsidDel="00000000" w:rsidR="00000000" '
              'w:rsidRPr="00000000"><w:rPr><w:rtl w:val="0"/></w:rPr></w:r></w:p>')


def arrange(blocks, groups, moves, markers=False, breaks=(), hbreaks=()):
    """Apply float moves; optionally tag group starts/ends and movable paragraphs."""
    blocks = list(blocks)
    if markers:
        for g in groups:
            blocks[g["start"]] = _mark_start(blocks[g["start"]], "QQS%03dQQ" % g["id"])
            blocks[g["end"]] = _mark_end(blocks[g["end"]], "QQE%03dQQ" % g["id"])
            for n, j in enumerate(g["movable"]):
                blocks[j] = _mark_start(blocks[j], "QQM%03d_%02dQQ" % (g["id"], n))
    order = list(range(len(blocks)))
    # where each moved paragraph goes: in front of the group's start
    moved_to = {}
    for g in groups:
        k = moves.get(g["id"], 0)
        if not k:
            continue
        take = g["movable"][:k]
        assert len(take) == k, (g["id"], k, len(g["movable"]))
        for j in take:
            moved_to[j] = g["start"]
    # page breaks: before the group start, or before its heading when nothing
    # was moved in between (a heading must never be left alone at a page foot)
    brk_before = {}
    for gid in breaks:
        g = groups[gid]
        if moves.get(gid, 0) or not g["heading_before"]:
            brk_before[g["start"]] = True
        else:
            brk_before[g["start"] - 1] = True
    for j in hbreaks:            # stranded headings: start them on a fresh page
        brk_before[j] = True
    # stacked headings (4.1 directly over 4.1.1) stay together: break above the top one
    lifted = {}
    for j in brk_before:
        while j > 0 and is_heading(blocks[j]) and is_heading(blocks[j - 1]) and j - 1 not in moved_to:
            j -= 1
        lifted[j] = True
    brk_before = lifted
    starts = {g["start"]: g for g in groups}
    out = []
    for j in order:
        if j in moved_to:
            continue
        g = starts.get(j)
        if g is not None and moves.get(g["id"], 0):
            for t in g["movable"][:moves[g["id"]]]:
                out.append(blocks[t])
        if brk_before.get(j):
            out.append(PAGE_BREAK)
        out.append(blocks[j])
    assert len(out) == len(blocks) + len(brk_before)
    return out


def segment_of(blocks):
    """Chapter segment index per block: pages restart after every hard page break,
    so a change in one segment cannot move pages in another."""
    seg, out = 0, []
    for b in blocks:
        out.append(seg)
        if 'w:type="page"' in b:
            seg += 1
    return out


def build(out_path, moves=None, markers=False, master=MASTER, breaks=(), hbreaks=(), toc=None):
    moves = moves or {}
    z = zipfile.ZipFile(master)
    xml = z.read("word/document.xml").decode("utf-8")
    head, blocks, tail = split_body(xml)
    groups = find_groups(blocks)
    for gid, k in moves.items():
        g = groups[gid]
        if k and g["heading_before"] and not g["lead"]:
            raise ValueError("group %d: moving text would cross a heading" % gid)
    for j in hbreaks:
        assert is_heading(blocks[j]), ("hbreak on a non-heading block", j)
    body = "".join(arrange(blocks, groups, moves, markers, breaks, hbreaks))
    new = page_setup(head + body + tail)
    new, counts = scale_tables(new)
    new, n_fit = fit_wide_tables(new)
    counts = counts + (n_fit,)
    new, rebalanced = rebalance_columns(new)
    counts = counts + (len(rebalanced),)
    new = scale_images(new)
    new = title_page(new)
    if toc:
        new, n_toc = apply_toc(new, toc)
        counts = counts + (n_toc,)
    with zipfile.ZipFile(out_path, "w", zipfile.ZIP_DEFLATED) as o:
        for item in z.infolist():
            data = new.encode("utf-8") if item.filename == "word/document.xml" else z.read(item.filename)
            if item.filename == "word/media/image1.jpg":
                data = open(COVER_JPG, "rb").read()   # bold cover variant (cover_bold.py)
            o.writestr(item, data)
    return groups, counts


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "book-print", os.path.basename(MASTER)[:-5] + "_print_7x8.5.docx")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    groups, counts = build(out, markers="--markers" in sys.argv)
    print("groups", len(groups), "scaled tblW/gridCol/tcW", counts, "->", out)


# --- table of contents ----------------------------------------------------------
def apply_toc(xml, folios):
    """Rewrite each TOC entry's page number. folios: {bookmark_anchor: "123"}.
    The entry is <w:hyperlink w:anchor=A> ... <w:tab/><w:t>N</w:t> ...; only N
    changes. The right tab stop is moved to the 5.5 in text column."""
    count = [0]

    def fix(m):
        h = m.group(0)
        a = m.group(1)
        if a not in folios:
            return h
        new, k = re.subn(r'(<w:tab/><w:t(?: [^>]*)?>)\d+(</w:t>)',
                         lambda mm: mm.group(1) + folios[a] + mm.group(2), h, count=1)
        count[0] += k
        return new
    xml = re.sub(r'<w:hyperlink w:anchor="([^"]+)">.*?</w:hyperlink>', fix, xml, flags=re.S)
    xml = xml.replace('<w:tab w:val="right" w:leader="none" w:pos="12000"/>',
                      '<w:tab w:val="right" w:leader="none" w:pos="%d"/>' % TEXT_W)
    return xml, count[0]
