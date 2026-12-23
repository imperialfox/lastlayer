"""The daily warm-up (Q08): every Foundation sequence against its picture and words, which three cases each kind of person
gets, newer ones more often, the same set all day, the widget on Home and Practise, LL-015's Done, tap zones and Show me
on the 3D cube, the day saved once, and the weekly count from Monday to Sunday."""
import json
from harness import READ, BAD_TEXT

SHOWN = "[...document.querySelectorAll('[data-screen]')].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed').map(e=>e.dataset.screen)"
SAVED = "JSON.parse(localStorage.getItem('lastlayer')||'{}')"
FOUNDATION = ['foundation.hands', 'foundation.cross', 'foundation.corners', 'foundation.middle', 'foundation.lastLayer']


def data(start='new', seen=(), warmups=(), **settings):
    return {'format': 1, 'settings': dict(start=start, **settings), 'seen': [{'id': i, 'date': d} for i, d in seen], 'tests': [], 'warmups': [{'date': d} for d in warmups], 'marks': []}


def clock(at):
    """A fixed starting time for the page's clock, still ticking. window.__now moves it on."""
    return "(()=>{const R=Date;window.__now=new R(%s).getTime();const t0=R.now();const now=()=>window.__now+R.now()-t0;window.Date=class extends R{constructor(...a){a.length?super(...a):super(now())}static now(){return now()}}})()" % json.dumps(at)


def shut(pg):
    """Wait for a closed page to be hidden (as in test_practise.py)."""
    pg.wait_for_function("![...document.querySelectorAll('.pk-push')].some(e=>e.classList.contains('pk-shown'))&&!document.getElementById('dock').inert")


