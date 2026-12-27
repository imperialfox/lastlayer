"""Q13's look fixes: the 3D cube centred and never cut off, solid, lit and easy to see in the dark (D52); the arrows on
rows that open something; and Full OLL and Full PLL opening their sets on the Algorithms tab (D53)."""

# the cube's edges against the box that would cut it off: [space above, space below, least space at a side]
ROOM = """([cube, box]) => { const b = document.querySelector(box).getBoundingClientRect(), r = [...document.querySelectorAll(cube + ' .ll-side')].map((e) => e.getBoundingClientRect());
  const up = Math.min(...r.map((x) => x.top)) - b.top, down = b.bottom - Math.max(...r.map((x) => x.bottom));
  return [up, down, Math.min(Math.min(...r.map((x) => x.left)) - b.left, b.right - Math.max(...r.map((x) => x.right)))].map((x) => +x.toFixed(1)); }"""
DOCK = "[...document.querySelectorAll('#dock .pk-tab.on')].map(e=>e.dataset.tab).join()+'/'+[...document.querySelectorAll('#dock [aria-current=page]')].map(e=>e.dataset.tab).join()"


def places(pg):
    """each page with a 3D cube, one after another: its name, the cube and the box around it"""
    pg.evaluate("SOLVE.openLesson('intermediate.oll')")
    yield 'guided step', '#pgStep', '#pgStep .ll-stage'
    pg.evaluate("Parts.pop($('pgStep'))")
    pg.evaluate("LIBRARY.open('oll', CASES.setOf('oll').lines[0].c.id)")
    yield 'case', '#pgAlg', '#pgAlg .ll-stage'
    pg.evaluate("Parts.pop($('pgAlg'))")
    pg.evaluate("HANDS.open()")
    yield 'Hands and moves', '#pgHands', '#pgHands .ll-demo-cube'
    pg.evaluate("Parts.pop($('pgHands'))")
    pg.evaluate("HANDS.openNotation()")
    yield 'Notation', '#pgNotation', '#pgNotation .ll-demo-cube'


