"""Practise (Q06): every picture against its moves, no two alike in a set, the Practise tab (LL-010), a set run through
every case before repeating, Show the moves with a finger under every move, Next case, and Seen marks through a reload."""
import json
from harness import READ, BAD_TEXT

EMPTY = {'format': 1, 'settings': {'start': 'new'}, 'seen': [], 'tests': [], 'warmups': []}
SHOWN = "[...document.querySelectorAll('[data-screen]')].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed').map(e=>e.dataset.screen)"
NOW = "PRACTISE.P.order[PRACTISE.P.at].id"
SEEN = "k=>JSON.parse(localStorage.getItem(k)||'{}').seen.map(r=>r.id)"


def run(b, t):
    pg = t.page(b, data=EMPTY)

    # the sets hold every case, with ids that are permanent and never clash with a lesson stage's
    got = pg.evaluate("PRACTISE.SETS.map(s=>[s.id,s.cases.length])")
    t.ok(got == [['beginner', 4], ['oll', 9], ['pll', 6]], f'three sets of 4, 9 and 6 cases ({got})')
    ids = pg.evaluate("PRACTISE.SETS.flatMap(s=>s.cases.map(c=>c.id))")
    want = ['beginner-cross', 'beginner-edges', 'beginner-place', 'beginner-twist'] + pg.evaluate("ALGS.oll.concat(ALGS.pll).map(c=>c.id)")
    t.ok(ids == want and len(set(ids)) == 19, 'case ids are the ones saved as Seen, each used once')

    # what each picture shows is what its moves solve: the goal isn't there before them, and is after
    bad = pg.evaluate("""() => { const G = CUBE.goals, F = ALGS.foundation, bad = [];
      const goal = { 'beginner-cross': 'topCross', 'beginner-edges': 'topEdges', 'beginner-place': 'cornersPlaced', 'beginner-twist': 'solved' };
      ALGS.oll.forEach((c) => (goal[c.id] = c.look === 1 ? 'topCross' : 'topFace'));
      ALGS.pll.forEach((c) => (goal[c.id] = c.look === 1 ? 'cornersMatched' : 'solved'));
      PRACTISE.SETS.forEach((s) => s.cases.forEach((c) => { const from = PRACTISE.cubeOf(c), to = CUBE.apply(from, c.from || c.alg), g = G[goal[c.id]];
        if (g(from) || !g(to)) bad.push(c.id); }));
      return bad; }""")
    t.ok(not bad, f'every picture is a cube its moves take to the goal ({bad})')
    pics = pg.evaluate("PRACTISE.SETS.map(s=>s.cases.map(c=>PRACTISE.picture(c)))")
    t.ok(all(len(set(s)) == len(s) for s in pics), 'no two cases in a set look alike')
    # nor when the top is turned another way: a case can't be mistaken for another seen from another side
    turned = pg.evaluate("""() => { const out = [], at = CUBE_CHECK.LL_SQUARES;
      PRACTISE.SETS.slice(1).forEach((s) => { const keys = s.cases.map((c) => new Set(['', 'y', 'y2', "y'"].map((y) => { const S = CUBE.apply(PRACTISE.cubeOf(c), y);
          const show = PRACTISE.KINDS[c.kind].show; const names = {}; let n = 0;
          return at.map((i, k) => (show(k, S[i]) ? (S[i] === 'Y' ? 'Y' : (names[S[i]] = names[S[i]] || ++n)) : '.')).join(''); })));
        keys.forEach((a, i) => keys.forEach((b, j) => { if (i < j && [...a].some((x) => b.has(x))) out.push(s.cases[i].id + '=' + s.cases[j].id); })); });
      return out; }""")
    t.ok(not turned, f'nor from any other side, whatever the colours ({turned})')
    t.ok(pg.evaluate("PRACTISE.picture(PRACTISE.setOf('pll').cases[2]).slice(9)") == 'GOGOROBBBRGR', 'a PLL case shows the top row of each side')

    # what the beginner method's words say
    r = pg.evaluate("""() => { const F = ALGS.foundation, top = (s) => [1, 3, 5, 7].filter((i) => s[i] === 'Y').join();
      const inv = (a) => CUBE.apply(CUBE.SOLVED, CUBE.invert(a)), sq = CUBE_CHECK.LL_SQUARES;
      const L = inv(F.yellowCross + ' ' + F.yellowCross), D = CUBE.apply(CUBE.SOLVED, "F R U R' U' F' f R U R' U' f'");
      const e = inv(F.lineUpEdges + ' U'), p = inv(F.placeCorners), tw = inv(F.twistCorner + ' ' + F.twistCorner);
      const fr = inv("D' R' D R D' R' D R");
      return { l: top(L), dot: top(D), afterDot: top(CUBE.apply(D, F.yellowCross)), match: [e[46], e[10], e[19], e[37]].join(''), stays: p[8] + p[20] + p[9], right: tw[9], front: fr[20] }; }""")
    t.ok(r['l'] == '1,3', f'the yellow cross twice starts from an L at the back left ({r["l"]})')
    t.ok(r['dot'] == '' and len(r['afterDot']) == 3, f'and once from neither gives two edges to look at again ({r["afterDot"]})')
    t.ok(r['match'][:2] == 'BO' and r['match'][2:] == 'RG', f'line up edges: the back and right match, the front and left are swapped ({r["match"]})')
    t.ok(r['stays'] == 'YGO', 'place corners: the front-right corner is in its place')
    t.ok(r['right'] == 'Y' and r['front'] == 'Y', "twist corners: yellow on the right, or on the front for D' R' D R twice")

    # LL-010 · the Practise tab
    t.ok(pg.evaluate("[...document.querySelectorAll('#dock .pk-tab')].map(e=>e.innerText.trim())") == ['Solve', 'Learn', 'Practise', 'Algorithms'], 'the tab bar has its four tabs')
    pg.click('#dock [data-tab="practise"]')
    t.ok(pg.evaluate(SHOWN) == ['LL-010'], f'the Practise tab shows LL-010 only ({pg.evaluate(SHOWN)})')
    subs = lambda: pg.evaluate("[...document.querySelectorAll('#pgPractise .ll-widget')].map(e=>e.querySelector('.ll-wname').innerText+': '+e.querySelector('.ll-wsub').innerText)")
    t.ok(subs() == ['Beginner last layer: 4 parts', '2-look OLL: 9 cases', '2-look PLL: 6 cases'], f'with its three sets ({subs()})')
    box = pg.locator('#pgPractise [data-set="oll"]').bounding_box()
    pg.mouse.move(box['x'] + 30, box['y'] + 30); pg.mouse.down(); pg.wait_for_timeout(900); pg.mouse.up()
    pg.wait_for_selector('[data-screen="LL-006"]')
    t.ok('nine cases' in pg.locator('[data-screen="LL-006"]').inner_text() and pg.locator('#pgCase.pk-on').count() == 0, 'holding a set explains it, and isn’t also a tap')
    pg.keyboard.press('Escape'); pg.wait_for_selector('[data-screen="LL-006"]', state='detached')

    # LL-011 · a case: the picture first, then its name and moves
    pg.wait_for_timeout(900)  # a tap straight after a hold is ignored (js/app.js)
    pg.locator('#pgPractise [data-set="oll"]').press('Enter')
    t.ok('LL-011' in pg.evaluate(SHOWN), 'a set opens LL-011 · Practise a case (with the keyboard too)')
    pill = lambda: pg.locator('#pgCase [data-name="set-pill"]').inner_text()
    t.ok(pill() == '2-look OLL · 1 of 9', f'the pill says the set and the case ({pill()})')
    first = pg.evaluate(NOW)
    drawn = pg.evaluate("[...document.querySelectorAll('#pgCase .ll-casepic i')].map(e=>e.dataset.c==='n'?'.':e.dataset.c.toUpperCase()).join('')")
    t.ok(drawn == pg.evaluate("PRACTISE.picture(PRACTISE.P.order[0])"), 'the picture on screen is the case’s')
    t.ok(pg.locator('#pgCase [data-name="answer"]').inner_text() == '' and pg.evaluate("D.seen.length") == 0, 'no name, moves or Seen mark yet')
    pg.click('#pgCase [data-do="show"]')
    alg = pg.evaluate("ALGS.oll.find(c=>c.id===%s)" % json.dumps(first))
    t.ok(pg.locator('#pgCase [data-name="case-name"]').inner_text() == alg['name'], f'Show the moves names it ({alg["name"]})')
    mv = pg.evaluate("[...document.querySelectorAll('#pgCase .ll-moves > span')].map(e=>[e.firstChild.textContent,!!e.querySelector('.ll-finger')])")
    t.ok(' '.join(m[0] for m in mv) == alg['alg'] and all(m[1] for m in mv), 'and shows its moves, each with its finger (D41)')
    t.ok(not pg.locator('#pgCase [data-do="show"]').is_visible(), 'and the button goes')
    t.ok(pg.evaluate(SEEN, 'lastlayer') == [first], 'the case is saved as Seen')

    # every case once, then a new round that doesn't start with the last one
    ids = [first]
    for _ in range(8):
        pg.click('#pgCase [data-do="next"]'); ids.append(pg.evaluate(NOW))
        t.ok(pg.locator('#pgCase [data-name="case-name"]').inner_text() == 'Which case is this?' and pg.locator('#pgCase .ll-moves').count() == 0, f'{pill()}: the next case hides its moves')
    t.ok(sorted(ids) == sorted(pg.evaluate("ALGS.oll.map(c=>c.id)")), 'a set goes through every case once')
    pg.click('#pgCase [data-do="next"]')
    t.ok(pill() == '2-look OLL · 1 of 9' and pg.evaluate(NOW) != ids[-1], 'then starts again, not with the case just done')
    t.ok('All 9 done' in pg.locator('.pk-toast').last.inner_text(), 'and says so')
    t.ok(sorted(pg.evaluate(SEEN, 'lastlayer')) == sorted(ids), 'going on to the next case marks it Seen too, each once')
    again = pg.evaluate("(()=>{for(let i=0;i<300;i++){const last=PRACTISE.P.order[8];PRACTISE.P.at=8;document.querySelector('#pgCase [data-do=next]').click();if(PRACTISE.P.order[0]===last)return i}return -1})()")
    t.ok(again == -1, 'in 300 rounds, never the same case twice running')
    pg.evaluate("Parts.closeAll()")
    pg.click('#pgCase [data-pop]'); pg.wait_for_function("!document.querySelector('.pk-push.pk-on')")
    t.ok(subs()[1] == '2-look OLL: 9 of 9 seen', f'the set counts them ({subs()[1]})')
    # the kit hides a closed page a moment after it has slid away, so wait for that rather than read it at once
    try: pg.wait_for_function("document.getElementById('pgCase').offsetParent===null&&!document.getElementById('pgCase').classList.contains('pk-shown')&&!document.getElementById('dock').inert", timeout=5000)
    except Exception: pass
    t.ok(pg.evaluate(SHOWN) == ['LL-010'], f'Back returns to Practise, with the tab bar ({pg.evaluate(SHOWN)})')

    # the beginner sequences say how to use them, and every case draws with its moves
    pg.click('#pgPractise [data-set="beginner"]')
    texts = []
    for _ in range(4):
        pg.click('#pgCase [data-do="show"]'); texts.append(pg.locator('#pgCase [data-name="case-text"]').inner_text())
        t.ok(not pg.evaluate(BAD_TEXT), 'no undefined, NaN or null on screen')
        pg.click('#pgCase [data-do="next"]')
    t.ok(len(set(texts)) == 4, 'each beginner sequence says how to use it')
    pg.evaluate("Parts.closeAll()")

    # Seen survives a reload; cases not seen yet come first
    pg.evaluate("(()=>{D.seen=D.seen.filter(r=>r.id!=='oll-pi'&&r.id!=='oll-t');save()})()")
    pg.reload(); pg.wait_for_function("READY&&!document.getElementById('splash')")
    t.ok(subs()[1] == '2-look OLL: 7 of 9 seen', f'Seen counts survive a reload ({subs()[1]})')
    firsts = pg.evaluate("(()=>{const s=new Set();for(let i=0;i<40;i++){PRACTISE.open('oll');s.add(PRACTISE.P.order.slice(0,2).map(c=>c.id).sort().join())}return [...s]})()")
    t.ok(firsts == ['oll-pi,oll-t'], f'cases not seen yet come first ({firsts})')
    pg.context.close()
