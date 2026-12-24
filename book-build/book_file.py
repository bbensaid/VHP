"""The ONE place that names the live manuscript. Every book tool and hook reads
book-build/BOOK_STEM, so moving to a new version (v42 -> v45, 2026-12-24) is a
one-line change instead of a hunt through a dozen scripts."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STEM = open(os.path.join(ROOT, 'book-build', 'BOOK_STEM')).read().strip()
DOCX = os.path.join(ROOT, STEM + '.docx')
MD = os.path.join(ROOT, STEM + '.md')
