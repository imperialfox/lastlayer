"""The teaching solver and its algorithm list (Q03): 2,000 random cubes solved at each level, every stage ending in its
goal with legal moves and an explanation; every algorithm in js/algs.js solving its case; the F2L table covering all 41
cases; cubes held any way, already part solved, solved, or impossible."""

# Random cubes, held any way, solved at both levels. Each stage must end in its own goal, each step's moves must be
# moves a person makes (face turns, y to turn the cube, r and f in three OLL cases, M in two PLL cases, and x or z only to put white underneath
# first) and must come with a line of text.
RANDOM = r"""n => {
  const ms = CUBE.moves, out = { bad: [], count: { foundation: 0, intermediate: 0 }, most: { foundation: 0, intermediate: 0 } };
  const legal = /^[URFDLBMyrf][2']?$/;
  for (let t = 0; t < n; t++) {
    const seq = [];
    for (let k = 0; k < 30; k++) seq.push(ms[Math.random() * ms.length | 0] + ['', "'", '2'][Math.random() * 3 | 0]);
    const start = CUBE.apply(CUBE.SOLVED, seq.join(' '));
    for (const level of ['foundation', 'intermediate']) {
      const r = SOLVER.solve(start, level);
      const fail = (why) => out.bad.push(level + ': ' + why + ' — scramble ' + seq.join(' '));
      if (!r.ok) { fail('not solved: ' + r.text); continue; }
      let s = start, first = true, why = '';
      for (const st of r.stages) {
        for (const step of st.steps) {
          const moves = step.moves.split(' ');
          const ok = moves.every(m => legal.test(m) || (first && /^[xz][2']?$/.test(m)));
          if (!ok) why = why || 'a move a person wouldn’t make in ' + st.id + ': ' + step.moves;
          if (!step.text || /undefined|null|NaN/.test(step.text)) why = why || 'a step with no proper text in ' + st.id;
          s = CUBE.apply(s, step.moves);
          first = false;
        }
        if (!CUBE.goals[st.id](s)) why = why || st.id + ' does not end in its goal';
        if (!st.name || !st.text) why = why || st.id + ' has no name or text';
      }
      if (!CUBE.isSolved(s)) why = why || 'the cube is not solved at the end';
      if (CUBE.apply(start, r.moves) !== s || CUBE.parse(r.moves).length !== r.count) why = why || 'the total moves disagree with the steps';
      if (why) fail(why);
      out.count[level] += r.count;
      out.most[level] = Math.max(out.most[level], r.count);
    }
  }
  return out;
}"""

# Every algorithm, undone from a solved cube, gives a case of its own stage; doing it then finishes that stage.
ALG_CASES = r"""() => {
  const bad = [], G = CUBE.goals, A = ALGS.foundation, S = CUBE.SOLVED;
  const caseOf = alg => CUBE.apply(S, CUBE.invert(alg));
  const check = (name, alg, before, goal) => {
    const s = caseOf(alg);
    if (!G[before](s) || G[goal](s)) bad.push(name + ': its case is not a ' + goal + ' case');
    if (!G[goal](CUBE.apply(s, alg))) bad.push(name + ': does not finish ' + goal);
  };
  const rep = (alg, n) => Array(n).fill(alg).join(' ');
  if (CUBE.apply(S, rep(A.corner, 6)) !== S || CUBE.apply(S, rep(A.twistCorner, 6)) !== S) bad.push('the corner sequences do not come back to solved after six');
  if (G.corners(CUBE.apply(S, A.corner))) bad.push('corner: does not move the front-right corner');
  check('edgeRight', A.edgeRight, 'corners', 'twoLayers');
  check('edgeLeft', A.edgeLeft, 'corners', 'twoLayers');
  check('yellowCross', A.yellowCross, 'twoLayers', 'topCross');
  check('lineUpEdges', A.lineUpEdges, 'topCross', 'topEdges');
  check('placeCorners', A.placeCorners, 'topEdges', 'cornersPlaced');
  // 0.6.2: the backwards versions do exactly what the longer repeats did
  if (CUBE.apply(S, A.cornerBack) !== CUBE.apply(S, '(' + A.corner + ')5')) bad.push('cornerBack is not five corners');
  if (CUBE.apply(S, '(' + A.twistCornerBack + ')2') !== CUBE.apply(S, '(' + A.twistCorner + ')4')) bad.push('twistCornerBack twice is not four twists');
  for (const r of ALGS.oll) check(r.id, r.alg, r.look === 1 ? 'twoLayers' : 'topCross', r.look === 1 ? 'topCross' : 'topFace');
  for (const r of ALGS.pll) check(r.id, r.alg, r.look === 1 ? 'topFace' : 'cornersMatched', r.look === 1 ? 'cornersMatched' : 'solved');
  // F2L: undoing a row's algorithm puts the front-right pair exactly where the row says, with everything else solved
  const corner = S.split('').findIndex((c, i) => c === 'W' && CUBE.POS[i].join() === '1,-1,1');
  const edge = S.split('').findIndex((c, i) => c === 'G' && CUBE.POS[i].join() === '1,0,1');
  const seen = new Set();
  for (const r of ALGS.f2l) {
    const s = caseOf(r.alg);
    const cAt = [...s].findIndex((c, i) => c === 'W' && (CUBE.PIECES.find(sq => sq.includes(i)) || []).map(j => s[j]).sort().join() === 'G,O,W');
    const eAt = [...s].findIndex((c, i) => c === 'G' && (CUBE.PIECES.find(sq => sq.includes(i)) || []).map(j => s[j]).sort().join() === 'G,O');
    if (cAt !== r.corner || eAt !== r.edge) bad.push(r.id + ': its case is not where the table says');
    if (!G.cross(s) || G.twoLayers(s) || !G.twoLayers(CUBE.apply(s, r.alg))) bad.push(r.id + ': does not insert its pair');
    if (seen.has(r.id)) bad.push(r.id + ' is used twice');
    seen.add(r.id);
  }
  return { bad, f2l: ALGS.f2l.length, oll: ALGS.oll.length, pll: ALGS.pll.length, corner, edge };
}"""