def run(b, t):
    pg = t.page(b, data=data())

    # the Foundation sequences: each picture's moves solve it, and it's the picture the words describe
    ids = pg.evaluate("Object.values(WARMUP.STAGES).flat().map(c=>c.id)")
    t.ok(len(ids) == 30 and len(set(ids)) == 30 and not set(ids) & set(pg.evaluate("LESSONS.levels.flatMap(L=>L.stages.map(s=>s.id))")), f'30 sequences with ids of their own ({len(ids)})')
    bad = pg.evaluate("Object.values(WARMUP.OWN).flat().filter(c=>!c.solved&&CUBE.apply(WARMUP.cubeOf(c),c.from||c.alg)!==CUBE.SOLVED).map(c=>c.id)")
    t.ok(not bad, f'every picture is a cube its moves solve ({bad})')
    r = pg.evaluate("""() => { const at = (s, sq) => sq.map((i) => s[i]).join(''), C = {}; Object.values(WARMUP.OWN).flat().forEach((c) => (C[c.id] = WARMUP.cubeOf(c)));
      // the squares: 7 top front, 19 front top, 5 top right, 10 right top; 23 front right-middle, 12 right left-middle; 8, 20, 9 the front-right corner's top, front and right
      return { up: at(C['cross-up'], [7, 19]), front: at(C['cross-front'], [7, 19]), side: at(C['cross-side'], [23, 12]),
        right: at(C['corner-right'], [9]), facing: at(C['corner-front'], [20]), top: at(C['corner-up'], [8]), mr: at(C['middle-right'], [19, 7]), ml: at(C['middle-left'], [19, 7]) }; }""")
    t.ok(r == {'up': 'WG', 'front': 'GW', 'side': 'WG', 'right': 'W', 'facing': 'W', 'top': 'W', 'mr': 'GO', 'ml': 'GR'}, f'and is held as its words say ({r})')
    # nothing already solved in that stage is lost: the other pieces are home before and after
    kept = pg.evaluate("""() => { const out = []; for (const c of Object.values(WARMUP.OWN).flat()) { if (c.solved) continue; const s = WARMUP.cubeOf(c); let off = 0;
      const by = {}; CUBE.POS.forEach((p, i) => (by[p.join()] = by[p.join()] || []).push(i));
      Object.values(by).forEach((sq) => { const home = sq.map((i) => CUBE.SOLVED[i]).join(''); if (!home.includes('Y') && home.includes(c.show === 'middle' ? '' : 'W') && (c.show !== 'cross' || sq.length < 3) && sq.some((i) => s[i] !== CUBE.SOLVED[i])) off++; });
      out.push([c.id, off]); } return out; }""")
    t.ok(all(n == 1 for _, n in kept), f'only the one piece is out of place ({kept})')
    t.ok(pg.evaluate("WARMUP.masked(WARMUP.ALL['cross-up'])").count('W') == 5, 'the cross picture colours only the white edges and the centres')

    # who gets which three
    def pool(d, n=60):
        pg.evaluate("d=>{D=d}", d)
        return pg.evaluate("n=>{const s=new Set();let ok=true;for(let i=0;i<n;i++){const p=WARMUP.pick();ok=ok&&p.length===3&&new Set(p.map(c=>c.from||c.alg)).size===3;p.forEach(c=>s.add(c.id))}return [ok,[...s].sort()]}", n)
    d1 = '2026-12-01'
    beginner = ['beginner-cross', 'beginner-edges', 'beginner-place', 'beginner-twist']
    for what, d, want in (
        ('a new person gets the first moves', data(), ['hands-sexy', 'hands-sledgehammer', 'hands-sune']),
        ('after Hands and moves, the cross', data(seen=[(FOUNDATION[0], d1)]), ['cross-front', 'cross-side', 'cross-up']),
        ('after the cross, the corners, even with Hands and moves skipped', data(seen=[(FOUNDATION[1], d1)]), ['corner-front', 'corner-right', 'corner-up']),
        ('stuck on the last layer gets its four parts', data('last-layer'), beginner),
        ('"Yes" with nothing seen gets the beginner last layer', data('solver'), beginner),
        ('"Yes" with three cases seen gets those', data('solver', [('oll-sune', d1), ('oll-h', d1), ('pll-ua', d1)]), ['oll-h', 'oll-sune', 'pll-ua']),
    ):
        ok, got = pool(d)
        t.ok(ok and got == sorted(want), f'{what} ({got})')
    ok, got = pool(data(seen=[(i, d1) for i in FOUNDATION[1:3]]))
    t.ok(ok and {'middle-left', 'middle-right'} <= set(got) and set(got) - {'middle-left', 'middle-right'} <= {'corner-front', 'corner-right', 'corner-up', 'cross-front', 'cross-side', 'cross-up'},
         f'the middle layer’s two are topped up from the stages before it ({got})')
    ok, got = pool(data(seen=[(i, d1) for i in FOUNDATION] + [('intermediate.oll', d1)]), 400)
    t.ok(ok and set(beginner[1:]) <= set(got) and 'oll-bowtie' in got and 'cross-up' in got and not any(i.startswith('pll') for i in got), f'Foundation finished: anything from the stages seen, nothing unseen ({len(got)} cases)')
    n = pg.evaluate("""() => { const old = PRACTISE.setOf('oll').cases.slice(0, 5), now = PRACTISE.setOf('pll').cases.slice(0, 5);
      D.settings.start = 'solver'; D.seen = old.map((c) => ({ id: c.id, date: '2025-01-01' })).concat(now.map((c) => ({ id: c.id, date: dayOf() })));
      let a = 0, z = 0; for (let i = 0; i < 500; i++) WARMUP.pick().forEach((c) => (old.includes(c) ? a++ : z++)); return [a, z]; }""")
    t.ok(n[1] > n[0] * 3 and n[0] > 0, f'newer cases come up more often, old ones still do ({n[1]} to {n[0]})')
    pg.context.close()

    # the page and its widget, on a Wednesday (23 Dec 2026), with a warm-up done on Monday and one last Sunday
    pg = t.page(b, data=data('solver', [('oll-sune', d1), ('oll-h', d1), ('pll-ua', d1)], ['2026-12-20', '2026-12-21', '2026-12-21']), init=clock('2026-12-23T09:00:00'))
    text = lambda tab='pgHome': pg.locator(f'#{tab} [data-name="warm-up-widget"]').inner_text().split('\n')
    lines = lambda tab='pgHome': [x.strip() for x in text(tab) if x.strip()]
    t.ok(lines() == ["Today's warm-up", '3 cases · about 2 min', '1 day this week'], f'the widget says what it is and this week’s count ({lines()})')
    order = pg.evaluate("[...document.querySelectorAll('#pgHome > *')].map(e=>e.dataset.name).filter(Boolean)")
    t.ok(order[:3] == ['level-picker', 'warm-up-widget', 'solve-button'], f'between the level picker and Solve my cube (D31) ({order[:3]})')
    box = pg.locator('#pgHome [data-name="warm-up-widget"]').bounding_box()
    pg.mouse.move(box['x'] + 30, box['y'] + 30); pg.mouse.down(); pg.wait_for_timeout(900); pg.mouse.up()
    pg.wait_for_selector('[data-screen="LL-006"]')
    t.ok('done slowly' in pg.locator('[data-screen="LL-006"]').inner_text() and pg.locator('#pgWarm.pk-on').count() == 0, 'holding it explains it, and isn’t also a tap')
    pg.keyboard.press('Escape'); pg.wait_for_selector('[data-screen="LL-006"]', state='detached')
    pg.wait_for_timeout(900)
    pg.locator('#pgHome [data-name="warm-up-widget"]').press('Enter')
    t.ok('LL-015' in pg.evaluate(SHOWN), 'it opens LL-015 · Daily warm-up (with the keyboard too)')

    part = lambda n: pg.locator(f'#pgWarm [data-name="{n}"]')
    names = pg.evaluate("WARMUP.W.cases.map(c=>c.name)")
    bars = lambda: pg.evaluate("[...document.querySelectorAll('#pgWarm .ll-prog > *')].map(e=>e.style.getPropertyValue('--pk-v')).join()")
    t.ok(part('case-pill').inner_text() == 'Case 1 of 3' and part('case-name').inner_text() == names[0] and bars() == '0,0,0', 'case 1 of 3, named, no bar filled')
    mv = pg.evaluate("[[...document.querySelectorAll('#pgWarm .ll-moves > span')].map(e=>e.firstChild.textContent).join(' '),[...document.querySelectorAll('#pgWarm .ll-moves > span')].every(e=>e.querySelector('.ll-finger')),WARMUP.W.cases[0].alg]")
    t.ok(mv[0] == mv[2] and mv[1], 'its moves show at once, each with its finger (D41)')
    t.ok(part('case-picture').is_visible() and not part('cube-area').is_visible(), 'a last layer case is drawn from above')

    # tap zones (D32): right half next, left half back; nothing on the button, nothing before the first
    pg.mouse.click(300, 200)
    t.ok(part('case-pill').inner_text() == 'Case 2 of 3' and bars() == '100,0,0', 'a tap on the right half is the next case')
    pg.mouse.click(60, 200); pg.mouse.click(60, 200)
    t.ok(part('case-pill').inner_text() == 'Case 1 of 3', 'the left half goes back, and stops at the first')
    pg.click('#pgWarm [data-act="done"]')
    t.ok(part('case-pill').inner_text() == 'Case 2 of 3', 'Done goes on to the next, once')

    # Show me on the 3D cube: the guided step on this case, then back here
    seen = pg.evaluate("JSON.stringify(D.seen)")
    pg.click('#pgWarm [data-do="show"]')
    t.ok(pg.evaluate("[...document.querySelectorAll('.pk-push.pk-on')].map(e=>e.dataset.screen).join()") == 'LL-015,LL-009', 'Show me opens the guided step over the warm-up')
    t.ok(pg.locator('#pgStep [data-name="stage-pill"]').inner_text() == 'Daily warm-up' and pg.locator('#pgStep [data-name="stage-title"]').inner_text() == names[1], 'with the case’s name')
    for _ in range(pg.evaluate("SOLVE.G.steps[0].moves.length")): pg.click('#pgStep [data-act="next"]')
    t.ok(pg.evaluate("SOLVE.G.view.s===CUBE.SOLVED") and 'This case is complete' in pg.locator('#pgStep [data-name="move-words"]').inner_text(), 'its moves solve the cube shown')
    t.ok(pg.evaluate("JSON.stringify(D.seen)") == seen, 'and mark nothing Seen')
    pg.click('#pgStep [data-act="next"]'); pg.wait_for_function("!document.getElementById('pgStep').classList.contains('pk-shown')")
    t.ok(pg.evaluate("[...document.querySelectorAll('.pk-push.pk-on')].map(e=>e.dataset.screen).join()") == 'LL-015' and part('case-pill').inner_text() == 'Case 2 of 3', 'Done there comes back to the same case')

    # leaving partway counts nothing; the same three are there when it opens again, and after a reload
    pg.click('#pgWarm [data-pop]'); shut(pg)
    t.ok(len(pg.evaluate(SAVED)['warmups']) == 3 and lines()[1] == '3 cases · about 2 min', 'leaving partway doesn’t count the day')
    pg.evaluate("D.seen.push({id:'pll-h',date:dayOf()},{id:'pll-z',date:dayOf()});save()")
    pg.reload(); pg.wait_for_function("READY&&!document.getElementById('splash')")
    pg.click('#dock [data-tab="practise"]')
    t.ok(lines('pgPractise') == ["Today's warm-up", '3 cases · about 2 min', '1 day this week'], 'the widget is at the top of Practise too')
    pg.click('#pgPractise [data-name="warm-up-widget"]')
    t.ok(pg.evaluate("WARMUP.W.cases.map(c=>c.name)") == names, 'the same three cases all day, through a reload')

    # finishing: back to where it was opened, the day saved once
    for _ in range(3): pg.click('#pgWarm [data-act="done"]')
    shut(pg)
    t.ok(pg.evaluate(SHOWN) == ['LL-010'] and lines('pgPractise') == ["Today's warm-up", 'Done today', '2 days this week'], f'the last Done goes back and counts the day ({lines("pgPractise")})')
    t.ok(pg.evaluate(SAVED)['warmups'][-1] == {'date': '2026-12-23'}, 'the day is saved')
    pg.click('#pgPractise [data-name="warm-up-widget"]')
    for _ in range(3): pg.click('#pgWarm [data-act="done"]')
    shut(pg)
    t.ok(len(pg.evaluate(SAVED)['warmups']) == 4 and lines('pgPractise')[2] == '2 days this week', 'doing it again the same day counts once')
    t.ok(not pg.evaluate(BAD_TEXT), 'no undefined, NaN or null on screen')

    # left open overnight, the widget is ready again when the app comes back; Monday starts a new week
    pg.evaluate("(()=>{window.__now+=864e5;document.dispatchEvent(new Event('visibilitychange'))})()")
    t.ok(lines('pgPractise')[1:] == ['3 cases · about 2 min', '2 days this week'], f'the next day it’s ready again ({lines("pgPractise")})')
    pg.evaluate("(()=>{window.__now+=4*864e5;document.dispatchEvent(new Event('visibilitychange'))})()")
    t.ok(pg.evaluate("dayOf()") == '2026-12-28' and lines('pgPractise')[2] == 'Not done yet this week', 'and on Monday the week starts again')
    pg.evaluate("D.settings.warmup={date:dayOf(),cases:['gone','oll-h','toString']}")
    t.ok(pg.evaluate("WARMUP.today().every(c=>c&&c.alg)") and pg.evaluate("D.settings.warmup.cases.length") == 3, 'a saved set it doesn’t know is picked again')
    pg.context.close()

    # before the last layer the case is a small 3D cube
    pg = t.page(b, data=data(seen=[(i, d1) for i in FOUNDATION[:2]]))
    pg.click('#pgHome [data-name="warm-up-widget"]')
    t.ok(pg.locator('#pgWarm [data-name="cube-area"]').is_visible() and not pg.locator('#pgWarm [data-name="case-picture"]').is_visible(), 'a corner case shows on the 3D cube')
    t.ok(pg.locator('#pgWarm [data-name="case-text"]').inner_text().startswith('Hold the corner above its place'), 'and says how to hold it')
    t.shot(pg, 'corner')
    pg.context.close()
