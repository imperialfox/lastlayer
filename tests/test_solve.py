"""Q05's screens: Enter your cube (LL-007), Just the last layer (LL-008) and the guided step (LL-009), with the 3D cube,
the tap zones, Play, lessons on a sample cube and Seen marks. A cube tapped in square by square is walked to solved,
an impossible one names and marks its square, and every move's turn on the 3D cube lands where CUBE says."""
import json
import re
from harness import READ, BAD_TEXT

OPEN = "[...document.querySelectorAll('.pk-push.pk-on')].map(e=>e.dataset.screen).join()"
FRESH = {'format': 1, 'settings': {'start': 'new'}, 'seen': [], 'tests': [], 'warmups': []}
SCRAMBLE = "D2 R' F U2 L B' D R2 U' F2 B L' U R D'"
# put a cube string straight into Enter your cube's faces (the UI path is tested once, square by square)
FILL = """s=>{const E=SOLVE.E;SOLVE.FACES.forEach((f,fi)=>{const i=CUBE.FACES.indexOf(f.f);E.faces[fi]=[...s.slice(i*9,i*9+9)]});E.face=5;E.furthest=5;}"""
TXT = lambda pg, name: pg.locator(f'#pgStep [data-name="{name}"]').inner_text()


def walk(pg, limit=900):
    """Press Next move until Done; returns how many presses."""
    for k in range(limit):
        if pg.locator('#pgStep [data-act="next"]').inner_text() == 'Done':
            return k
        pg.click('#pgStep [data-act="next"]')
    return -1


