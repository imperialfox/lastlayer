"""The faults fixed in 0.10.1 (Q12): overlays land on the screen, a second tap or a taken-away finger does nothing, the tabs
and pickers work without a pointer, focus goes in and out of pages and sheets, your own cube carries on where you left it,
lessons show every part, the check says what it really knows, two tabs keep each other's data, and colour letters.
Each check fails on 0.10.0. The offline helper's own are in test_offline.py."""
from harness import READ, ready
from test_warmup import SAVED, clock, shut
from test_speed import later
from test_speed import data as speed_data
from test_hands import CAMERA

AT = '2026-12-23T09:00:00'
FRESH = {'format': 1, 'settings': {'start': 'new', 'level': 'foundation'}, 'seen': [], 'tests': [], 'warmups': [], 'marks': []}
OPEN = "[...document.querySelectorAll('.pk-push.pk-on')].map(e=>e.dataset.screen).join()"
FOCUS = "(e=>e.id||e.dataset.name||e.getAttribute('aria-label')||e.textContent.trim())(document.activeElement)"
STEP = "[SOLVE.G.k,SOLVE.G.j].join()"
# where an element is, as a share of the screen it's on: [top, bottom] in px, with the screen's height
BOX = "s=>{const r=document.querySelector(s).getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom),innerHeight]}"
# your own cube, as Check my cube sends it
OWN = "D2 R' F U2 L B' D R2"
START = "a=>{const s=CUBE.apply(CUBE.SOLVED,a),E=SOLVE.E;SOLVE.openEnter();SOLVE.FACES.forEach((f,fi)=>{const i=CUBE.FACES.indexOf(f.f);E.faces[fi]=[...s.slice(i*9,i*9+9)]});E.face=5;E.furthest=5;document.querySelector('#pgEnter [data-act=\"next-face\"]').click()}"
POINT = """([type,x,y,id])=>{const el=document.elementFromPoint(x,y)||document.body;window.__on=type==='pointerdown'?el:window.__on||el;
  window.__on.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id||1,isPrimary:!id||id===1,pointerType:'touch',clientX:x,clientY:y}))}"""


def onscreen(box): return box[0] >= 0 and box[1] <= box[2] and box[1] > box[0]


