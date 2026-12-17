"""Builds template-data.js for color-swapper.html: the trim areas of every blank template, and the yarn list.
Run again if templates or yarns change: python3 tools/make-template-data.py (needs Pillow, NumPy, SciPy)"""
import glob, json, os, re
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NARROW = {'blanket', 'pillowcase', 'tote-bag', 'unisex-zipped-bomber-jacket'}  # pixels are 0.8 as wide as they are tall
data = {}
for d in sorted(glob.glob(os.path.join(ROOT, 'templates', '*', ''))):
    p = os.path.basename(d[:-1])
    for f in sorted(glob.glob(d + '*.bmp')):
        a = np.array(Image.open(f).convert('RGB')); h, w = a.shape[:2]; i = np.arange(w * h).reshape(h, w); blue, yellow = (a == (0, 0, 254)).all(2), (a == (254, 254, 0)).all(2)
        l, _ = ndi.label((a == (254, 0, 254)).all(2)); b = []
        for k, s in enumerate(ndi.find_objects(l)): y, x = s; assert (l[s] == k + 1).all(), f; b.append((x.start, y.start, x.stop - x.start, y.stop - y.start))
        b.sort(key=lambda r: (r[1], r[0])); assert b, f
        key = f'{w}x{h}-{blue.sum()}-{yellow.sum()}-{i[blue].sum()}'; assert key not in data, f
        data[key] = dict(product=p.replace('-', ' ').capitalize(), size=os.path.splitext(os.path.basename(f))[0], narrow=p in NARROW, trim=b)
yarns = [[m[0], *map(int, m[1:])] for m in re.findall(r'(?m)^\| (.+?) \| (\d+), (\d+), (\d+) \| #', open(os.path.join(ROOT, 'knitwise-template-guide.md')).read())]; assert len(yarns) == 36
with open(os.path.join(ROOT, 'tools', 'template-data.js'), 'w') as o:
    o.write('// Made by make-template-data.py. Do not edit by hand.\nconst YARNS = ' + json.dumps(yarns) + ';\nconst TEMPLATES = {\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v)}' for k, v in data.items()) + '\n};\n')
print(len(data), 'templates,', len(yarns), 'yarns')