# One cube in a few known states, to check where the solver starts and that it says why it won't solve
KNOWN = r"""() => {
  const S = CUBE.SOLVED, at = (alg, level) => { const r = SOLVER.solve(CUBE.apply(S, alg), level); return r.ok ? (r.stages[0] || {}).id || null : r.code; };
  const steps = (alg, level) => SOLVER.solve(CUBE.apply(S, alg), level).stages.flatMap(s => s.steps.map(x => x.moves));
  return {
    solved: at(''),
    solvedHeld: at('x y2'),
    sune: at("R U2 R' U' R U' R'"),
    suneI: at("R U2 R' U' R U' R'", 'intermediate'),
    upsideDown: at("R U2 R' U' R U' R' x2"),
    oneTurn: at('U', 'intermediate'),
    middle: at("F' U' F U R U R' U'"),
    swapped: SOLVER.solve(S.slice(0, 5) + S[10] + S.slice(6, 10) + S[5] + S.slice(11)).code,
    firstUpsideDown: steps("R U2 R' U' R U' R' x2")[0],
    next: SOLVER.next(CUBE.apply(S, "R U2 R' U' R U' R'"), 'intermediate').id,
    nextSolved: SOLVER.next(S),
  };
}"""


def run(b, t):
    ok = t.ok
    pg = t.page(b)
    a = pg.evaluate(ALG_CASES)
    ok(not a['bad'], f'every algorithm in js/algs.js solves its case ({a["f2l"]} F2L, {a["oll"]} OLL, {a["pll"]} PLL, and the Foundation sequences)' + (': ' + '; '.join(a['bad'][:5]) if a['bad'] else ''))
    ok(a['f2l'] == 41 and a['oll'] == 9 and a['pll'] == 6, 'the list has the 41 F2L cases, 9 OLL and 6 PLL algorithms')

    k = pg.evaluate(KNOWN)
    want = {
        'solved': None, 'solvedHeld': None, 'sune': 'topEdges', 'suneI': 'topFace', 'upsideDown': 'topEdges', 'oneTurn': 'solved', 'middle': 'twoLayers',
                'swapped': 'flip', 'firstUpsideDown': 'x2', 'next': 'topFace', 'nextSolved': None,
    }
    wrong = {x: (k[x], v) for x, v in want.items() if k[x] != v}
    ok(not wrong, 'starts at the first unfinished stage, turns white underneath first, and won’t solve an impossible cube' + (f': {wrong}' if wrong else ''))

    r = pg.evaluate(RANDOM, 2000)
    avg = {lv: round(r['count'][lv] / 2000) for lv in r['count']}
    ok(not r['bad'], f'2,000 random cubes solved at both levels, every stage ending in its goal (about {avg["foundation"]} moves for Foundation, {avg["intermediate"]} for Intermediate; at most {r["most"]["foundation"]} and {r["most"]["intermediate"]})'
       + (f': {len(r["bad"])} failed, first {r["bad"][0]}' if r['bad'] else ''))
    ok(r['most']['intermediate'] <= 130, 'Intermediate never takes more than 130 moves')

    cross = pg.evaluate("""(() => { let most = 0; for (let k = 0; k < 300; k++) { const seq = []; for (let j = 0; j < 25; j++) seq.push('URFDLB'[Math.random() * 6 | 0] + ['', "'", '2'][Math.random() * 3 | 0]);
      const r = SOLVER.solve(CUBE.apply(CUBE.SOLVED, seq.join(' ')), 'intermediate'); const c = r.stages.find(s => s.id === 'cross');
      if (c) most = Math.max(most, CUBE.parse(c.moves).length); } return most; })()""")
    ok(cross <= 8, f'the planned cross never takes more than 8 moves (most seen: {cross})')
    pg.context.close()
