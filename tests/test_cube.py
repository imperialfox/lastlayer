"""The cube model, the square check and scrambles (Q02): every move and its inverse, 1,000 random sequences against
cubejs's own model, notation in and out, the stage goals, every kind of impossible cube naming a square, the 21-square
last layer check, and scrambles from the worker with the stand-in when it can't start."""
from harness import url

# random sequences of every move Lastlayer knows, applied in both models; cubejs's letters are faces, Lastlayer's are
# colours, so Lastlayer's solved colours map back to faces
AGAINST_CUBEJS = r"""n => {
  const map = {}; [...'URFDLB'].forEach((f, k) => map[CUBE.SOLVED[k * 9 + 4]] = f);
  const ms = CUBE.moves, bad = [];
  for (let t = 0; t < n; t++) {
    const seq = [];
    for (let k = 0; k < 20; k++) seq.push(ms[Math.random() * ms.length | 0] + ['', "'", '2'][Math.random() * 3 | 0]);
    const alg = seq.join(' ');
    const mine = [...CUBE.apply(CUBE.SOLVED, alg)].map(c => map[c]).join('');
    if (mine !== new Cube().move(alg).asString()) bad.push(alg);
  }
  return bad;
}"""

# breaks a solved-then-scrambled cube in each way a tapped-in cube can be impossible
BROKEN = r"""() => {
  const s = CUBE.apply(CUBE.SOLVED, "R U F' L2 D B R' U2 F2 D' L");
  const set = (t, i, c) => t.slice(0, i) + c + t.slice(i + 1), sw = (t, i, j) => set(set(t, i, t[j]), j, t[i]);
  const other = c => c === 'W' ? 'Y' : 'W';
  const cases = {
    empty: set(s, 30, '.'),
    centres: set(s, 13, s[4]),
    centresPlaced: sw(s, 4, 13),
    count: set(s, 10, other(s[10])),
    piece: sw(s, 8, 9),
    // two yellow-green edges and two white-orange ones, with nine of each colour
    duplicate: set(set(CUBE.SOLVED, 10, 'G'), 25, 'O'),
    flip: sw(s, 5, 10),
    twist: sw(sw(s, 8, 9), 9, 20),
    swap: (() => { let t = s; [[5, 7], [10, 19]].forEach(([a, b]) => t = sw(t, a, b)); return t; })(),
  };
  const out = {};
  for (const k in cases) out[k] = CUBE_CHECK.cube(cases[k]);
  return out;
}"""


