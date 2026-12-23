"""The version agrees in the app, README and CHANGELOG, every file index.html loads exists (tools/release.py), and the
newest CHANGELOG section has its Screens line."""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import release

def run(b, t):
    v, d = release.current()
    probs = release.problems()
    t.ok(not probs, f'version {v} · {d} agrees everywhere' + (': ' + '; '.join(probs) if probs else ''))
    log = open(os.path.join(ROOT, 'CHANGELOG.md'), encoding='utf-8').read()
    top = log.split('\n## ', 2)[1] if '\n## ' in log else ''
    t.ok(re.search(r'^Screens: (none|LL-\d{3}(, LL-\d{3})*)$', top, re.M) is not None, f'CHANGELOG {v} has a Screens line (IDs, or none)')
    # every font size on Apple's text style scale (44, 56 and 68 are for big numerals only), and no hex colours in rules (the parts kit's named values instead)
    css = re.sub(r'/\*.*?\*/', '', open(os.path.join(ROOT, 'css', 'app.css'), encoding='utf-8').read(), flags=re.S)
    sizes = set(int(x) for x in re.findall(r'font-size:\s*(\d+)px', css))
    t.ok(sizes <= {68, 56, 44, 34, 28, 22, 20, 17, 16, 15, 13, 12, 11}, f'every font size is on Apple’s scale ({sorted(sizes)})')
    hexes = [l.strip() for l in css.splitlines() if re.search(r'#[0-9a-fA-F]{3,8}\b', l) and not l.strip().startswith('--')]
    t.ok(not hexes, 'colours in rules are named values, not hex' + (': ' + '; '.join(hexes[:3]) if hexes else ''))