def run(b, t):
    # ---- the 3D cube: every move's turn ends where CUBE.apply puts each square (rotations, slices, wide moves) ----
    pg = t.page(b, data=FRESH)
    bad = pg.evaluate("""(()=>{const out=[];const s=[...Array(54)].map((_,i)=>String.fromCharCode(48+i)).join('');
      const fl=v=>[v[0],-v[1],v[2]];
      for(const m of CUBE.moves)for(const n of [1,2,3]){const t=CUBE.turnOf(m);const M=new DOMMatrix(CUBE3D.cssTurn(t.axis,n).replace(/deg\\)$/,'deg)'));
        const after=CUBE.apply(s,m+['','','2',"'"][n]);
        for(let i=0;i<54;i++){const P=CUBE.POS[i],N=CUBE.NRM[i];if(!t.layers.includes(P[0]*t.axis[0]+P[1]*t.axis[1]+P[2]*t.axis[2]))continue;
          const p=M.transformPoint(new DOMPoint(...fl(P))),q=M.transformPoint(new DOMPoint(...fl(P).map((v,k)=>v+fl(N)[k])));
          const P2=fl([p.x,p.y,p.z].map(Math.round)),N2=fl([q.x-p.x,q.y-p.y,q.z-p.z].map(Math.round));
          const j=CUBE.POS.findIndex((x,k)=>x.join()===P2.join()&&CUBE.NRM[k].join()===N2.join());
          if(j<0||after[j]!==s[i]){out.push(m+n);break;}}}
      return out})()""")
    t.ok(not bad, 'every move turns the 3D cube the way CUBE turns the squares' + (f': {bad}' if bad else ''))
    t.ok(pg.evaluate("document.querySelectorAll('#pgStep .ll-sticker').length") == 54, 'the 3D cube has 54 stickers')

    # ---- LL-007 · the bars round each face: the colours of the centres next to it, as you hold it (0.5.1) ----
    bad = pg.evaluate("""(()=>{const out=[];SOLVE.FACES.forEach(F=>{const f=CUBE.FACES.indexOf(F.f);
      [1,5,7,3].forEach((i,k)=>{const P=CUBE.POS[f*9+i],N=CUBE.NRM[f*9+i];const d=P.map((v,j)=>v-N[j]);
        const g=CUBE.FACES.findIndex((_,h)=>CUBE.NRM[h*9+4].join()===d.join());if(CUBE.SOLVED[g*9+4]!==F.edges[k])out.push(F.c+k)})});return out})()""")
    t.ok(not bad, 'each face’s edge bars match the cube as the words say to hold it' + (f': {bad}' if bad else ''))

    # ---- LL-007 · Enter your cube, square by square ----
    pg.click('[data-name="solve-button"]')
    t.ok(pg.evaluate(OPEN) == 'LL-007', 'Solve my cube opens LL-007 · Enter your cube')
    pg.wait_for_timeout(50)
    t.ok(pg.evaluate("document.getElementById('dock').classList.contains('ll-away')"), 'the tab bar steps aside on a pushed page')
    t.ok(pg.locator('#pgEnter [data-name="face-pill"]').inner_text() == 'Face 1 of 6', 'the pill says Face 1 of 6')
    t.ok(pg.locator('#pgEnter [data-name="face-instruction"]').inner_text() == 'Hold yellow on top, green facing you', 'the first face says how to hold the cube')
    t.ok(pg.locator('#pgEnter .ll-net .ll-netface:disabled').count() == 5, 'the small unfolded cube shows only the faces reached')
    s = pg.evaluate(f"CUBE.apply(CUBE.SOLVED, \"{SCRAMBLE}\")")
    order = pg.evaluate("SOLVE.FACES.map(f=>CUBE.FACES.indexOf(f.f))")
    for fi, fx in enumerate(order):
        face = s[fx * 9: fx * 9 + 9]
        for i, k in enumerate(face):
            if i == 4: continue
            pg.click(f'#pgEnter .ll-pal button[data-k="{k}"]')
            pg.click(f'#pgEnter .ll-face-big .ll-sq[data-i="{i}"]')
        if fi < 5: pg.click('#pgEnter [data-act="next-face"]')
    t.ok(pg.locator('#pgEnter [data-act="next-face"]').inner_text() == 'Check my cube', 'the last face offers Check my cube')
    t.ok(pg.evaluate("SOLVE.E.faces.map(f=>f.join('')).join('')") == ''.join(s[fx * 9: fx * 9 + 9] for fx in order), 'every square tapped in is kept')
    # tapping a face on the small cube goes back to it, keeping its colours
    pg.click('#pgEnter .ll-netface[data-face="1"]')
    t.ok(pg.locator('#pgEnter [data-name="face-pill"]').inner_text() == 'Face 2 of 6', 'a face on the small cube opens it again')
    pg.click('#pgEnter .ll-netface[data-face="5"]')
    pg.click('#pgEnter [data-act="next-face"]')
    t.ok(pg.evaluate(OPEN) == 'LL-007,LL-009', f'a good cube opens LL-009 · Guided step over it ({pg.evaluate(OPEN)})')
    t.ok(pg.evaluate("SOLVE.G.view.s") == s, 'the 3D cube shows the cube tapped in')
    t.ok(TXT(pg, 'stage-pill') == 'Cross' and TXT(pg, 'stage-title').startswith('White cross'), f'it starts at the cross ({TXT(pg, "stage-pill")} / {TXT(pg, "stage-title")})')
    t.ok(not pg.evaluate(BAD_TEXT), 'no undefined, NaN or null on the guided step')

    # ---- the guided step: Next, Back, the bars, the words ----
    n = pg.evaluate("SOLVE.G.steps[0].moves.length")
    t.ok(pg.locator('#pgStep .ll-prog .pk-progress').count() == n, f'one progress bar per move of the step (D22, {n})')
    t.ok(re.match(r"^[UDRLFBMESudrlfbxyz](2| prime)? · \w", TXT(pg, 'move-words')) is not None and TXT(pg, 'move-words').endswith('.'), f'the move is said by its standard name, then in words ({TXT(pg, "move-words")})')
    t.ok(TXT(pg, 'explanation') and 'Why' not in TXT(pg, 'explanation'), 'the step’s explanation shows, with no "Why" label (D12)')
    before = pg.evaluate("SOLVE.G.view.s")
    pg.click('#pgStep [data-act="next"]')
    first = pg.evaluate("CUBE.print(CUBE.parse(SOLVE.G.steps[0].step.moves).slice(0,1))")
    t.ok(pg.evaluate("SOLVE.G.view.s") == pg.evaluate(f"CUBE.apply('{before}', \"{first}\")"), f'Next move turns the 3D cube by the first move ({first})')
    t.ok(pg.evaluate("getComputedStyle(document.querySelector('#pgStep .ll-prog .pk-progress i')).getPropertyValue('--pk-v').trim()") == '100', 'its bar fills')
    st = pg.evaluate("[...document.querySelectorAll('#pgStep .ll-moves span')].slice(0,2).map(e=>e.className)")
    t.ok(st[0] == 'll-done' and (len(st) == 1 or st[1] == 'll-now'), f'a move lights up once Next is pressed for it, and the dot moves to the next one ({st})')
    pg.click('#pgStep [data-act="back"]')
    t.ok(pg.evaluate("SOLVE.G.view.s") == before, 'Back turns it back')
    dot = pg.evaluate("(()=>{const e=document.querySelector('#pgStep .ll-moves .ll-now');const d=getComputedStyle(e,'::before');return [e.parentElement.firstElementChild===e, d.content!=='none'&&d.width==='7px', getComputedStyle(e).color===getComputedStyle(document.querySelector('#pgStep .ll-moves .ll-next')||e).color]})()")
    t.ok(dot[0] and dot[1], 'the move to make now has the grey dot above it, and is not lit until Next (0.5.1)')
    # WebKit only knows the prefixed name
    sel = pg.evaluate("['move-words', 'explanation'].map(n=>{const c=getComputedStyle(document.querySelector('#pgStep [data-name='+n+']'));return c.userSelect||c.webkitUserSelect})")
    t.ok(sel == ['none', 'none'], f'the move text and explanation can’t be selected by a long press ({sel})')
    order = pg.evaluate("[...document.querySelectorAll('#pgStep .ll-pushbody > *')].map(e=>e.dataset.name||e.className).filter(n=>/next-move|transport|speed/.test(n))")
    t.ok(order[0] == 'next-move-button', f'Next move sits above Back and Play ({order})')
    lean = pg.evaluate("getComputedStyle(document.querySelector('#pgStep .ll-lean')).transitionProperty")
    t.ok('translate' not in lean, 'the cube no longer leans when a half is tapped')

    # tap zones (D18, D21): the right half is next, the left half back; a drag is not a tap
    box = pg.locator('#pgStep .ll-stage').bounding_box()
    y = box['y'] + box['height'] / 2
    pg.mouse.click(box['x'] + box['width'] - 20, y)
    t.ok(pg.evaluate("SOLVE.G.j") == 1, 'tapping the right half is the next move')
    pg.mouse.click(box['x'] + 20, y)
    t.ok(pg.evaluate("SOLVE.G.j") == 0, 'tapping the left half goes back')
    pg.mouse.move(box['x'] + box['width'] - 20, y); pg.mouse.down(); pg.mouse.move(box['x'] + box['width'] - 20, y + 40, steps=4); pg.mouse.up()
    t.ok(pg.evaluate("SOLVE.G.j") == 1, 'a tap that drags before letting go still counts, on the half it went down on (0.5.1)')
    pg.click('#pgStep [data-act="back"]')
    pg.mouse.click(box['x'] + box['width'] / 2 + 10, box['y'] - 30)
    t.ok(pg.evaluate("SOLVE.G.j") == 1, 'the zones cover the whole screen, not just the cube')
    pg.click('#pgStep [data-act="back"]')

    # a press on Next that drags off it before letting go still counts (0.5.1)
    nb = pg.locator('#pgStep [data-act="next"]').bounding_box()
    pg.mouse.move(nb['x'] + 30, nb['y'] + 20); pg.mouse.down(); pg.mouse.move(nb['x'] + 30, nb['y'] + nb['height'] + 14, steps=4); pg.mouse.up()
    t.ok(pg.evaluate("SOLVE.G.j") == 1, 'a press on Next move that slides just off it still counts, once')
    pg.click('#pgStep [data-act="back"]')
    t.ok(pg.evaluate("SOLVE.G.j") == 0, 'and Back counts once too')

    # Play's speed: four speeds, Normal at first, saved (0.5.1)
    t.ok(pg.locator('#pgStep .ll-speeds').is_hidden() and pg.locator('#pgStep .ll-speed-toggle').inner_text() == 'Play speed · Normal', 'Play speed is folded into one button, at Normal')
    j0 = pg.evaluate("SOLVE.G.j")
    pg.click('#pgStep .ll-speed-toggle')
    t.ok(pg.locator('#pgStep .ll-speeds').is_visible() and pg.evaluate("SOLVE.G.j") == j0, 'tapping it opens the speeds, without moving on')
    t.ok(pg.locator('#pgStep .ll-speeds button.on').inner_text() == 'Normal', 'with Normal picked')
    pg.click('#pgStep .ll-speeds button[data-speed="fast"]')
    pg.wait_for_function("document.querySelector('#pgStep .ll-speeds').hidden")
    t.ok(pg.locator('#pgStep .ll-speed-toggle').inner_text() == 'Play speed · Fast', 'picking one folds it away, showing the speed')
    t.ok(json.loads(pg.evaluate(READ, 'lastlayer'))['settings'].get('playSpeed') == 'fast', 'a speed picked is saved')
    t.ok(pg.locator('#pgStep .ll-speeds button.on').inner_text() == 'Fast', 'and shows as picked')

    # Play plays the rest of the step, then stops (D16)
    pg.click('#pgStep [data-act="play"]')
    pg.wait_for_function("!SOLVE.G.playing", timeout=10000)
    t.ok(pg.evaluate("SOLVE.G.j===SOLVE.G.steps[0].moves.length&&SOLVE.G.k===0"), 'Play plays the step’s moves and stops at its end')
    t.ok(pg.locator('#pgStep [data-act="next"]').inner_text() in ('Next step', 'Next stage'), 'then Next goes on to the next step')

    # walked to solved at Foundation; every stage is marked Seen
    presses = walk(pg)
    t.ok(presses > 0, f'Next move walks to the end ({presses} presses)')
    t.ok(pg.evaluate("CUBE.isSolved(SOLVE.G.view.s)"), 'the 3D cube ends solved (Foundation)')
    t.ok(TXT(pg, 'move-words') == 'Your cube is solved.', 'and says so')
    seen = [r['id'] for r in json.loads(pg.evaluate(READ, 'lastlayer'))['seen']]
    t.ok(seen == ['foundation.cross', 'foundation.corners', 'foundation.middle', 'foundation.lastLayer'], f'each stage is marked Seen as it ends ({seen})')
    t.ok(all(len(r['date']) == 10 for r in json.loads(pg.evaluate(READ, 'lastlayer'))['seen']), 'with the date')
    pg.click('#pgStep [data-act="next"]')
    pg.wait_for_function("!document.querySelector('.pk-push.pk-on')")
    t.ok(pg.evaluate(OPEN) == '', 'Done goes back to Home')
    pg.wait_for_timeout(50)
    t.ok(not pg.evaluate("document.getElementById('dock').classList.contains('ll-away')"), 'and the tab bar comes back')
    subs = pg.evaluate("[...document.querySelectorAll('#pgHome .ll-widget .ll-wsub')].map(e=>e.innerText)")
    t.ok(subs == ['Start here'] + ['Seen'] * 4, f'Home shows every Foundation stage it solved Seen ({subs})')
    pg.reload(); pg.wait_for_function("READY&&!document.getElementById('splash')")
    subs = pg.evaluate("[...document.querySelectorAll('#pgHome .ll-widget .ll-wsub')].map(e=>e.innerText)")
    t.ok(subs == ['Start here'] + ['Seen'] * 4, 'Seen survives a reload')

    # Intermediate (and Advanced, which solves at Intermediate: the Q05 default)
    for lv in ('intermediate', 'advanced'):
        pg.evaluate(f"SET.put('level','{lv}');drawHome()")
        pg.click('[data-name="solve-button"]')
        pg.evaluate(FILL, s)
        pg.click('#pgEnter [data-act="next-face"]')
        t.ok(pg.evaluate("SOLVE.G.level") == 'intermediate', f'{lv}: solves at Intermediate')
        presses = walk(pg)
        t.ok(presses > 0 and pg.evaluate("CUBE.isSolved(SOLVE.G.view.s)"), f'{lv}: walked to solved ({presses} presses)')
        pg.click('#pgStep [data-act="next"]'); pg.wait_for_function("!document.querySelector('.pk-push.pk-on')")
    seen = [r['id'] for r in json.loads(pg.evaluate(READ, 'lastlayer'))['seen']]
    t.ok(seen[4:] == ['intermediate.cross', 'intermediate.f2l', 'intermediate.oll', 'intermediate.pll'], f'Intermediate stages are marked Seen once each ({seen[4:]})')
    pg.evaluate("SET.put('level','foundation');drawHome()")

    # an impossible cube names the square, goes to its face and marks it
    pg.click('[data-name="solve-button"]')
    wrong = s[:18] + s[20] + s[19] + s[18] + s[21:]  # two front corner squares swapped: pieces that can't exist
    pg.evaluate(FILL, wrong)
    pg.click('#pgEnter [data-act="next-face"]')
    msg = pg.locator('#pgEnter [data-name="check-message"]')
    t.ok(msg.is_visible() and 'square' in msg.inner_text(), f'an impossible cube says which square looks wrong ({msg.inner_text()[:60]}…)')
    t.ok(pg.evaluate(OPEN) == 'LL-007', 'and stays on LL-007')
    t.ok(pg.locator('#pgEnter .ll-sq.ll-wrong').count() == 1, 'the square is marked on its face')
    sq = pg.evaluate("CUBE_CHECK.cube(SOLVE.E.faces.length&&(()=>{const E=SOLVE.E;return CUBE.FACES.map(f=>E.faces[SOLVE.FACES.findIndex(x=>x.f===f)].join('')).join('')})()).square")
    t.ok(pg.evaluate("SOLVE.FACES[SOLVE.E.face].f") == 'URFDLB'[sq // 9], 'on the face it’s on')
    pg.click('#pgEnter .ll-sq.ll-wrong')
    t.ok(pg.locator('#pgEnter .ll-sq.ll-wrong').count() == 0 and not msg.is_visible(), 'changing a square clears the mark')
    # a cube that's already solved says so
    pg.evaluate(FILL, pg.evaluate("CUBE.SOLVED"))
    pg.click('#pgEnter [data-act="next-face"]')
    pg.wait_for_selector('.pk-toast')
    t.ok('already solved' in pg.evaluate("[...document.querySelectorAll('.pk-toast')].pop().innerText"), 'a solved cube says it’s already solved')
    pg.evaluate("Parts.closeAll&&Parts.closeAll()")
    pg.click('#pgEnter [data-pop]'); pg.wait_for_function("!document.querySelector('.pk-push.pk-on')")
    pg.context.close()

    # ---- LL-008 · Just the last layer: two taps to the guided step (F-02) ----
    pg = t.page(b, data={'format': 1, 'settings': {'start': 'last-layer'}, 'seen': [], 'tests': [], 'warmups': []})
    pg.click('[data-name="last-layer-button"]')
    t.ok(pg.evaluate(OPEN) == 'LL-008', 'Just the last layer opens LL-008')
    t.ok(pg.locator('#pgLast .ll-ll .ll-sq').count() == 21, 'with 21 squares')
    ll = pg.evaluate("(()=>{const c=CUBE.apply(CUBE.SOLVED,\"R U2 R' U' R U' R' F R U R' U' F'\");return CUBE_CHECK.LL_SQUARES.map(i=>c[i]).join('')})()")
    for k, c in enumerate(ll):
        if k == 4: continue
        pg.click(f'#pgLast .ll-pal button[data-k="{c}"]')
        pg.click(f'#pgLast .ll-sq[data-k="{k}"]')
    pg.click('#pgLast [data-act="check-last"]')
    t.ok(pg.evaluate(OPEN) == 'LL-008,LL-009', f'Check my cube opens the guided step ({pg.evaluate(OPEN)})')
    ban = pg.locator('#pgStep [data-name="skipped-banner"]')
    btxt = ban.inner_text().strip()  # WebKit's innerText keeps the line break before the text
    t.ok(ban.is_visible() and btxt == 'Already solved: Cross, Corners and Middle layer. Starting at Last layer.', f'the banner says what was skipped ({btxt})')
    t.ok(TXT(pg, 'stage-pill').startswith('Last layer · ') and TXT(pg, 'stage-pill').endswith(' of 4'), f'the pill says the part of the last layer ({TXT(pg, "stage-pill")})')
    walk(pg)
    t.ok(pg.evaluate("CUBE.isSolved(SOLVE.G.view.s)"), 'the last layer is walked to solved')
    seen = [r['id'] for r in json.loads(pg.evaluate(READ, 'lastlayer'))['seen']]
    t.ok(seen == ['foundation.lastLayer'], f'only the last layer is marked Seen ({seen})')
    pg.click('#pgStep [data-act="next"]'); pg.wait_for_function("!document.querySelector('.pk-push.pk-on')")
    # a last layer that can't be right names one of its 21 squares
    pg.click('[data-name="last-layer-button"]')
    pg.click('#pgLast [data-act="check-last"]')
    t.ok(pg.locator('#pgLast .ll-sq.ll-wrong').count() == 1 and pg.locator('#pgLast [data-name="check-message"]').is_visible(), 'an empty last layer marks a square and says why')
    pg.context.close()

    # ---- lessons: a widget opens a sample cube for its stage; played to the end it's Seen ----
    pg = t.page(b, data=FRESH)
    for i, (sid, pill) in enumerate((('foundation.corners', 'Corners'), ('foundation.middle', 'Middle layer'), ('foundation.lastLayer', 'Last layer · 1 of 4'))):
        pg.click(f'#pgHome .ll-widget[data-stage="{sid}"]')
        t.ok(pg.evaluate(OPEN) == 'LL-009', f'{sid}: the widget opens LL-009')
        lv = pg.evaluate("SOLVE.G.steps.map(x=>SOLVE.LESSON_OF.foundation[x.stage.id])")
        t.ok(set(lv) == {sid}, f'{sid}: only that stage is shown')
        t.ok(pg.evaluate(f"CUBE.goals[{{'foundation.corners':'cross','foundation.middle':'corners','foundation.lastLayer':'twoLayers'}}['{sid}']](SOLVE.G.view.s)"), f'{sid}: the stages before it are solved on the sample')
        # the last layer's sample can start at part 2 when its random cube already has the yellow cross
        got = TXT(pg, 'stage-pill')
        t.ok(got == pill or (pill.endswith(' of 4') and got.startswith('Last layer · ') and got.endswith(' of 4')), f'{sid}: the pill says {pill} ({got})')
        walk(pg)
        t.ok(TXT(pg, 'move-words') == 'This stage is complete. Now try it on your own cube.', f'{sid}: it ends by asking you to try it on your own cube')
        pg.click('#pgStep [data-act="next"]'); pg.wait_for_function("!document.querySelector('.pk-push.pk-on')")
    seen = [r['id'] for r in json.loads(pg.evaluate(READ, 'lastlayer'))['seen']]
    t.ok(seen == ['foundation.corners', 'foundation.middle', 'foundation.lastLayer'], f'each lesson played to its end is Seen ({seen})')
    pg.click('#pgHome .ll-widget[data-stage="foundation.cross"]')
    ban = pg.locator('#pgStep [data-name="skipped-banner"]').inner_text().strip()
    t.ok(ban == 'This is a sample cube, mixed at random.', f'the cross, the first stage that solves anything, starts from a mixed cube ({ban})')
    pg.click('#pgStep [data-pop]'); pg.wait_for_function("!document.querySelector('.pk-push.pk-on')")
    seen = [r['id'] for r in json.loads(pg.evaluate(READ, 'lastlayer'))['seen']]
    t.ok('foundation.cross' not in seen, 'a lesson left before its end isn’t marked Seen')
    # Intermediate lessons too
    pg.evaluate("SET.put('level','intermediate');drawHome()")
    pg.click('#pgHome .ll-widget[data-stage="intermediate.oll"]')
    t.ok(TXT(pg, 'stage-pill').startswith('2-look OLL'), f'an Intermediate lesson opens ({TXT(pg, "stage-pill")})')
    t.ok(pg.evaluate("CUBE.goals.twoLayers(SOLVE.G.view.s)"), 'with the first two layers solved')
    pg.click('#pgStep [data-pop]'); pg.wait_for_function("!document.querySelector('.pk-push.pk-on')")
    t.ok(not pg.evaluate(BAD_TEXT), 'no undefined, NaN or null anywhere')
    pg.context.close()

    # ---- with motion on, a turn runs on the gentle spring and lands on the same cube ----
    pg = t.page(b, data=FRESH, init="localStorage.setItem('lastlayer:motion','1')")
    pg.click('#pgHome .ll-widget[data-stage="foundation.lastLayer"]')
    pg.wait_for_timeout(600)
    want = pg.evaluate("CUBE.apply(SOLVE.G.view.s, CUBE.print([SOLVE.G.steps[0].moves[0]]))")
    pg.click('#pgStep [data-act="next"]')
    t.ok(pg.evaluate("document.querySelectorAll('#pgStep .ll-turn').length") == 1, 'with motion on, the layer turns as a group')
    pg.wait_for_function("!document.querySelector('#pgStep .ll-turn')", timeout=5000)
    t.ok(pg.evaluate("SOLVE.G.view.s") == want, 'and lands on the cube CUBE gives')
    t.shot(pg, 'guided-step')

    # ---- 0.6.1, from the audit: a lesson opened while the last one's cube is still turning shows its own cube ----
    r = pg.evaluate("""async () => {
      SOLVE.go(1);
      document.querySelector('#pgStep [data-pop]').click();
      SOLVE.openLesson('foundation.corners');
      const own = SOLVE.G.view.s;
      await new Promise((res) => setTimeout(res, 1200));
      return SOLVE.G.view.s === own;
    }""")
    t.ok(r, 'a lesson opened mid-turn keeps its own cube')
    pg.context.close()

    # Play paused and pressed again carries on at one move a pause, not two
    pg = t.page(b, data={**FRESH, 'settings': {**FRESH['settings'], 'playSpeed': 'slow'}})
    pg.click('#pgHome .ll-widget[data-stage="foundation.lastLayer"]')
    pg.evaluate("""() => { const G = SOLVE.G; G.steps = G.steps.filter((x) => x.moves.length > 5); G.k = 0; G.j = 0;
      const play = document.querySelector('#pgStep [data-act="play"]'); play.click(); play.click(); play.click(); }""")
    t.ok(pg.evaluate("SOLVE.G.j") == 2 and pg.evaluate("SOLVE.G.playing"), 'Play, Pause, Play makes one move for each Play')
    pg.wait_for_function("SOLVE.G.j > 2", timeout=8000)
    pg.wait_for_timeout(400)
    t.ok(pg.evaluate("SOLVE.G.j") == 3, f'and then one move at a time ({pg.evaluate("SOLVE.G.j")})')
    pg.evaluate("document.querySelector('#pgStep [data-act=\"play\"]').click()")
    # two fingers down, one on each half: neither half stays lit
    lit = pg.evaluate("""() => { const el = document.querySelector('#pgStep .ll-stage');
      const e = (type, pointerId, clientX) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId, clientX, clientY: 300 }));
      e('pointerdown', 11, 60); e('pointerdown', 12, 330); e('pointerup', 11, 60); e('pointerup', 12, 330);
      return document.querySelectorAll('#pgStep .ll-zone.ll-down').length; }""")
    t.ok(lit == 0, 'a tap with two fingers leaves neither half lit')
    # what's behind an open page can't be reached, and comes back when it closes
    t.ok(pg.evaluate("document.querySelector('.wrap').inert && document.getElementById('dock').inert && !document.getElementById('pgStep').inert"), 'behind an open page, Home and the tab bar are inert')
    pg.click('#pgStep [data-pop]')
    pg.wait_for_function("!document.querySelector('.wrap').inert && !document.getElementById('dock').inert")
    t.ok(True, 'and they come back when it closes')
    # tapping a square keeps its place for VoiceOver and the keyboard
    kept = pg.evaluate("""() => { SOLVE.openEnter(); const q = document.querySelector('#pgEnter .ll-sq[data-i="1"]'); q.focus(); q.click();
      return document.activeElement === q && q.dataset.c === 'y' && q.getAttribute('aria-label') === 'Top-middle square, yellow'; }""")
    t.ok(kept, 'a tapped square is coloured and keeps the focus')
    t.ok(pg.locator('#pages [data-name="check-message"][role="alert"]').count() == 2, 'the message about a wrong square is announced')
    pg.context.close()

    # ---- 0.6.2: Next move is always in view, and on its side it doesn't cover the cube (D45) ----
    for w, h in ((375, 667), (390, 844), (852, 393)):
        pg = t.page(b, w=w, h=h, data=FRESH)
        r = pg.evaluate("""() => { SOLVE.openLesson('foundation.lastLayer'); const G = SOLVE.G, out = { n: 0, off: 0, over: 0 };
          for (let k = 0; k < G.steps.length; k++) {
            if (k) { G.k = k - 1; G.j = G.steps[k - 1].moves.length; SOLVE.go(1); }
            const box = (q) => document.querySelector('#pgStep ' + q).getBoundingClientRect();
            const n = box('[data-act="next"]'), c = box('.ll-stage');
            out.n++;
            if (n.bottom > innerHeight || n.top < 0) out.off++;
            if (n.top < c.bottom && n.left < c.right && n.right > c.left) out.over++;
          }
          return out; }""")
        t.ok(r['n'] > 0 and r['off'] == 0 and r['over'] == 0, f'{w}x{h}: Next move is in view on every step and clear of the cube ({r})')
        pg.context.close()
    # the thin side squares of Just the last layer take a tap 15 pt outside them, on the square beside the finger
    pg = t.page(b, data=FRESH)
    r = pg.evaluate("""() => { SOLVE.openLast(); return new Promise((res) => setTimeout(() => {
      const at = { front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0] };
      res([...document.querySelectorAll('#pgLast .ll-edge')].filter((q) => { const b = q.getBoundingClientRect(), d = at[/ll-e-(\\w+)/.exec(q.className)[1]];
        const x = b.left + b.width / 2 + d[0] * (b.width / 2 + 15), y = b.top + b.height / 2 + d[1] * (b.height / 2 + 15);
        return document.elementFromPoint(x, y) === q; }).length); }, 300)); }""")
    t.ok(r == 12, f'all 12 side squares have a tap area that reaches outwards ({r})')
    pg.context.close()