def run(b, t):
    ok = t.ok
    pg = t.page(b)

    # every move, and its inverse, returns to solved; four quarter turns do too
    back = pg.evaluate("""CUBE.moves.filter(m => [1, 2, 3].some(n => { const a = m + ['', '', '2', "'"][n];
      return CUBE.apply(CUBE.apply(CUBE.SOLVED, a), CUBE.invert(a)) !== CUBE.SOLVED; }) || CUBE.apply(CUBE.SOLVED, m + ' ' + m + ' ' + m + ' ' + m) !== CUBE.SOLVED)""")
    ok(back == [], f'all {pg.evaluate("CUBE.moves.length")} moves (faces, wide, slices, rotations) undo with their inverse' + (f': {back}' if back else ''))
    long = pg.evaluate("""(() => { const a = "R U2 F' r M' E2 S x y' z2 Lw' u2 B D' l f b d"; return CUBE.apply(CUBE.apply(CUBE.SOLVED, a), CUBE.invert(a)) === CUBE.SOLVED; })()""")
    ok(long, 'a long sequence and its inverse return to solved')
    ok(pg.evaluate("CUBE.apply(CUBE.SOLVED, \"(R U R' U')6\") === CUBE.SOLVED"), "(R U R' U') six times is solved again")

    pg.add_script_tag(url=url() + 'vendor/cubejs/cube.js')
    bad = pg.evaluate(AGAINST_CUBEJS, 1000)
    ok(bad == [], '1,000 random sequences match cubejs’s own model' + (f': {len(bad)} differ, first {bad[0]}' if bad else ''))

    # notation in and out
    ok(pg.evaluate("""CUBE.print("R U R' U'")""") == "R U R' U'", 'a move string prints back the same')
    ok(pg.evaluate("""CUBE.print("Rw2' X’ m2".replace('m','M'))""") == 'r2 x\' M2', 'Rw is written r, X is x, and the iPhone’s ’ counts as \'')
    ok(pg.evaluate("""CUBE.print("(R U R' U')2 [F R]")""") == "R U R' U' R U R' U' F R", 'brackets group moves and repeat them')
    ok(pg.evaluate("""CUBE.print("RUR'U'")""") == "R U R' U'", 'spaces between moves are optional')
    ok(pg.evaluate("""CUBE.print(CUBE.invert("R U2 F'"))""") == "F U2 R'", 'inverting reverses the moves and turns each the other way')
    ok(pg.evaluate("""CUBE.print(CUBE.simplify("R R U U' L R' F F F"))""") == "R L F'", 'simplify merges and cancels moves')
    ok(pg.evaluate("""CUBE.print(CUBE.simplify("R L R' U D2 U' D2"))""") == 'L', 'simplify merges moves on the same axis')
    errs = pg.evaluate("""["R Q", "R U)", "(R U", "Mw"].map(s => { try { CUBE.parse(s); return 'no error'; } catch (e) { return e.message; } })""")
    ok(all(e != 'no error' and e for e in errs), 'a move string that isn’t one says what’s wrong: ' + ' | '.join(errs))

    # stage goals: each case stops at the stage expected, held any way
    goals = pg.evaluate("""(() => {
      const at = (alg, level) => CUBE.firstUnsolved(CUBE.apply(CUBE.SOLVED, alg), level);
      return {
        solved: at(''),
        solvedTurned: at('x y2'),
        auf: at('U'),
        sune: at("R U R' U R U2 R'"),
        ollEdges: at("F R U R' U' F'"),
        tperm: at("R U R' U' R' F R2 U' R' U' R U R' F'"),
        uperm: at("R2 U R U R' U' R' U' R' U R'"),
        uperm2: at("R2 U R U R' U' R' U' R' U R'", 'intermediate'),
        aperm: at("x R' U R' D2 R U' R' D2 R2 x'", 'intermediate'),
        aperm1: at("x R' U R' D2 R U' R' D2 R2 x'"),
        middle: at("U R U' R' U' F' U F"),
        corner: at("R U R'"),
        cross: at('F'),
        crossTurned: at('x2 D'),
        crossSide: at("z L"),
        sexyTwice: at("R U R' U' R U R' U'", 'intermediate'),
      };
    })()""")
    want = {'solved': None, 'solvedTurned': None, 'auf': 'topEdges', 'sune': 'topEdges', 'ollEdges': 'topCross',
            'tperm': 'topEdges', 'aperm1': 'cornersPlaced', 'uperm': 'topEdges', 'uperm2': 'solved', 'aperm': 'cornersMatched',
            'middle': 'twoLayers', 'corner': 'corners', 'cross': 'cross', 'crossTurned': 'topEdges', 'crossSide': 'cross',
            'sexyTwice': 'twoLayers'}
    wrong = {k: (goals[k], v) for k, v in want.items() if goals[k] != v}
    ok(not wrong, 'each stage goal spots the first unfinished stage, however the cube is held' + (f': {wrong}' if wrong else ''))
    ok(pg.evaluate("CUBE.goals.cornersMatched(CUBE.apply(CUBE.SOLVED, \"U R U R' U' R' F R2 U' R' U' R U R' F' U'\"))") is False
       and pg.evaluate("CUBE.goals.cornersMatched(CUBE.apply(CUBE.SOLVED, \"R2 U R U R' U' R' U' R' U R' U\"))") is True,
       'corners matched allows a turn of the top, and a corner swap isn’t matched')

    # the check: real cubes pass, impossible ones name a square
    ok(pg.evaluate("""(() => { for (let k = 0; k < 300; k++) { const seq = []; for (let j = 0; j < 30; j++) seq.push(CUBE.moves[Math.random() * CUBE.moves.length | 0]);
        if (!CUBE_CHECK.cube(CUBE.apply(CUBE.SOLVED, seq.join(' '))).ok) return false; } return true; })()"""), '300 scrambled cubes, held every way, pass the check')
    broken = pg.evaluate(BROKEN)
    for code, r in broken.items():
        want_code = 'centres' if code == 'centresPlaced' else code
        ok(r['ok'] is False and r['code'] == want_code and 0 <= r['square'] < 54 and 'square on the' in r['text'],
           f'{code}: names a square — “{r.get("text")}”')
    near = pg.evaluate("""(() => { const s = CUBE.SOLVED, sw = (t, i, j) => t.slice(0, Math.min(i, j)) + t[Math.max(i, j)] + t.slice(Math.min(i, j) + 1, Math.max(i, j)) + t[Math.min(i, j)] + t.slice(Math.max(i, j) + 1);
      return [CUBE_CHECK.cube(sw(s, 37, 3)).square, CUBE_CHECK.cube(s.slice(0, 20) + 'W' + s.slice(21)).square]; })()""")
    ok(near[0] in (3, 37) and near[1] == 20, f'on an almost solved cube the square named is the one that is wrong ({near})')

    # the 21-square last layer view
    ll = pg.evaluate("""(() => { const view = alg => { const c = CUBE.apply(CUBE.SOLVED, alg); return CUBE_CHECK.LL_SQUARES.map(i => c[i]).join(''); };
      const good = ["", "R U R' U R U2 R'", "F R U R' U' F' U2", "R U R' U' R' F R2 U' R' U' R U R' F'"].every(a => CUBE_CHECK.lastLayer(view(a)).ok);
      const v = view("R U R' U R U2 R'");
      const flipped = CUBE_CHECK.lastLayer(v.slice(0, 1) + v[16] + v.slice(2, 16) + v[1] + v.slice(17));
      const wrong = CUBE_CHECK.lastLayer(v.slice(0, 10) + 'W' + v.slice(11));
      const short = CUBE_CHECK.lastLayer(v.slice(0, 15));
      return { good, flipped, wrong, short }; })()""")
    ok(ll['good'], 'real last layers pass the 21-square check')
    for k in ('flipped', 'wrong', 'short'):
        r = ll[k]
        ok(r['ok'] is False and 0 <= r['square'] < 21 and 'square' in r['text'], f'last layer, {k}: names one of its 21 squares — “{r["text"]}”')

    # scrambles: the stand-in, then the worker's
    fb = pg.evaluate("""(() => { const out = []; for (let k = 0; k < 200; k++) out.push(SCRAMBLE.random()); return out; })()""")
    def fair(s):
        ms = s.split(); ax = {'U': 0, 'D': 0, 'R': 1, 'L': 1, 'F': 2, 'B': 2}
        return len(ms) == 25 and all(ms[i][0] != ms[i - 1][0] for i in range(1, 25)) and \
            all(not (ax[ms[i][0]] == ax[ms[i - 1][0]] == ax[ms[i - 2][0]]) for i in range(2, 25))
    ok(all(fair(s) for s in fb), 'the stand-in scramble is 25 moves, no face twice running, no cancelling move')
    pg.evaluate("SCRAMBLE.start()")
    pg.wait_for_function("SCRAMBLE.state() === 'ready' && SCRAMBLE.waiting() > 0", timeout=60000)
    g = pg.evaluate("(() => { const g = SCRAMBLE.get(); const c = CUBE.apply(CUBE.SOLVED, g.moves); return { from: g.from, moves: g.moves, ok: CUBE_CHECK.cube(c).ok, solved: CUBE.isSolved(c) }; })()")
    ok(g['from'] == 'cubejs' and g['ok'] and not g['solved'], f'scrambles arrive from the worker ({g["moves"]})')
    nxt = pg.evaluate("SCRAMBLE.next(20000).then(g => g.from)")
    ok(nxt == 'cubejs', 'and keep coming')
    pg.context.close()

    # the worker can't start: the stand-in answers, with no error on the page
    pg = t.page(b, init="window.Worker = function () { throw new Error('no workers here'); };")
    pg.evaluate("SCRAMBLE.start()")
    r = pg.evaluate("(() => { const g = SCRAMBLE.get(); return { state: SCRAMBLE.state(), from: g.from, n: g.moves.split(' ').length }; })()")
    ok(r == {'state': 'failed', 'from': 'random', 'n': 25}, f'with no worker, the stand-in scramble answers ({r})')
    pg.context.close()
    # (Playwright can't block a worker's own downloads, and a missing file is a console error in WebKit, so the worker is
    # swapped for one that says what scramble.worker.js says when cubejs won't load)
    pg = t.page(b, init="{ const W = window.Worker; window.Worker = function () { return new W(URL.createObjectURL(new Blob([\"postMessage({ type: 'failed', why: 'cubejs did not load' })\"], { type: 'text/javascript' }))); }; }")
    pg.evaluate("SCRAMBLE.start()")
    pg.wait_for_function("SCRAMBLE.state() === 'failed'", timeout=20000)
    ok(pg.evaluate("SCRAMBLE.get().from") == 'random', 'when the worker can’t load, the stand-in answers')
    ok(pg.evaluate("SCRAMBLE.next(500).then(g => g.from)") == 'random', 'and nothing waits on the worker')
    pg.context.close()
