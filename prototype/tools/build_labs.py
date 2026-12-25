"""Puts the parts in prototype/src together into single pages that open without a server: python3 prototype/tools/build_labs.py"""
import pathlib, re
root = pathlib.Path(__file__).resolve().parents[1]; src = root / 'src'
hair = (root / 'hair_lab.html').read_text()
parts = {'css': re.search(r'<style>\n(.*?)</style>', hair, re.S)[1], 'head': re.search(r'<script id="mesh"[^>]*>(.*?)</script>', hair, re.S)[1], 'page': (src / 'clothing_lab.js').read_text(), **{n: (src / f'{n}.js').read_text() for n in ('figure', 'cloth', 'wardrobe', 'states', 'view')}}
page = (src / 'clothing_lab.html').read_text()
for name, text in parts.items():
    mark = f'/*@{name}*/'; assert page.count(mark) == 1, name; page = page.replace(mark, text)
(root / 'clothing_lab.html').write_text(page); print('clothing_lab.html', len(page) // 1024, 'KB')
