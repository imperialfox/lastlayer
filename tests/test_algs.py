"""The Algorithms tab (Q11): every one of the 57 OLL, 21 PLL and 41 F2L cases there once and solved by its moves, second
ways included; the words, grips, odds and related cases worked out from them; LL-019's sets, filter and orders; LL-020's
cube, moves and mark; marks through a reload, and what Practise and the warm-up do with them."""
import json
from harness import READ, BAD_TEXT

SHOWN = "[...document.querySelectorAll('[data-screen]')].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed').map(e=>e.dataset.screen)"


def data(marks=(), **settings):
    return {'format': 1, 'settings': dict({'start': 'new', 'level': 'intermediate', 'handsCard': 'closed'}, **settings), 'seen': [], 'tests': [], 'warmups': [],
            'marks': [{'id': i, 'mark': m, 'date': '2026-12-01'} for i, m in marks]}


def shut(pg):
    pg.wait_for_function("![...document.querySelectorAll('.pk-push')].some(e=>e.classList.contains('pk-shown'))&&!document.getElementById('dock').inert")


def run(b, t):
    pg = t.page(b, data=data())

    # ---------- the cases ----------
    n = pg.evaluate("Object.fromEntries(CASES.SETS.map(s=>[s.id,s.lines.length]))")
    t.ok(n == {'foundation': 12, 'twolook': 15, 'f2l': 41, 'oll': 57, 'pll': 21}, f'five sets, with every case ({n})')
    t.ok(pg.evaluate("CASES.setOf('oll').lines.map(l=>l.n).join()===[...Array(57)].map((_,i)=>i+1).join()"), 'OLL 1 to 57')
    names = pg.evaluate("CASES.setOf('pll').lines.map(l=>l.title.replace(' perm','')).sort()")
    t.ok(names == sorted('Aa Ab E F Ga Gb Gc Gd H Ja Jb Na Nb Ra Rb T Ua Ub V Y Z'.split()), 'the 21 PLL cases by their usual names')
    # one id is one case, never two, and never a lesson stage's
    r = pg.evaluate("""() => { const by = {}, bad = []; CASES.SETS.forEach((s) => s.lines.forEach((l) => { if (by[l.c.id] && by[l.c.id] !== l.c) bad.push(l.c.id); by[l.c.id] = l.c; }));
      PRACTISE.SETS.forEach((s) => s.cases.forEach((c) => by[c.id] !== c && bad.push(c.id)));
      LESSONS.levels.forEach((L) => L.stages.forEach((s) => by[s.id] && bad.push(s.id)));
      return [bad, Object.keys(by).length]; }""")
    t.ok(r == [[], 135], f'each id is one case everywhere, and every Practise case is here ({r})')

    # every case is solved by its moves, and by its second way
    bad = pg.evaluate("""() => { const G = CUBE.goals, bad = []; const all = (s) => CASES.setOf(s).lines;
      const alts = (l) => [l.c.alg, l.alt, l.c.alt].filter(Boolean);
      all('oll').forEach((l) => { const s = PRACTISE.cubeOf(l.c); if (!G.twoLayers(s) || G.topFace(s)) bad.push(l.title + ' start'); alts(l).forEach((a) => { const e = CUBE.apply(s, a); if (!G.topFace(e) || !G.twoLayers(e)) bad.push(l.title); }); });
      all('pll').forEach((l) => { const s = PRACTISE.cubeOf(l.c); if (!G.topFace(s)) bad.push(l.title + ' start'); alts(l).forEach((a) => { const e = CUBE.apply(s, a); if (!['', 'U', 'U2', "U'"].some((u) => CUBE.isSolved(CUBE.apply(e, u)))) bad.push(l.title); }); });
      all('f2l').forEach((l) => { const s = PRACTISE.cubeOf(l.c); if (!G.cross(s) || G.twoLayers(s)) bad.push(l.title + ' start'); alts(l).forEach((a) => G.twoLayers(CUBE.apply(s, a)) || bad.push(l.title + ' ' + a)); });
      CASES.SETS.forEach((s) => s.lines.forEach((l) => { if (l.c.solved) return; if (CUBE.apply(CUBE.SOLVED, CASES.setup(l.c)) !== PRACTISE.cubeOf(l.c)) bad.push(l.title + ' setup'); }));
      return bad; }""")
    t.ok(not bad, f'every case is solved by its moves and its second way, and its set-up makes it ({bad})')
    # they are different cases: 57 and 21 kinds whichever way round, and their chances add up to every last layer but the finished one
    r = pg.evaluate("""() => ['oll', 'pll'].map((s) => { const L = CASES.setOf(s).lines; return [new Set(L.map((l) => CASES.key(s, l.c.alg))).size, L.reduce((a, l) => a + 1 / CASES.odds(l), 0)]; })""")
    t.ok(r[0][0] == 57 and r[1][0] == 21 and abs(r[0][1] - 215 / 216) < 1e-9 and abs(r[1][1] - 71 / 72) < 1e-9, f'no case is there twice, and how often they come up adds up ({r})')
    # F2L moves are the lessons' own, but for the first turn of the top
    t.ok(pg.evaluate("CASES.setOf('f2l').lines.every(l=>{const x=a=>a.replace(/^U[2']? /,'');return x(ALGS.f2l.find(c=>c.id===l.c.id).alg)===x(l.c.alg)})"), 'F2L cases use the moves the guided step teaches')
    t.ok(pg.evaluate("CASES.setOf('f2l').lines.every(l=>{const s=PRACTISE.cubeOf(l.c);return [8,20,9,26,15,29].filter(i=>s[i]==='W').length===1})"), 'with the white corner always at the front right, where the picture shows it')
    groups = pg.evaluate("CASES.groups('f2l').map(g=>g[1].length)")
    t.ok(sum(groups) == 41 and groups[0] == 4 and len(groups) == 6, f'in six groups, four of them Basic ({groups})')

    # how to spot it: never the same words for two cases of a set (the prototype had Ga and Ra alike)
    r = pg.evaluate("CASES.SETS.slice(1).map(s=>s.lines.length-new Set(s.lines.map(l=>CASES.spot(l.c))).size)")
    t.ok(r == [0, 0, 0, 0], f'every case has its own words for spotting it ({r})')
    say = lambda s, i: pg.evaluate("([s,i])=>CASES.spot(CASES.lineOf(s,i).c)", [s, i])
    t.ok('headlights on the left' in say('pll', 'full-pll-t').lower().replace('(two matching corners) ', ''), f'the T perm has headlights on the left ({say("pll", "full-pll-t")})')
    t.ok('the front left corner' in say('oll', 'oll-sune'), f'Sune is held with its yellow corner at the front left ({say("oll", "oll-sune")})')
    r = pg.evaluate("""() => { const s = PRACTISE.cubeOf(CASES.lineOf('pll', 'pll-ua').c); return [s[19], CUBE.SOLVED[10], CASES.spot(CASES.lineOf('pll', 'pll-ua').c)]; }""")
    t.ok(r[0] == r[1] and 'front belongs on the right' in r[2], f'Ua: the front edge belongs on the right ({r})')

    # the grip: from its start, with its regrips, no turn takes a wrist past one step; and it's the home grip when it can be
    r = pg.evaluate("""() => { const at = (w, h) => { const m = new RegExp(h + ' thumb (on the front|on top|underneath)', 'i').exec(w); return m ? { 'on the front': 0, 'on top': 1, underneath: -1 }[m[1]] : 0; }; const bad = [], n = { home: 0, regrip: 0 };
      const walk = (alg, g, hand) => { let ps = new Set([at(g.start, hand)]); const L = hand === 'left';
        CUBE.parse(alg).forEach((m, i) => { g.regrips.filter((x) => x.at === i && x.words.startsWith(hand)).forEach((x) => (ps = new Set([at(x.words, hand)])));
          if (!(L ? 'Ll' : 'Rr').includes(m.m)) return; const d = m.n === 2 ? [2, -2] : [(m.n === 1) !== L ? 1 : -1]; ps = new Set([...ps].flatMap((p) => d.map((x) => p + x)).filter((p) => Math.abs(p) < 2)); });
        return ps.size > 0; };
      Object.values(CASES.ALL).forEach((c) => { const g = CASES.grip(c.alg); if (!walk(c.alg, g, 'right') || !walk(c.alg, g, 'left')) bad.push(c.id); if (g.start.startsWith('Both')) n.home++; if (g.regrips.length) n.regrip++;
        if (!g.start.startsWith('Both') && !g.regrips.length && walk(c.alg, { start: '', regrips: [] }, 'right') && walk(c.alg, { start: '', regrips: [] }, 'left')) bad.push(c.id + ' home'); });
      return [bad, n]; }""")
    t.ok(not r[0], f'every starting grip and regrip works for its moves ({r})')
    t.ok(pg.evaluate("['oll-sune','oll-antisune','full-pll-t'].every(i=>{const g=CASES.grip(CASES.caseOf(i).alg);return g.start==='Both thumbs on the front'&&!g.regrips.length})"), 'Sune, Antisune and the T perm start from the home grip, with no regrip')

    # related cases
    fam = lambda s, i: pg.evaluate("([s,i])=>CASES.family(CASES.lineOf(s,i)).map(f=>f.l.title)", [s, i])
    t.ok(fam('oll', 'oll-sune') == ['OLL 26', 'OLL 26'] and fam('pll', 'full-pll-ga') == ['Gb perm', 'Gc perm'] and fam('pll', 'full-pll-t') == [], f'reverse and mirror cases ({fam("pll", "full-pll-ga")})')
    t.ok(pg.evaluate("Object.values(CASES.ALL).every(c=>[c.alg,CASES.setup(c),c.alt||''].every(a=>CUBE.parse(a).every(m=>FINGERS.tag(CUBE.print([m])))))"), 'every move has its finger (D41)')

    # ---------- LL-019 ----------
    pg.click('#dock [data-tab="algs"]')
    t.ok(pg.evaluate(SHOWN) == ['LL-019'], f'the Algorithms tab shows LL-019 only ({pg.evaluate(SHOWN)})')
    on = lambda name: pg.evaluate("n=>document.querySelector(`#pgAlgs [data-name=\"${n}\"] button.on`)?.textContent", name)
    rows = lambda: pg.locator('#pgAlgs [data-name="case-row"]').count()
    t.ok(on('set-picker') == '2-look' and rows() == 15, f'it starts on the set for your level ({on("set-picker")}, {rows()})')
    for i, (name, count) in enumerate((('Basic', 12), ('2-look', 15), ('F2L', 41), ('OLL', 57), ('PLL', 21))):
        pg.click(f'#pgAlgs [data-name="set-picker"] button >> nth={i}')
        pg.wait_for_function("n=>document.querySelector('#pgAlgs [data-name=\"set-picker\"] button.on').textContent===n", arg=name)
        t.ok(rows() == count and not pg.evaluate(BAD_TEXT), f'{name} lists {count} cases ({rows()})')
        t.ok((pg.locator('#pgAlgs [data-name="sort-picker"]').count() == 1) == (name in ('OLL', 'PLL')), f'{name}: {"three orders" if name in ("OLL", "PLL") else "one order"}')
    titles = lambda: pg.evaluate("[...document.querySelectorAll('#pgAlgs .ll-crow b')].map(e=>e.firstChild.textContent.trim())")
    pg.click('#pgAlgs [data-name="sort-picker"] button >> nth=1')
    pg.wait_for_function("document.querySelectorAll('#pgAlgs [data-name=\"group-heading\"]').length===1")
    t.ok(titles()[:3] == ['T perm', 'Ua perm', 'Ub perm'], f'PLL in learning order starts with the T perm ({titles()[:3]})')
    pg.click('#pgAlgs [data-name="sort-picker"] button >> nth=2')
    pg.wait_for_function("document.querySelector('#pgAlgs .ll-crow b').textContent.startsWith('Aa')")
    t.ok(titles()[-1] == 'Z perm', 'and by letter ends with Z')
    pg.click('#pgAlgs [data-do="notation"]')
    t.ok('LL-017' in pg.evaluate(SHOWN), 'Notation opens LL-017')
    pg.click('#pgNotation [data-pop]'); shut(pg)
    pg.click('#pgAlgs [data-do="hands"]')
    t.ok('LL-016' in pg.evaluate(SHOWN), 'Hands opens LL-016')
    pg.click('#pgHands [data-pop]'); shut(pg)

    # ---------- LL-020 ----------
    pg.click('#pgAlgs [data-id="full-pll-ga"]')
    t.ok('LL-020' in pg.evaluate(SHOWN), 'a row opens LL-020 · Case')
    part = lambda n: pg.locator(f'#pgAlg [data-name="{n}"]')
    t.ok(part('case-name').inner_text() == 'Ga perm' and '1 in 18' in part('case-odds').inner_text(), 'with its name and how often it comes up')
    mv = pg.evaluate("[...document.querySelectorAll('#pgAlg [data-name=moves] .ll-moves > span')].map(e=>e.firstChild.textContent).join(' ')")
    alg = pg.evaluate("CASES.caseOf('full-pll-ga').alg")
    t.ok(mv == alg, f'its moves ({mv})')
    t.ok(pg.locator('#pgAlg [data-name="moves"] .ll-regrip').count() == 1 and 'At the line' in part('grip').inner_text(), f'and where the grip changes ({part("grip").inner_text()})')
    pg.click('#pgAlg [data-do="step"]'); pg.click('#pgAlg [data-do="step"]')
    t.ok(pg.evaluate("LIBRARY.C.view.s===CUBE.apply(CASES.cube(LIBRARY.C.l.c),'R2 U')") and pg.locator('#pgAlg .ll-done').count() == 2, 'Step turns the cube one move at a time')
    pg.click('#pgAlg [data-do="reset"]')
    t.ok(pg.evaluate("LIBRARY.C.view.s===CASES.cube(LIBRARY.C.l.c)") and pg.locator('#pgAlg .ll-done').count() == 0, 'Reset puts the case back')
    pg.evaluate("D.settings.playSpeed='fast';MOTION.dur=()=>1")
    pg.click('#pgAlg [data-do="play"]')
    t.ok(part('play-tile').inner_text().strip() == 'Pause', 'Play turns into Pause')
    pg.wait_for_function("LIBRARY.C.at===LIBRARY.C.moves.length&&!LIBRARY.C.playing")
    t.ok(pg.evaluate("['','U','U2',\"U'\"].some(u=>CUBE.isSolved(CUBE.apply(LIBRARY.C.view.s,u)))"), 'and plays the case to the end, solved')
    pg.click('#pgAlg [data-do="play"]'); pg.click('#pgAlg [data-do="play"]')
    at = pg.evaluate("LIBRARY.C.at"); pg.wait_for_timeout(200)
    t.ok(pg.evaluate("LIBRARY.C.at") == at < 15, 'Pause stops it where it is')
    # every case draws and plays to its goal
    bad = pg.evaluate("""() => { const bad = []; CASES.SETS.forEach((s) => s.lines.forEach((l) => { LIBRARY.open(s.id, l.c.id); const p = document.getElementById('pgAlg');
        if (/undefined|NaN|null/.test(p.innerText) || !p.querySelector('[data-name=spot]').textContent) bad.push(l.title);
        (l.c.from || l.c.alg).split(' ').forEach(() => p.querySelector('[data-do=step]').click()); if (LIBRARY.C.at !== (l.c.from || l.c.alg).split(' ').length) bad.push(l.title + ' step'); }));
      return bad; }""")
    t.ok(not bad, f'every case opens and steps through ({bad})')

    # a related case opens on the same page, and Back returns to the tab
    pg.evaluate("LIBRARY.open('pll','full-pll-ga')")
    pg.locator('#pgAlg [data-name="related"] [data-id="full-pll-gb"]').click()
    t.ok(part('case-name').inner_text() == 'Gb perm' and pg.evaluate("$('pgAlg').scrollTop") == 0, 'a related case opens in its place')
    # marks
    part('mark-picker').scroll_into_view_if_needed()
    pg.click('#pgAlg [data-name="mark-picker"] button >> nth=1')
    pg.wait_for_function("D.marks.length===1")
    saved = json.loads(pg.evaluate(READ, 'lastlayer'))['marks']
    t.ok([(m['id'], m['mark']) for m in saved] == [('full-pll-gb', 'learning')], f'Learning is saved ({saved})')
    pg.click('#pgAlg [data-pop]'); shut(pg)
    t.ok(pg.locator('#pgAlgs [data-id="full-pll-gb"] .ll-mark').inner_text() == 'Learning', 'and shows on its row')
    pg.click('#pgAlgs [data-filter="learning"]')
    t.ok(titles() == ['Gb perm'] and '1' in pg.locator('#pgAlgs [data-filter="learning"]').inner_text(), 'the filter shows only those, with a count')
    pg.click('#pgAlgs [data-filter="know"]')
    t.ok(rows() == 0 and 'Open a case to mark it' in pg.locator('#pgAlgs [data-name="empty-note"]').inner_text(), 'an empty filter says so')
    t.ok(pg.evaluate("D.seen.length") == 0, 'opening cases marks nothing Seen')
    pg.context.close()

    # marks survive a reload; bad ones are dropped; one mark for a case in both 2-look and OLL; taking it off removes it
    d = data([('oll-sune', 'know'), ('f2l-12', 'learning'), ('full-oll-33', 'learning'), ('from-a-later-version', 'know')])
    d['marks'].append({'id': 'oll-h', 'mark': 'mastered', 'date': '2026-12-01'})
    pg = t.page(b, data=d)
    t.ok(pg.evaluate("[CASES.markOf('oll-sune'),CASES.markOf('oll-h'),DROPPED,D.marks.length].join()") == 'know,none,1,4', 'marks load, a bad one is dropped, and an unknown case is kept')
    t.ok(pg.evaluate("['twolook','oll'].every(s=>CASES.markOf(CASES.lineOf(s,'oll-sune').c.id)==='know')"), 'Sune has one mark in both sets')
    pg.evaluate("CASES.setMark('oll-sune','none')")
    t.ok('oll-sune' not in [m['id'] for m in json.loads(pg.evaluate(READ, 'lastlayer'))['marks']], 'Not started takes the mark off')

    # Practise has the Learning ones as a set
    pg.click('#dock [data-tab="practise"]')
    w = pg.locator('#pgPractise [data-set="learning"]')
    t.ok('2 cases' in w.inner_text(), f'Practise shows the cases you’re learning ({w.inner_text()!r})')
    w.click()
    kinds = set()
    for _ in range(2):
        solid = pg.locator('#pgCase [data-name="case-solid"]').is_visible(); flat = pg.locator('#pgCase [data-name="case-picture"]').is_visible()
        t.ok(solid != flat, 'one picture at a time'); kinds.add(solid)
        pg.click('#pgCase [data-do="show"]')
        t.ok(pg.locator('#pgCase .ll-moves').count() == 1 and not pg.evaluate(BAD_TEXT), 'with its name and moves')
        pg.click('#pgCase [data-do="next"]')
    t.ok(kinds == {True, False}, 'an F2L case is drawn from the front, an OLL one from above')
    pg.evaluate("Parts.closeAll();Parts.pop($('pgCase'))"); shut(pg)
    # and the warm-up starts with one, the same all day
    r = pg.evaluate("[...Array(40)].map(()=>WARMUP.pick().map(c=>c.id))")
    t.ok(all(p[0] in ('f2l-12', 'full-oll-33') and len(set(p)) == 3 for p in r), 'the warm-up starts with a case you’re learning')
    pg.evaluate("D.settings.warmup={date:dayOf(),cases:['f2l-12','full-oll-33','hands-sexy']};WARMUP.open()")
    t.ok(pg.evaluate("WARMUP.W.cases.map(c=>c.id).join()") == 'f2l-12,full-oll-33,hands-sexy' and pg.locator('#pgWarm [data-name="cube-area"]').is_visible(), 'kept for the day, and drawn on the cube')
    pg.context.close()