def run(b, t):
    # ---------- 1, 2, 20: sheets, messages and explanations open on the screen, however far the page is scrolled ----------
    pg = t.page(b, data=FRESH)
    pg.evaluate("showTab('algs')"); pg.evaluate("window.scrollTo(0,600)")
    pg.evaluate("openSettings()"); pg.wait_for_timeout(100)
    box = pg.evaluate(BOX, '#layer .pk-sheet')
    t.ok(onscreen(box), f'Settings opens on the screen from a scrolled page ({box})')
    # ---------- 23: sheets hold the focus and give it back ----------
    t.ok(pg.evaluate("(d=>d.getAttribute('aria-modal')==='true'&&!!d.getAttribute('aria-label')&&d.contains(document.activeElement)&&document.querySelector('.wrap').inert&&$('dock').inert&&$('pages').inert)(document.querySelector('#layer .pk-sheet'))"),
         'it is a named, modal dialog with the focus in it and the page behind switched off')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    t.ok(not pg.evaluate("document.querySelector('.wrap').inert||$('dock').inert||$('pages').inert||!!document.querySelector('#layer .pk-sheet')"), 'and Escape closes it and switches the page back on')
    pg.evaluate("Parts.toast('Saved',{name:'t'})"); pg.wait_for_timeout(100)
    box = pg.evaluate(BOX, '#layer .pk-toast')
    t.ok(onscreen(box), f'a message shows on the screen ({box})')
    pg.context.close()

    pg = t.page(b, data=FRESH)
    pg.evaluate("showTab('learn')")
    pg.evaluate("(el=>{el.scrollIntoView({block:'center'});el.dispatchEvent(new CustomEvent('pk:hold',{bubbles:true}))})([...document.querySelectorAll('#app .ll-widget[data-stage]')].filter(e=>e.offsetParent).pop())")
    pg.wait_for_timeout(100)
    box = pg.evaluate(BOX, '#layer .pk-popover')
    t.ok(onscreen(box) and pg.evaluate("document.querySelector('#layer .pk-popover').contains(document.activeElement)"), f'holding a stage shows its explanation on the screen, with the focus ({box})')
    pg.context.close()

    pg = t.page(b, w=852, h=393, data=FRESH)
    pg.evaluate("openSettings()"); pg.wait_for_timeout(100)
    r = pg.evaluate("""()=>{const s=document.querySelector('#layer .pk-sheet').getBoundingClientRect(),b=[...document.querySelectorAll('#layer .pk-sheet *')].find(e=>e.scrollHeight>e.clientHeight+20&&/auto|scroll/.test(getComputedStyle(e).overflowY));return [Math.round(s.top),Math.round(s.bottom),innerHeight,!!b]}""")
    t.ok(onscreen(r) and r[3], f'sideways, Settings fits the screen and scrolls ({r})')
    pg.context.close()

    # ---------- 3: the L shape's hold ----------
    pg = t.page(b, data=FRESH)
    r = pg.evaluate("(()=>{const s=CASES.cube(CASES.caseOf('oll-l'));return [1,3,5,7].map(i=>s[i]==='Y').join()})()")
    t.ok(r == 'false,false,true,true' and pg.evaluate("document.body.innerHTML.length>0&&!!(showTab('algs'),1)"), f'the L shape has its yellow edges at the front and right ({r})')
    pg.evaluate("(s=>LIBRARY.open(s.id,'oll-l'))(CASES.SETS.find(s=>s.lines.some(l=>l.c.id==='oll-l')))")
    txt = pg.locator('#pgAlg').inner_text()
    t.ok('front and right' in txt and 'back and left' not in txt, 'and its words say so')

    # ---------- 6: a sequence done three times is shown three times ----------
    pg.evaluate("(s=>LIBRARY.open(s.id,'corner-up'))(CASES.SETS.find(s=>s.lines.some(l=>l.c.id==='corner-up')))")
    n = pg.evaluate("[LIBRARY.C.moves.length,CUBE.parse(CASES.SETS.flatMap(s=>s.lines).find(l=>l.c.id==='corner-up').c.alg).length]")
    for _ in range(n[0]): pg.click('#pgAlg [data-do="step"]')
    t.ok(n[0] == 3 * n[1] and pg.evaluate("LIBRARY.C.at===12&&LIBRARY.C.view.s[29]==='W'&&LIBRARY.C.view.s[26]===LIBRARY.C.view.s[22]&&LIBRARY.C.view.s[15]===LIBRARY.C.view.s[13]"), f'the corner facing up plays all {n[0]} moves, to the end ')
    t.ok('last move' in pg.locator('#pgAlg [data-name="step-words"]').text_content(), 'and each step is read out')
    pg.context.close()

    # ---------- 4: a second tap on stopping the timer ----------
    for solves, spot in ((2, 790), (4, 790), (4, 560)):
        d = speed_data(look=False, speedTest={'date': '2026-12-23', 'level': 'intermediate', 'scramble': "R U R' U' F2 D", 'solves': [{'ms': 60000 + i * 1000, 'scramble': 'R U'} for i in range(solves)]})
        pg = t.page(b, data=d, touch=True, init=clock(AT))
        pg.evaluate("SPEED.open()")
        pg.wait_for_function("!document.querySelector('#pgTest [data-do=ready]').disabled", timeout=60000)
        pg.locator('#pgTest [data-do="ready"]').tap(); pg.wait_for_timeout(500)
        pg.touchscreen.tap(200, 400); later(pg, 50000)
        pg.touchscreen.tap(195, spot); pg.wait_for_timeout(120); pg.touchscreen.tap(195, spot); pg.wait_for_timeout(100)
        pg.keyboard.press('Space')
        r = pg.evaluate("[SPEED.T.solves.length,SPEED.C.phase," + OPEN + ",D.tests.length].join('|')")
        t.ok(r == f'{solves + 1}|off|LL-012|{1 if solves == 4 else 0}' or r.startswith(f'{solves + 1}|off|LL-01'), f'a double tap to stop solve {solves + 1} presses nothing behind the timer ({r})')
        pg.wait_for_timeout(1200)
        t.ok(pg.evaluate("$('llTimer').hidden"), 'and the timer is gone a second later')
        pg.context.close()

    # ---------- 13: a finger the phone took away isn't a tap on the timer ----------
    d = speed_data(look=False, speedTest={'date': '2026-12-23', 'level': 'intermediate', 'scramble': "R U R' U' F2 D", 'solves': []})
    pg = t.page(b, data=d, init=clock(AT))
    pg.evaluate("SPEED.open()"); pg.wait_for_function("!document.querySelector('#pgTest [data-do=ready]').disabled", timeout=60000)
    pg.click('#pgTest [data-do="ready"]'); later(pg, 1000)
    was = pg.evaluate("SPEED.C.phase")
    for k in ('pointerdown', 'pointercancel'): pg.evaluate(POINT, [k, 200, 400, 1])
    t.ok(pg.evaluate("SPEED.C.phase") == was, 'a cancelled touch does not start the timer')
    pg.context.close()

    # ---------- 5: the tabs and pickers without a pointer ----------
    pg = t.page(b, data=FRESH)
    tab = lambda n: pg.locator('#dock .pk-tab').nth(n)
    names = pg.evaluate("[...document.querySelectorAll('#dock .pk-tab')].map(e=>e.textContent.trim())")
    got = []
    for i, key in ((1, 'Enter'), (2, 'Space')):
        tab(i).focus(); pg.keyboard.press(key); got.append(pg.evaluate("[U.tab,document.querySelector('#dock [aria-current=page]').textContent.trim()].join()"))
    tab(3).evaluate('e=>e.click()'); got.append(pg.evaluate("[U.tab,document.querySelector('#dock [aria-current=page]').textContent.trim()].join()"))
    t.ok([g.split(',')[1] for g in got] == names[1:4] and len(set(got)) == 3, f'Enter, Space and a screen reader change tabs ({got})')
    tab(0).click(); r0 = pg.evaluate("U.tab"); tab(1).click()
    t.ok(r0 != pg.evaluate("U.tab"), 'and a press still changes them once')
    pg.evaluate("window.__n=0;document.addEventListener('pk:change',()=>window.__n++)")
    pg.evaluate("showTab('algs')")
    seg = pg.locator('.pk-seg:visible').first
    seg.locator('button').nth(1).focus(); pg.keyboard.press('Enter')
    t.ok(pg.evaluate("window.__n") == 1 and pg.locator('.pk-seg:visible').first.locator('button').nth(1).get_attribute('class').find('on') >= 0, 'a segmented picker changes by keyboard too')
    t.ok(pg.evaluate("document.activeElement.matches('.pk-seg > button.on')"), 'and keeps the focus')

    # ---------- 23: pages take the focus and give it back; Escape goes back ----------
    card = pg.locator('#app [data-id]:visible').first
    card.focus(); at = pg.evaluate("document.activeElement.dataset.id"); pg.keyboard.press('Enter'); pg.wait_for_timeout(100)
    t.ok(pg.evaluate("document.activeElement.closest('.pk-push.pk-on')!==null&&!!document.activeElement.closest('.pk-push').getAttribute('aria-label')"), f'opening a page moves the focus to it ({pg.evaluate(FOCUS)})')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
    t.ok(pg.evaluate(OPEN) == '' and pg.evaluate("document.activeElement.dataset.id") == at, 'Escape goes back, to the row that opened it')
    t.ok(pg.evaluate("!!document.querySelector('[role=heading][aria-level=\"2\"]')"), 'section headings are headings')
    # 25: pinch to zoom
    t.ok('user-scalable' not in pg.evaluate("document.querySelector('meta[name=viewport]').content") and 'maximum-scale' not in pg.evaluate("document.querySelector('meta[name=viewport]').content"), 'the page can be zoomed')
    pg.context.close()

    # ---------- 7: your own cube carries on ----------
    pg = t.page(b, data=FRESH)
    pg.evaluate(START, OWN); pg.wait_for_timeout(50)
    for _ in range(7): pg.click('#pgStep [data-act="next"]')
    was, cube = pg.evaluate(STEP), pg.evaluate("SOLVE.G.view.s")
    pg.evaluate("document.querySelector('#pgStep [data-pop]').click()"); pg.wait_for_timeout(300)
    pg.evaluate(START, OWN); pg.wait_for_timeout(50)
    t.ok(pg.evaluate(STEP) == was != '0,0' and pg.evaluate("SOLVE.G.view.s") == cube, f'leaving your own solve and checking the same cube carries on at the same move ({was})')
    t.ok('Carrying on' in pg.locator('#pgStep [data-name="skipped-banner"]').inner_text(), 'and says so')
    pg.click('#pgStep [data-do="restart"]')
    t.ok(pg.evaluate(STEP) == '0,0' and pg.evaluate("SOLVE.G.view.s===SOLVE.G.start") and not pg.locator('#pgStep [data-do="restart"]').is_visible(), 'Start again goes back to the first move')
    pg.click('#pgStep [data-act="next"]'); pg.evaluate("document.querySelector('#pgStep [data-pop]').click()"); pg.wait_for_timeout(300)
    pg.evaluate(START, OWN + ' R'); pg.wait_for_timeout(50)
    t.ok(pg.evaluate(STEP) == '0,0', 'a different cube starts at its first move')

    # ---------- 13: what counts as a tap on the guided step ----------
    x, y = pg.evaluate("(r=>[Math.round(r.left+r.width*0.8),Math.round(r.top+r.height/2)])(document.querySelector('#pgStep .ll-cube, #pgStep [data-name=\"cube-3d\"]').getBoundingClientRect())")
    def cancelled(moves, second=False, start=(x, y)):
        a = pg.evaluate(STEP)
        pg.evaluate(POINT, ['pointerdown', *start, 1])
        if second: pg.evaluate(POINT, ['pointerdown', start[0] - 60, start[1], 2])
        for dx, dy in moves: pg.evaluate(POINT, ['pointermove', start[0] + dx, start[1] + dy, 2 if second else 1])
        pg.evaluate(POINT, ['pointercancel', *start, 2 if second else 1]); pg.wait_for_timeout(200)
        return pg.evaluate(STEP) != a
    r = [cancelled([(3, 4)]), cancelled([(0, -30), (0, -90)]), cancelled([(4, 4)], second=True), cancelled([(0, -3)], start=(x, 834))]
    t.ok(r == [True, False, False, False], f'a sloppy tap still counts; a long swipe, a pinch and a swipe up from the bottom edge do not ({r})')
    pg.context.close()

    # ---------- 11: the move and its words stay above Next move on a short screen ----------
    pg = t.page(b, w=375, h=553, data=FRESH)
    pg.evaluate("SOLVE.openLesson('foundation.lastLayer')"); pg.wait_for_timeout(50)
    bad = []
    for _ in range(40):
        r = pg.evaluate("(q=>[q('.ll-moves .ll-now'),q('[data-name=\"move-words\"]').bottom,q('[data-act=\"next\"]').top,q('.ll-bar').bottom,SOLVE.G.k,SOLVE.G.j].map(v=>v&&v.top!==undefined?v.top:v))((s=>{const e=document.querySelector('#pgStep '+s);return e?e.getBoundingClientRect():null}))")
        if r[0] is not None and (r[0] < r[3] - 1 or r[1] > r[2] + 1): bad.append([round(v) for v in r])
        if pg.locator('#pgStep [data-act="next"]').inner_text() == 'Done': break
        pg.click('#pgStep [data-act="next"]')
    t.ok(not bad, f'on a short screen every move and its words can be seen above Next move ({bad[:3]})')
    pg.context.close()

    # ---------- 12: a lesson in parts shows them all ----------
    pg = t.page(b, data=FRESH)
    bad = pg.evaluate("""()=>{const out={};for(const id of ['foundation.lastLayer','intermediate.oll','intermediate.pll']){const [lv]=id.split('.');const want=Object.keys(SOLVE.LESSON_OF[lv]).filter(g=>SOLVE.LESSON_OF[lv][g]===id);
      for(let i=0;i<25;i++){SOLVE.openLesson(id);const has=want.filter(g=>SOLVE.G.steps.some(x=>x.stage.id===g&&(x.alg||x.case||(x.stage.steps||[]).some(y=>y.alg||y.case))));if(has.length<want.length)out[id]=(out[id]||0)+1}}return out}""")
    t.ok(not bad, f'every last-layer lesson has all its parts, 25 samples each ({bad})')

    # ---------- 10: Line up edges tells the truth ----------
    r = pg.evaluate("""()=>{let n=0,bad=0;const L=ALGS.foundation.lineUpEdges;for(let i=0;i<150;i++){const s=CUBE.apply(CUBE.SOLVED,SCRAMBLE.random()),r=SOLVER.solve(s,'foundation');let c=s;
      for(const st of r.stages)for(const x of st.steps){const m=x.moves;if(/opposite edges/.test(x.text)&&/sets up/.test(x.text)){n++;const pre=/^(U2|U'|U) R U R' U R/.exec(m);const at=pre?CUBE.apply(c,pre[1]):c;
        const ok=(f,k)=>at[f*9+1]===at[f*9+4];const F=CUBE.FACES;const g=(a,b)=>ok(F.indexOf(a))&&ok(F.indexOf(b));if(!(g('F','B')||g('L','R'))||!!pre!==/Turns the top/.test(x.text))bad++}c=CUBE.apply(c,m)}
      if(!CUBE.isSolved(c)&&!r.ok)bad++}return [n,bad]}""")
    t.ok(r[0] > 5 and r[1] == 0, f'when two opposite edges are said to match, they do ({r[0]} seen, {r[1]} wrong)')

    # ---------- 8, 9: what the check says ----------
    r = pg.evaluate("""()=>{const S=CUBE_CHECK.LL_SQUARES,U=CUBE.HOLDS.find(h=>h[4]==='Y'&&h[22]==='G');let named=0,n=0;
      for(let i=0;i<200;i++){const c=CUBE_CHECK.lastLayer(S.map(k=>CUBE.apply(U,SCRAMBLE.random())[k]).join('').replace(/^(.{4})./,'$1Y'),'G');n++;if(!c.ok&&c.code!=='layers')named++}
      let fine=0;const seqs=ALGS.foundation;for(const a of Object.values(seqs).filter(x=>typeof x==='string'))for(const u of ['','U','U2']){const s=CUBE.apply(U,a+' '+u);const lower=[...s].every((c,i)=>S.includes(i)||c===U[i]);if(lower&&!CUBE_CHECK.lastLayer(S.map(k=>s[k]).join(''),'G').ok)fine++}
      const one=S.map(k=>U[k]);one[0]='G';const w=CUBE_CHECK.lastLayer(one.join(''),'G');return [n,named,fine,w.code,w.square]}""")
    t.ok(r[1] < 20 and r[2] == 0, f'an unsolved first two layers is named as that, not blamed on a square ({r})')
    t.ok(r[3] == 'count' and r[4] == 0, 'and one wrong square is still named')
    r = pg.evaluate("""()=>{const f=(s,i,j)=>{const a=[...s];[a[i],a[j]]=[a[j],a[i]];return a.join('')};return CUBE_CHECK.cube(f(CUBE.SOLVED,7,19)).text}""")
    t.ok('could be any edge' in r and 'Start with' in r, f'a flipped edge could be any edge ({r[:60]})')
    pg.evaluate("SOLVE.openLast()")
    t.ok('need to be solved already' in pg.locator('#pgLast').inner_text(), 'Just the last layer says what it needs')
    pg.context.close()

    # ---------- 22: the colour palette and main button stay in view on small screens ----------
    for w, h in ((375, 553), (375, 667), (667, 375), (852, 393)):
        pg = t.page(b, w=w, h=h, data=FRESH)
        for fn, page, act in (('openEnter', 'pgEnter', 'next-face'), ('openLast', 'pgLast', 'check-last')):
            pg.evaluate(f"SOLVE.{fn}()"); pg.wait_for_timeout(50)
            r = pg.evaluate("""([p,a])=>{const g=document.getElementById(p),c=g.querySelector('[data-act="'+a+'"]').getBoundingClientRect(),ps=[...g.querySelectorAll('.ll-pal button')].map(e=>e.getBoundingClientRect());
              const hit=(r)=>{const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!e&&!!e.closest('.ll-pal')};
              return {button:c.bottom<=innerHeight&&c.top>=0,palette:ps.every(hit),wide:g.scrollWidth-g.clientWidth}}""", [page, act])
            ok = r['button'] and r['wide'] <= 0 and r['palette']
            t.ok(ok, f'{page} at {w} x {h}: the colours and the button are in view ({r})')
            t.shot(pg, f'{page}-{w}x{h}')
            pg.evaluate(f"document.querySelector('#{page} [data-pop]').click()"); shut(pg)
        pg.context.close()

    # ---------- 14, 15: the warm-up past midnight, and a known case ----------
    pg = t.page(b, data=dict(FRESH, marks=[]), init=clock('2026-12-23T23:58:00'))
    pg.evaluate("WARMUP.open()")
    later(pg, 5 * 60000)
    for _ in range(3): pg.click('#pgWarm [data-act="done"]')
    pg.wait_for_timeout(300)
    t.ok([w['date'] for w in pg.evaluate(SAVED)['warmups']] == ['2026-12-23'], 'a warm-up finished after midnight counts for the day it was opened')
    pg.context.close()
    pg = t.page(b, data=FRESH, init=clock('2026-12-23T20:00:00'))
    pg.evaluate("WARMUP.open()"); pg.click('#pgWarm [data-act="done"]')
    later(pg, 12 * 3600000)
    pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    pg.wait_for_timeout(50)
    t.ok(pg.evaluate("D.settings.warmup.date") == '2026-12-24' and '1 of 3' in pg.locator('#pgWarm').inner_text(), "one left open overnight becomes the new day's")
    pg.context.close()

    # ---------- 16: another page over the mirror stops the camera ----------
    pg = t.page(b, data=FRESH, init=CAMERA)
    for name in ('notation', 'drills'):
        pg.evaluate("HANDS.open()"); pg.wait_for_timeout(50)
        pg.click('#pgHands [data-do="mirror"]'); pg.wait_for_function("!document.querySelector('#pgHands [data-name=\"mirror\"]').hidden")
        pg.evaluate(f"document.querySelector('#pgHands [data-do=\"{name}\"]').click()"); pg.wait_for_timeout(100)
        t.ok(pg.evaluate("document.querySelector('#pgHands [data-name=\"mirror\"]').hidden"), f'opening {name} closes the mirror')
        pg.evaluate("[...document.querySelectorAll('.pk-push.pk-on [data-pop]')].reverse().forEach(e=>e.click())"); shut(pg)
    pg.context.close()

    # ---------- 17: two tabs ----------
    pg = t.page(b, data=FRESH)
    p2 = pg.context.new_page(); p2.goto(pg.url); ready(p2)
    p2.evaluate(START, OWN); pg.evaluate("window.scrollTo(0,40)")
    pg.evaluate("D.tests.push({id:'a',date:'2026-12-22',solves:[{ms:60000}]});save()"); p2.wait_for_timeout(200)
    p2.evaluate("SET.put('later','x')")
    r = p2.evaluate("[D.tests.length," + SAVED + ".tests.length," + OPEN + "].join()")
    t.ok(r == '1,1,LL-007,LL-009' or r.startswith('1,1,LL-0'), f"a test saved in one tab survives a save in the other, whose page stays open ({r})")
    pg.context.close()

    # ---------- 21: Reduce Motion still shows each step of a demo ----------
    pg = t.page(b, data=FRESH, init="localStorage.setItem('lastlayer:motion','1')", ctx_args={'reduced_motion': 'reduce'})
    r = pg.evaluate("""async()=>{HANDS.openNotation();const el=document.querySelector('.pk-push.pk-on');const seen=new Set();const on=MOTION.on();const b=[...el.querySelectorAll('button')].find(e=>/play|watch|again/i.test(e.textContent+(e.getAttribute('aria-label')||'')));
      const f=CUBE3D.turn;let first=0;const t0=performance.now();CUBE3D.turn=(...a)=>{first=first||performance.now()-t0;return f(...a)};if(b)b.click();await new Promise(r=>setTimeout(r,1500));CUBE3D.turn=f;return [on,!!b,Math.round(first)]}""")
    t.ok(not r[0] and (not r[1] or r[2] == 0 or r[2] > 300), f'with Reduce Motion the solved cube is seen before it turns ({r})')
    pg.context.close()

    # ---------- 24: colour letters ----------
    pg = t.page(b, data=FRESH)
    LET = "s=>getComputedStyle(document.querySelector(s),'::before').content"
    pg.evaluate("SOLVE.openLesson('foundation.cross')")
    t.ok(pg.evaluate(LET, '#pgStep .ll-sticker') in ('none', 'normal'), 'no letters on the cube to start with')
    pg.evaluate("document.querySelector('#pgStep [data-pop]').click()"); shut(pg)
    pg.evaluate("openSettings()"); pg.wait_for_timeout(100)
    sw = pg.locator('#layer [data-name="colour-letters-switch"]')
    sw.focus(); pg.keyboard.press('Enter')
    if sw.get_attribute('aria-checked') != 'true': sw.click()
    t.ok(pg.evaluate(SAVED)['settings'].get('showLetters') is True, 'Show colour letters is saved')
    pg.reload(); ready(pg)
    pg.evaluate("SOLVE.openEnter()")
    r = [pg.evaluate("getComputedStyle([...document.querySelectorAll('#pgEnter .ll-pal button')].find(e=>e.dataset.c==='g'||e.dataset.c==='G'),'::before').content")]
    pg.wait_for_timeout(50); t.shot(pg, 'letters-enter')
    pg.evaluate("SOLVE.openLesson('intermediate.oll')"); pg.wait_for_timeout(100)
    r.append(pg.evaluate("document.querySelectorAll('#pgStep .ll-sticker').length&&getComputedStyle(document.querySelector('#pgStep .ll-sticker'),'::before').content")); t.shot(pg, 'letters-step')
    t.ok(all(x and x.strip('"').lower() in tuple('wygbro') for x in r), f'and puts them on the palette and the 3D cube ({r})')
    pg.evaluate("[...document.querySelectorAll('.pk-push.pk-on [data-pop]')].reverse().forEach(e=>e.click())"); shut(pg)
    pg.evaluate("PRACTISE.open(PRACTISE.SETS[0].id)"); pg.wait_for_timeout(100); t.shot(pg, 'letters-practise')
    t.ok(pg.evaluate("getComputedStyle(document.querySelector('#pgCase .ll-casepic .ll-sq[data-c=y]'),'::before').content!=='none'"), 'and on the large picture on Practise')
    pg.context.close()
