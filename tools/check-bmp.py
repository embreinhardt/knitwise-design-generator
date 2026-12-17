"""Checks knitting files against Knitwise's rules: python3 tools/check-bmp.py [file.bmp ...]
With no files, checks every BMP in designs/. Exits with an error if any file breaks a rule. Needs Pillow and NumPy.
This doesn't replace Knitwise's own Format Checker."""
import glob, os, re, sys
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
YARN = {tuple(map(int, m[1:])): m[0] for m in re.findall(r'(?m)^\| (.+?) \| (\d+), (\d+), (\d+) \| #', open(os.path.join(ROOT, 'knitwise-template-guide.md')).read())}
FACTORY = [(0, 254, 0), (0, 0, 254), (254, 254, 0)]
def rgb(f): return np.array(Image.open(f).convert('RGB'))
def is_factory(a): return np.any([(a == c).all(2) for c in FACTORY], axis=0)
BLANK = {}
for t in glob.glob(os.path.join(ROOT, 'templates', '*', '*.bmp')): BLANK.setdefault(Image.open(t).size, []).append(t)
def colors(a): return [tuple(c) for c in np.unique(a.reshape(-1, 3), axis=0).tolist()]
def check(f):
    raw = open(f, 'rb').read(54); a = rgb(f); bad = []
    if raw[28] != 8: bad.append('not 8-bit')
    if int.from_bytes(raw[30:34], 'little'): bad.append('compressed (RLE)')
    if int.from_bytes(raw[22:26], 'little', signed=True) < 0: bad.append('row order is flipped')
    for t in BLANK.get(Image.open(f).size, []):
        b = rgb(t); fac = is_factory(b)
        if (a[fac] == b[fac]).all() and not is_factory(a)[~fac].any(): break
    else: return bad + ['doesn\'t match any blank template: wrong size, or the factory layer was changed']
    used = colors(a[~fac]); trim = colors(a[(b == (254, 0, 254)).all(2)]); name = lambda cs: ', '.join(YARN.get(c, str(c)) for c in cs)
    if len(trim) > 1: bad.append(f'{len(trim)} trim colors ({name(trim)}). All the trim must be one color')
    if len(used) > 4: bad.append(f'{len(used)} yarns ({name(used)}). The limit is 4')
    if any(c not in YARN for c in used): bad.append('not yarn colors: ' + name([c for c in used if c not in YARN]))
    return bad
files = sys.argv[1:] or sorted(glob.glob(os.path.join(ROOT, 'designs', '**', '*.bmp'), recursive=True)); failed = 0
for f in files:
    bad = check(f); failed += bool(bad); print('FAIL' if bad else 'OK  ', os.path.relpath(f, ROOT), *(['- ' + '; '.join(bad)] if bad else []))
print(f'{len(files) - failed} of {len(files)} files pass'); sys.exit(1 if failed else 0)