def run(b, t):
    # ---- the cube is in the middle of its card and inside it, on a usual and a small iPhone, and on its side (68) ----
    for w, h in ((402, 874), (375, 667), (852, 393)):
        pg = t.page(b, w=w, h=h)
        for name, cube, box in places(pg):
            up, down, side = pg.evaluate(ROOM, [cube, box])
            t.ok(up >= 4 and down >= 4 and side >= 4 and abs(up - down) <= 6, f'{w}x{h} {name}: the cube is centred and not cut off (above {up}, below {down}, side {side})')
        pg.context.close()

    # ---- the pieces touch (69), and the light is soft and the same wherever a square lands (70, D34) ----
    pg = t.page(b)
    pg.evaluate("SOLVE.openLesson('foundation.cross')")
    t.ok(pg.evaluate("document.querySelector('#pgStep .ll-piece').offsetWidth === CUBE3D.GAP && CUBE3D.HALF * 2 === CUBE3D.GAP"), 'each piece is as wide as the space between centres, so nothing shows between them')
    r = pg.evaluate("[[0,1,0],[0,0,1],[1,0,0],[-1,0,0],[0,0,-1],[0,-1,0]].map(CUBE3D.shade)")
    t.ok(r[0] == 0 and r[0] < r[1] < r[2] <= 0.1101 and max(r) <= 0.1101, f'the top is lightest, then the front, then the right, and none is darkened more than 11% ({[round(x, 3) for x in r]})')
    bad = pg.evaluate("""() => { const N = [[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]], bad = [];
      for (const m of CUBE.moves) for (const q of [1, 2, 3]) for (const n of N) { const t = CUBE.turnOf(m), s = CUBE3D.shades(n, t.axis, q).map((x) => x.opacity);
        // where the face really lands, by the same CSS turn the pieces make
        const p = new DOMMatrix(CUBE3D.cssTurn(t.axis, q)).transformPoint(new DOMPoint(n[0], -n[1], n[2])), to = [p.x, -p.y, p.z].map(Math.round);
        if (Math.abs(s[0] - CUBE3D.shade(n)) > 1e-6 || Math.abs(s[s.length - 1] - CUBE3D.shade(to)) > 1e-6 || s.some((x) => x < 0 || x > 0.1101)) bad.push(m + q + n); }
      return bad; }""")
    t.ok(not bad, 'through every turn the light starts and ends as it is on the face, so it never jumps' + (f': {bad[:4]}' if bad else ''))
    t.ok(pg.evaluate("getComputedStyle(document.querySelector('#pgStep .ll-scene'),'::before').filter").startswith('blur'), 'there is a soft shadow under the cube (72)')
    pg.context.close()

    # with motion on, the light moves with the turn and nothing is left behind
    pg = t.page(b, init="localStorage.setItem('lastlayer:motion','1')")
    pg.evaluate("SOLVE.openLesson('foundation.cross')")
    r = pg.evaluate("""async () => { const v = SOLVE.G.view, all = () => [...v.el.querySelectorAll('.ll-shade')], n = () => all().flatMap((e) => e.getAnimations()).length;
      const p = CUBE3D.turn(v, { m: 'R', n: 1 }), during = n(); await p; const after = n();
      const q = CUBE3D.turn(v, { m: 'U', n: 2 }); CUBE3D.settle(v); await q;
      return [during, after, n(), all().every((e) => +getComputedStyle(e).opacity <= 0.111)]; }""")
    t.ok(r == [21, 0, 0, True], f'the 21 squares of a turning side ease their light, then rest ({r})')
    pg.context.close()

    # ---- in the dark the plastic and the card are different (71) ----
    pg = t.page(b, sc='dark')
    for name, cube, box in places(pg):
        card = box if box.endswith('.ll-stage') else cube + ' .ll-pin'
        r = pg.evaluate("([c,k])=>[getComputedStyle(document.querySelector(c+' .ll-sticker')).backgroundColor,getComputedStyle(document.querySelector(k)).backgroundImage]", [cube, card])
        t.ok(r[0] == 'rgb(10, 10, 12)' and 'radial-gradient' in r[1], f'dark {name}: blacker plastic on a lighter card ({r[0]})')
    pg.context.close()

    # ---- the letters stay on top of the colour and the light ----
    pg = t.page(b)
    pg.evaluate("SET.put('showLetters',true);SET.applyLetters();SOLVE.openLesson('foundation.cross')")
    r = pg.evaluate("(()=>{const e=document.querySelector('#pgStep .ll-sticker');return [getComputedStyle(e,'::before').content,getComputedStyle(e,'::before').zIndex]})()")
    t.ok(r[0] not in ('none', 'normal') and r[1] == '1', f'colour letters sit over the squares ({r})')
    pg.context.close()

    # ---- arrows on the rows that open something (58) ----
    pg = t.page(b)
    CHEV = "s=>{const r=document.querySelector(s+' .pk-chev svg');if(!r)return 0;const b=r.getBoundingClientRect();return Math.min(b.width,b.height)}"
    pg.evaluate("openSettings()"); pg.wait_for_selector('[data-name="levels-row"]')
    r = [pg.evaluate(CHEV, f'[data-name="{n}"]') for n in ('start-row', 'levels-row')]
    pg.evaluate("Parts.closeAll();HANDS.open()")
    r.append(pg.evaluate(CHEV, '[data-name="video-link"]'))
    t.ok(min(r) >= 14, f'Where you start, Levels and the finger tricks link show their arrow ({r})')
    t.ok(pg.evaluate("[...document.querySelectorAll('.pk-chev')].every(e=>e.firstElementChild)"), 'no arrow is left empty')
    pg.context.close()

    # ---- Full OLL and Full PLL open their sets, from Learn and from Home (59, D53) ----
    pg = t.page(b)
    pg.click('#dock [data-tab="algs"]')
    pg.click('#pgAlgs [data-filter="learning"]')
    for stage, sid, n in (('advanced.oll', 'oll', 57), ('advanced.pll', 'pll', 21)):
        pg.click('#dock [data-tab="learn"]')
        pg.click(f'#pgLearn [data-stage="{stage}"]')
        r = pg.evaluate("[U.tab,LIBRARY.A.set,document.querySelectorAll('#pgAlgs [data-name=case-row]').length,document.activeElement.innerText]")
        t.ok(r == ['algs', sid, n, 'Algorithms'], f'{stage} opens all {n} cases on Algorithms ({r})')
        t.ok(pg.evaluate(DOCK) == 'algs/algs', f'and the tab bar shows Algorithms ({pg.evaluate(DOCK)})')
    pg.evaluate("SET.put('level','advanced');drawHome()")
    pg.click('#dock [data-tab="home"]')
    pg.click('#pgHome [data-stage="advanced.oll"]')
    t.ok(pg.evaluate("U.tab+LIBRARY.A.set") == 'algsoll', 'and the same from Home at Advanced')
    pg.context.close()
