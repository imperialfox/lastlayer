"""The parts kit: the pinned copy untouched (checksums), its version and docs beside it, the load order, the settings
with no problems and every decision's line carrying its ID, and no differences from the kit's motion (D07, D20).
Also the pinned cubejs copy against its checksums."""
import os, re, hashlib
from harness import ROOT

def sums(folder, listing):
    out = {}
    for line in open(os.path.join(ROOT, listing), encoding='utf-8'):
        if line.strip():
            h, f = line.split(); out[f] = h
    return out

def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()

def run(b, t):
    want = sums(ROOT, 'tools/parts-kit/SHA256SUMS.txt')
    t.ok(sha(os.path.join(ROOT, 'css', 'parts-kit.css')) == want.get('parts-kit.css'), 'css/parts-kit.css is the untouched kit copy')
    t.ok(sha(os.path.join(ROOT, 'js', 'parts-kit.js')) == want.get('parts-kit.js'), 'js/parts-kit.js is the untouched kit copy')
    for f in ('README.md', 'CHANGELOG.md', 'LICENSE.txt'):
        t.ok(os.path.exists(os.path.join(ROOT, 'tools', 'parts-kit', f)), f'the kit’s {f} sits beside the copy')
    log = open(os.path.join(ROOT, 'tools', 'parts-kit', 'CHANGELOG.md'), encoding='utf-8').read()
    t.ok(re.search(r'^## 1\.4\.0 ', log, re.M) is not None and log.index('## 1.4.0') == log.index('## '), 'the copy is kit 1.4.0')
    cw = sums(ROOT, 'vendor/cubejs/SHA256SUMS.txt')
    t.ok(all(sha(os.path.join(ROOT, 'vendor', 'cubejs', f)) == h for f, h in cw.items()) and len(cw) == 2, 'vendor/cubejs is the untouched 1.3.2 copy')

    html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    order = re.findall(r'src="js/([^"?]+)\?', html)
    t.ok(order.index('parts-kit.js') < order.index('parts.settings.js') < order.index('motion.js'), 'the kit loads before its settings, and both before motion.js')
    t.ok(html.index('css/parts-kit.css') < html.index('css/app.css'), 'the kit’s stylesheet loads before the app’s, so the app’s values win')

    settings = open(os.path.join(ROOT, 'js', 'parts.settings.js'), encoding='utf-8').read()
    body = settings[settings.index('Parts.settings('):]
    bare = [l.strip() for l in body.splitlines() if re.search(r':\s*[^{\s]', l) and '//' in l and not re.search(r'//.*\bD\d\d\b|kit.s default|not a decision', l)]
    t.ok(not bare, 'every commented settings line names its decision ID or says it is the kit’s default' + (': ' + '; '.join(bare) if bare else ''))

    pg = t.page(b)
    t.ok(pg.evaluate("Parts.version") == '1.4.0', 'the page runs kit 1.4.0')
    t.ok(pg.evaluate("Parts.problems.length") == 0, 'the settings have no problems' + ('' if not pg.evaluate("Parts.problems.length") else ': ' + str(pg.evaluate("Parts.problems"))))
    t.ok(pg.evaluate("JSON.stringify(Parts.differences())") in ('[]', '{}'), 'no differences from the kit’s motion (D20)')
    t.ok(pg.evaluate("Parts.own().homeHeader") is False, 'Lastlayer’s own settings pass through (D01)')
    t.ok(pg.evaluate("MOTION.speed()") == 0 and pg.evaluate("Parts.motion.speed()") == 0, 'motion off in the tests reaches the kit')
    pg.context.close()
