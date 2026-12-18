"""The screen register against the code: its shape, every ID LL-### and unique, every screen the page shows in the
register, every docs link a real heading in MAINTAINING.md or README.md, flows naming real screens. Empty at 0.1.0,
so the checks are ready for Q04's first screens."""
import os, re
from harness import ROOT

def anchors(f):
    txt = open(os.path.join(ROOT, f), encoding='utf-8').read()
    slug = lambda h: re.sub(r'[^a-z0-9 -]', '', h.strip().lower()).replace(' ', '-')
    return {slug(h) for h in re.findall(r'^#+ (.+)$', txt, re.M)}

def run(b, t):
    pg = t.page(b)
    reg = pg.evaluate("REGISTER")
    t.ok(reg['prefix'] == 'LL' and isinstance(reg['screens'], list) and isinstance(reg['flows'], list), 'the register has its prefix, screens and flows')
    ids = [s['id'] for s in reg['screens']]
    t.ok(all(re.fullmatch(r'LL-\d{3}', i) for i in ids) and len(ids) == len(set(ids)), 'every screen ID is LL-### and used once')
    t.ok(ids == sorted(ids), 'screens are listed in the order they were built')
    need = {'id', 'name', 'key', 'area', 'code', 'aliases', 'docs', 'status', 'parts'}
    t.ok(all(need <= set(s) for s in reg['screens']), 'every entry has id, name, key, area, code, aliases, docs, status and parts')
    docs = {'MAINTAINING.md': anchors('MAINTAINING.md'), 'README.md': anchors('README.md')}
    bad = [s['id'] for s in reg['screens'] if '#' not in s['docs'] or s['docs'].split('#')[1] not in docs.get(s['docs'].split('#')[0], set())]
    t.ok(not bad, 'every docs link points at a real heading' + (': ' + ', '.join(bad) if bad else ''))
    shown = pg.evaluate("[...document.querySelectorAll('[data-screen]')].map(e=>e.dataset.screen)")
    t.ok(all(s in ids for s in shown), 'every screen on the page is in the register' + (f': {shown}' if shown else ''))
    t.ok('LL-???' not in shown, 'no screen shows LL-??? (a missing entry)')
    fl = [f for f in reg['flows'] if not re.fullmatch(r'F-\d{2}', f['id']) or not all(x in ids or re.fullmatch(r'[a-z0-9-]+', x) for x in f['steps'])]
    t.ok(not fl, 'every flow is F-## and its steps are screen IDs or part names')
    # an unregistered key stamps LL-??? and warns, so a missing entry shows up
    r = pg.evaluate("(()=>{const e=document.createElement('div');SCR.mark(e,'test:missing');return e.dataset.screen})()")
    t.ok(r == 'LL-???', 'a screen missing from the register shows LL-???')
    pg.context.close()
