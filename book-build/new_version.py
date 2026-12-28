#!/usr/bin/env python3
"""Start a new book version as an exact copy of the current one.

    python3 book-build/new_version.py HTR_Book_v46

Creates <new>.docx from the current BOOK_STEM and points BOOK_STEM at it.
It can only ever CREATE: the target is opened with mode 'x', so an existing
manuscript is never overwritten, and the source file is hashed before and
after to prove it was not touched.
"""
import hashlib
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book_file

ROOT = book_file.ROOT


def sha(path):
    with open(path, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


def main(stem):
    if not re.fullmatch(r'HTR_Book_v\d+', stem):
        raise SystemExit('expected a name like HTR_Book_v46, got %r' % stem)
    target = os.path.join(ROOT, stem + '.docx')
    before = sha(book_file.DOCX)
    with open(book_file.DOCX, 'rb') as src, open(target, 'xb') as out:
        out.write(src.read())
    if sha(target) != before or sha(book_file.DOCX) != before:
        raise SystemExit('copy does not match the source')
    with open(os.path.join(ROOT, 'book-build', 'BOOK_STEM'), 'w') as f:
        f.write(stem + '\n')
    print('created %s from %s  sha256 %s' % (stem, book_file.STEM, before[:16]))


if __name__ == '__main__':
    main(sys.argv[1])
