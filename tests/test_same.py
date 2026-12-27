"""Q14's consistency fixes: the same button does the same thing, two places never disagree about what you've done, the
same thing has one name, and one case never contradicts another. Numbers are the review's (HANDOFF › Q14)."""
ALL = ('foundation.hands', 'foundation.cross', 'foundation.corners', 'foundation.middle')
TOP = "[...document.querySelectorAll('.pk-push.pk-on')].map(e=>e.dataset.screen).join()"


def data(seen=(), tests=(), **settings):
    return {'format': 1, 'settings': {'start': 'new', 'level': 'foundation', 'handsCard': False, **settings}, 'seen': [{'id': i, 'date': '2026-12-20'} for i in seen],
            'tests': list(tests), 'warmups': [], 'marks': []}


def test_row(level='foundation'):
    return {'id': 't1', 'date': '2026-12-20', 'level': level, 'finished': [], 'solves': [{'ms': 90000, 'scramble': 'R'}] * 5}


def run(b, t):
    # ---- a suggested lesson's Done goes back to Results, which then suggests the next one (74, 49) ----
    pg = t.page(b, data=data(ALL[:1], look=False))
    pg.evaluate("SPEED.open()")
    pg.evaluate("(()=>{const T=SPEED.T;T.level='foundation';T.solves=Array.from({length:5},()=>({ms:90000,scramble:'R'}));T.done={id:'t9',date:dayOf(),level:'foundation',finished:[],solves:T.solves};D.tests.push(T.done);SPEED.refresh()})()")
    name = lambda: pg.evaluate("document.querySelector('#pgTest [data-name=\"suggested-widget\"] .ll-wname').textContent")
    first = name()
    pg.evaluate("SOLVE.openLesson('foundation.cross')")
    t.ok(pg.evaluate(TOP).endswith('LL-009'), 'the suggested lesson opens over the results')
    pg.evaluate("()=>{const n=document.querySelector('#pgStep [data-name=\"next-move-button\"]');for(let i=0;i<400&&document.getElementById('pgStep').classList.contains('pk-on');i++)n.click()}")
    t.ok(pg.evaluate(TOP) == 'LL-014' or pg.evaluate(TOP) == 'LL-012', f'its Done goes back to where it was opened, not to the tab ({pg.evaluate(TOP)})')
    t.ok(first == 'Cross' and name() == 'Corners', f'and the suggestion moves on ({first}, then {name()})')
    pg.context.close()

    # ---- Home and Practise say the same about a finished level, in words that fit (75, 81) ----
    for seen, words in ((ALL, "You've finished Foundation."), (ALL[:1], "You've reached the end of Foundation.")):
        pg = t.page(b, data=data(seen, [test_row()]))
        pg.evaluate("SOLVE.markStage('foundation.lastLayer')")
        r = pg.evaluate("['#pgHome','#pgPractise'].map(s=>document.querySelector(s+' [data-name=\"time-widget\"]').textContent)")
        t.ok(r[0] == r[1] and words in r[0], f'both time widgets say "{words}" ({r[0]})')
        pg.context.close()

    # ---- Play on the guided step: pauses in the background, and starts the step again at its end (76, 31); speeds fold (102) ----
    pg = t.page(b)
    pg.evaluate("SOLVE.openLesson('intermediate.oll')")
    pg.click('#pgStep [data-name="play-tile"]')
    on = pg.evaluate("SOLVE.G.playing")
    pg.evaluate("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden")
    t.ok(on and not pg.evaluate("SOLVE.G.playing"), 'Play stops when the app goes to the background')
    r = pg.evaluate("""()=>{const G=SOLVE.G,n=()=>G.steps[G.k].moves.length;while(G.j<n())document.querySelector('#pgStep [data-name="next-move-button"]').click();
      const k=G.k,end=G.view.s;document.querySelector('#pgStep [data-name="play-tile"]').click();const again=[G.playing,G.k===k,G.j<=1];
      return [...again,CUBE.apply(G.start,G.steps.slice(0,k).flatMap(x=>x.moves).concat(G.steps[k].moves.slice(0,G.j)).map(m=>m.m+['','','2',"'"][m.n]).join(' '))===G.view.s,G.view.s!==end]}""")
    t.ok(r == [True] * 5, f'Play at the end of a step plays that step again, from the right cube ({r})')
    pg.click('#pgStep [data-name="speed-button"]')
    was = pg.locator('#pgStep [data-name="speed-picker"]').is_visible()
    pg.evaluate("Parts.pop($('pgStep'));SOLVE.openLesson('intermediate.oll')")
    t.ok(was and not pg.locator('#pgStep [data-name="speed-picker"]').is_visible(), 'the speeds are folded again next time')
    pg.context.close()

    # ---- a case: the speed can be seen and changed, and Step, Play and Reset all say where you are (83, 84) ----
    pg = t.page(b)
    pg.evaluate("LIBRARY.open('oll','oll-sune')")
    pg.click('#pgAlg [data-name="speed-button"]')
    pg.click('#pgAlg [data-speed="fast"]')
    pg.wait_for_function("SOLVE.speedNow().id==='fast'")
    r = pg.evaluate("[document.querySelector('#pgAlg [data-name=\"speed-button\"]').textContent,document.querySelector('#pgStep [data-name=\"speed-button\"]').textContent]")
    t.ok(r == ['Play speed · Fast'] * 2, f'one speed, shown on both pages ({r})')
    r = pg.evaluate("(()=>{const w=()=>document.querySelector('#pgAlg [data-name=\"step-words\"]').textContent,q=n=>document.querySelector(`#pgAlg [data-do=\"${n}\"]`).click();q('step');const a=w();q('reset');const b=w();q('play');return [a,b,w()]})()")
    t.ok(r[0].startswith('R · ') and r[1] == 'Back to the start.' and r[2].startswith('R · '), f'Step and Play say the move, and Reset says it went back ({r})')
    pg.context.close()

    # ---- the warm-up says Next case until the last one (77), and what its cases come from (85) ----
    pg = t.page(b)
    pg.evaluate("WARMUP.open()")
    r = []
    for _ in range(3):
        r.append(pg.locator('#pgWarm [data-name="done-button"]').inner_text())
        pg.click('#pgWarm [data-name="done-button"]')
    t.ok(r == ['Next case', 'Next case', 'Done'], f'the warm-up button says what it does ({r})')
    t.ok('learning' in pg.evaluate("WARMUP.TEXT"), 'and its explanation names all three places cases come from')
    pg.context.close()

    # ---- Enter your cube: the message uses the page's names, and goes with its ring (79, 28) ----
    pg = t.page(b)
    pg.evaluate("SOLVE.openEnter()")
    for f in range(6):
        for i in range(8):
            if (f, i) != (1, 0): pg.locator('#pgEnter .ll-sq:not(.ll-fixed)').nth(i).click()
        pg.click('#pgEnter [data-name="next-button"]')
    msg = pg.locator('#pgEnter').inner_text()
    lab = pg.evaluate("document.querySelector('#pgEnter .ll-wrong').getAttribute('aria-label')")
    t.ok('The top-left square on the green face has no colour yet.' in msg and lab == 'Top-left square, empty', f'the message and the square agree ({lab})')
    pg.locator('#pgEnter .ll-netface').nth(3).click()
    t.ok('no colour yet' not in pg.locator('#pgEnter').inner_text(), 'and looking at another face puts the message away')
    pg.context.close()

    # ---- Move drills' button stays in view on its side (80) ----
    pg = t.page(b, w=852, h=393)
    pg.evaluate("HANDS.open();document.querySelector('#pgHands [data-do=\"drills\"]').click()")
    pg.click('#pgDrills [data-name="drill-picker"] button >> nth=1')
    low = []
    for _ in range(10):
        low.append(pg.evaluate("document.querySelector('#pgDrills [data-do=\"line\"]').getBoundingClientRect().bottom"))
        if len(low) < 10: pg.evaluate("document.querySelector('#pgDrills [data-do=\"line\"]').click()")
    t.ok(max(low) <= 393, f'the drill button is on the screen for every line ({max(low):.0f} of 393)')
    pg.context.close()

    # ---- one Start here on Learn, and Algorithms follows the level until a set is picked (26, 33) ----
    here = "[...document.querySelectorAll('#pgLearn .ll-here')].map(e=>e.dataset.stage).join()"
    pg = t.page(b, data=data())
    t.ok(pg.evaluate(here) == 'foundation.hands', f'Learn says Start here once ({pg.evaluate(here)})')
    pg.evaluate("LESSONS.levels[0].stages.forEach(s=>SOLVE.markStage(s.id))")
    t.ok(pg.evaluate(here) == 'intermediate.cross', f'and moves on to the next level ({pg.evaluate(here)})')
    pick = lambda n: (pg.click(f'#pgHome .ll-levels button >> nth={n}'), pg.wait_for_function("n=>SET.level()===LESSONS.picker[n]", arg=n))
    r = [pg.evaluate("LIBRARY.A.set")]
    pick(1); r.append(pg.evaluate("LIBRARY.A.set"))
    pg.evaluate("LIBRARY.showSet('pll')")
    pick(0); r.append(pg.evaluate("LIBRARY.A.set"))
    t.ok(r == ['foundation', 'twolook', 'pll'], f'Algorithms follows the level, until a set is picked ({r})')
    pg.context.close()

    # ---- words: a repeated sequence, one name each, and nothing pointing at hidden labels (78, 57, 88, 89, 90, 37, 95) ----
    pg = t.page(b)
    r = pg.evaluate("CASES.SETS[0].lines.filter(l=>l.c.from&&/do this twice|these four/i.test(CASES.spot(l.c))).map(l=>l.c.id)")
    t.ok(not r, f'no case says "do this twice" beside moves already repeated ({r})')
    r = pg.evaluate("(()=>{const twist=CASES.lineOf('foundation','beginner-twist').c,s=CASES.cube(twist),q=a=>CUBE.apply(s,a);return q(\"R' D' R D R' D' R D\")===q(twist.from||twist.alg)})()")
    t.ok(r, 'and the moves it names twice are the moves on the page')
    t.ok(pg.evaluate("CASES.SETS[0].name===CASES.SETS[0].short&&!CASES.GROUPS.f2l.includes('Basic')"), 'the beginner set has one name, and no F2L group borrows its old one')
    r = pg.evaluate("(()=>{const n={};ALGS.ollFull.forEach(c=>(n[c.shape]=n[c.shape]||[]).push(c.group));return Object.keys(n).filter(k=>n[k].length>1&&/Stealth|chameleon|Mummy/.test(k))})()")
    t.ok(not r and pg.evaluate("ALGS.oll.find(c=>c.id==='oll-t').name===ALGS.ollFull.find(c=>c.same==='oll-t').shape"), f'no two OLL cases share a nickname that belongs to one ({r})')
    t.ok(pg.evaluate("CASES.nameOf(ALGS.oll.find(c=>c.id==='oll-t'))").startswith('OLL 24 · '), 'the learning set names every OLL case by number')
    for cid, want in (('beginner-twist', 'How to use it'), ('oll-sune', 'How to spot it')):
        pg.evaluate("i=>LIBRARY.open(i==='oll-sune'?'oll':'foundation',i)", cid)
        t.ok(want.lower() in pg.locator('#pgAlg [data-name="details"]').inner_text().lower(), f'{cid}: "{want}"')
    t.ok(pg.evaluate("[...document.querySelectorAll('.ll-widget')].every(e=>!/–/.test(e.getAttribute('aria-label')||''))"), 'VoiceOver never reads a dash (91)')
    pg.context.close()

    # ---- a wrong slot is only said of a corner that's in one (32) ----
    pg = t.page(b)
    r = pg.evaluate("""()=>{const n={wrong:0,own:0,steps:0};for(let i=0;i<150;i++){const s=CUBE.apply(CUBE.SOLVED,SCRAMBLE.random()),r=SOLVER.solve(s,'intermediate');if(!r.ok)continue;
      r.stages.flatMap(x=>x.steps).forEach(x=>{const w=x.why||x.text||'';if(/out of the wrong slot/.test(w))n.wrong++;if(/out of its slot, because/.test(w))n.own++;n.steps++})}return n}""")
    t.ok(r['wrong'] > 0 and r['own'] > 0, f'an F2L step says which it is ({r})')
    pg.context.close()
