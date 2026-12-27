/* Lastlayer · solver.js (0.3.0, Q03)
   The teaching solver: solves a cube the way a person is taught, stage by stage, so every step the guided step (Q05)
   shows is one a person can follow. It never searches for the shortest answer; it follows the lessons.
   Plain script (not a module): files share one global scope and load in the order listed in index.html.

   SOLVER.solve(s, level) takes a cube (54 colour letters in CUBE's order, held any way) and 'foundation' or
   'intermediate', and returns
     { ok: true, level, stages: [{ id, name, text, moves, steps: [{ moves, text, alg?, times?, case? }] }], moves, count }
   or, for a cube that can't be solved as it is, the square check's answer ({ ok: false, code, square, text }).
   Stages already finished are left out, so the first stage is the one the person is on (CUBE.firstUnsolved). Each step
   is a few moves with one line of explanation, worded formally with no "Why" label (D12). A step that repeats a short
   sequence also says which (`alg`) and how often (`times`); a step from the algorithm list names its `case` (js/algs.js).
   SOLVER.next(s, level) is just the first stage, or null when the cube is solved.

   The lessons hold the cube white centre underneath, so the first step turns the whole cube that way if it isn't.
   After that, whole-cube turns are only ever y (round the up-down axis), so white stays underneath throughout.

   Foundation: white cross (one edge at a time), white corners (R U R' U' until it's in, or backwards once), middle layer edges, then the
   last layer in four parts: yellow cross, line up edges, place corners, twist corners.
   Intermediate: the cross planned all at once (at most 8 moves), F2L pairs from the case table, 2-look OLL, 2-look PLL.

   Every stage is checked against its goal (CUBE.goals) before it is returned. If one ever failed, the solver says so
   ({ ok: false, code: 'solver' }) rather than teach a wrong step. The tests solve 2,000 random cubes at each level. */
const SOLVER = (() => {
  const { apply, print, simplify, parse, goals, STAGES, POS, NRM, PIECES, COLOURS } = CUBE;
  const NAMES = {
    foundation: { cross: 'White cross', corners: 'White corners', twoLayers: 'Middle layer', topCross: 'Yellow cross', topEdges: 'Line up edges', cornersPlaced: 'Place corners', solved: 'Twist corners' },
    intermediate: { cross: 'Cross', twoLayers: 'F2L pairs', topCross: '2-look OLL: yellow cross', topFace: '2-look OLL: top face', cornersMatched: '2-look PLL: corners', solved: '2-look PLL: edges' },
  };
  const TEXT = {
    foundation: {
      cross: 'Builds a white cross on the bottom, with each edge matching the centre beside it.',
      corners: 'Fills in the four bottom corners, completing the first layer.',
      twoLayers: 'Places the four middle layer edges, completing the first two layers.',
      topCross: 'Makes a yellow cross on the top face.',
      topEdges: 'Lines up each yellow edge with the centre beside it.',
      cornersPlaced: 'Moves each top corner to its place. They may still be twisted.',
      solved: 'Twists each top corner until its yellow square faces up, solving the cube.',
    },
    intermediate: {
      cross: 'Builds the white cross on the bottom in one planned sequence.',
      twoLayers: 'Pairs each bottom corner with its middle edge and inserts them together.',
      topCross: 'Makes a yellow cross on the top face, the first look of OLL.',
      topFace: 'Turns the whole top face yellow, the second look of OLL.',
      cornersMatched: 'Swaps the top corners into the right order, the first look of PLL.',
      solved: 'Moves the top edges into place, solving the cube.',
    },
  };

  const C = (c) => COLOURS[c] || c;
  const AUF = ['', 'U', 'U2', "U'"];
  const Y = ['', 'y', 'y2', "y'"];
  const len = (m) => parse(m).length;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const UP = [0, 1, 0];
  // the centre square of each face (U R F D L B)
  const CU = 4, CR = 13, CF = 22, CD = 31, CL = 40;
  const centreAt = (s, n) => s[PIECE_AT.centre[n.join()]];
  const PIECE_AT = (() => {
    const centre = {};
    POS.forEach((p, i) => { if (p.filter((v) => v).length === 1) centre[p.join()] = i; });
    return { centre };
  })();
  const at = (x, y, z) => PIECES.find((sq) => POS[sq[0]].join() === [x, y, z].join());
  // a piece is solved when each of its squares matches the centre of the face it's on
  const solvedPiece = (s, sq) => sq.every((i) => s[i] === centreAt(s, NRM[i]));
  // the piece whose colours are exactly cs
  const find = (s, cs) => PIECES.find((sq) => sq.length === cs.length && cs.every((c) => sq.some((i) => s[i] === c)));
  const layer = (sq) => POS[sq[0]][1];
  const colourOn = (s, sq, n) => s[sq.find((i) => NRM[i].join() === n.join())];

  // Moves each square to where a move takes it (fast maps for the cross search).
  const ID = Array.from({ length: 54 }, (_, i) => String.fromCharCode(256 + i)).join('');
  const FWD = {};
  const fwd = (m) => {
    if (!FWD[m]) {
      const t = apply(ID, m), f = new Array(54);
      for (let j = 0; j < 54; j++) f[t.charCodeAt(j) - 256] = j;
      FWD[m] = f;
    }
    return FWD[m];
  };

  // ---- building the answer ----

  // A solve in progress: the cube as it stands, and the steps so far.
  function Run(s) {
    return {
      s,
      steps: [],
      // adds a step (moves already worked out) and turns the cube
      step(moves, text, extra) {
        const m = print(simplify(moves));
        if (!m) return;
        this.s = apply(this.s, m);
        this.steps.push(Object.assign({ moves: m, text }, extra || {}));
      },
    };
  }
  // The cheapest of a list of tries: each try is moves, or null when it doesn't work.
  const cheapest = (tries) => tries.filter((t) => t != null).sort((a, b) => len(a.moves) - len(b.moves))[0] || null;

  // ---- holding the cube ----

  function hold(run) {
    if (run.s[CD] === 'W') return;
    const turn = ['x2', 'x', "x'", 'z', "z'"].find((t) => apply(run.s, t)[CD] === 'W');
    run.step(turn, 'Turns the whole cube so the white centre is on the bottom.');
  }
  // the whole-cube turn round the up-down axis that brings the face with centre colour c to the front
  const toFront = (s, c) => Y.find((y) => apply(s, y)[CF] === c);

  // ---- the cross ----

  // An edge of the cross is followed by its white square. Its goal is the bottom square beside its side colour. The four
  // edges are kept in the order of the side centres F R B L, whatever their colours, so the tables suit any cube held
  // white side down.
  const EDGE_SQ = PIECES.filter((sq) => sq.length === 2).flat();
  const EDGE_NO = {};
  EDGE_SQ.forEach((i, k) => (EDGE_NO[i] = k));
  const SIDES = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]];
  const CROSS_GOAL = SIDES.map(([x, , z]) => at(x, -1, z).find((i) => NRM[i][1] === -1));
  const FACE_MOVES = [];
  for (const f of 'URFDLB') for (const n of ['', '2', "'"]) FACE_MOVES.push(f + n);
  const TABLES = {};
  // Where each move takes the cross edges, by edge number: ONE[m][e] for one edge, and TWO[m][e * 24 + f] for two at once,
  // so a table's code for up to four edges is moved with two lookups. Built once, with the first table.
  let ONE = null, TWO = null;
  function edgeMaps() {
    if (ONE) return;
    ONE = FACE_MOVES.map((m) => Int32Array.from(EDGE_SQ, (sq) => EDGE_NO[fwd(m)[sq]]));
    TWO = ONE.map((to) => Int32Array.from({ length: 576 }, (_, c) => to[(c / 24) | 0] * 24 + to[c % 24]));
  }
  // A distance table for some of the cross edges (mask: which of F R B L), built the first time it's needed. Each entry
  // is the number of moves to put those edges in place, counted from where they are. The biggest has 331,776 entries and
  // the first lesson waits for it, so it's worked out on plain numbers.
  function crossTable(mask) {
    if (TABLES[mask]) return TABLES[mask];
    edgeMaps();
    const which = [0, 1, 2, 3].filter((k) => mask & (1 << k));
    const size = 24 ** which.length;
    const d = new Int8Array(size).fill(-1);
    const code = (pos) => pos.reduce((a, p) => a * 24 + EDGE_NO[p], 0);
    // a code is split into its last two edges (or its only one) and the edges before them
    const split = which.length > 1 ? 576 : 24;
    const low = which.length > 1 ? TWO : ONE;
    const high = which.length > 3 ? TWO : which.length > 2 ? ONE : FACE_MOVES.map(() => [0]);
    const queue = new Int32Array(size);
    let end = 0;
    d[(queue[end++] = code(which.map((k) => CROSS_GOAL[k])))] = 0;
    for (let i = 0; i < end; i++) {
      const c = queue[i], hi = (c / split) | 0, lo = c % split;
      for (let m = 0; m < FACE_MOVES.length; m++) {
        const t = high[m][hi] * split + low[m][lo];
        if (d[t] < 0) { d[t] = d[c] + 1; queue[end++] = t; }
      }
    }
    return (TABLES[mask] = { d, code, which });
  }
  // the squares holding the white of each cross edge, in the order F R B L
  const crossEdges = (s) => SIDES.map((n) => {
    const sq = find(s, ['W', centreAt(s, n)]);
    return sq.find((i) => s[i] === 'W');
  });
  // Shortest moves that put the edges in mask in place, following the table down.
  function crossMoves(s, mask) {
    const T = crossTable(mask);
    let pos = T.which.map((k) => crossEdges(s)[k]);
    const out = [];
    for (let d = T.d[T.code(pos)]; d > 0; d--) {
      const m = FACE_MOVES.find((mv) => T.d[T.code(pos.map((p) => fwd(mv)[p]))] === d - 1);
      out.push(m);
      pos = pos.map((p) => fwd(m)[p]);
    }
    return out.join(' ');
  }
  const crossDone = (s) => crossEdges(s).map((p, k) => p === CROSS_GOAL[k]);

  function crossOneByOne(run) {
    for (let guard = 0; guard < 4; guard++) {
      const done = crossDone(run.s);
      if (done.every(Boolean)) return;
      const mask0 = done.reduce((m, ok, k) => m | (ok ? 1 << k : 0), 0);
      const best = cheapest([0, 1, 2, 3].filter((k) => !done[k]).map((k) => ({ k, moves: crossMoves(run.s, mask0 | (1 << k)) })));
      const c = centreAt(run.s, SIDES[best.k]);
      run.step(best.moves, `Brings the white and ${C(c)} edge to the bottom, next to the ${C(c)} centre.`);
    }
  }
  function crossPlanned(run) {
    if (crossDone(run.s).every(Boolean)) return;
    const m = crossMoves(run.s, 15);
    run.step(m, `Builds the whole white cross in ${len(m)} ${len(m) === 1 ? 'move' : 'moves'}, planned before the first turn.`);
  }

  // ---- Foundation: white corners ----

  const DFR = at(1, -1, 1), UFR = at(1, 1, 1);
  const cornerColours = (s, sq) => sq.map((i) => s[i]);
  const whiteCorners = (s) => PIECES.filter((sq) => sq.length === 3 && sq.some((i) => s[i] === 'W'));

  function whiteCornersStage(run) {
    for (let guard = 0; guard < 8 && !goals.corners(run.s); guard++) {
      const s = run.s;
      const todo = whiteCorners(s).filter((sq) => !(layer(sq) === -1 && solvedPiece(s, sq)));
      const upper = todo.filter((sq) => layer(sq) === 1);
      if (upper.length) {
        // each corner in the top layer: turn the cube so its slot is at the front right, turn the top until the corner
        // is above it, then repeat R U R' U' until it drops in white side down (or do it backwards once)
        const tries = upper.map((sq) => {
          const [a, b] = cornerColours(s, sq).filter((c) => c !== 'W');
          const y = Y.find((r) => { const t = apply(s, r); return [a, b].includes(t[CF]) && [a, b].includes(t[CR]); });
          const t1 = apply(s, y);
          const u = AUF.find((r) => { const t = apply(t1, r); return ['W', a, b].every((c) => UFR.some((i) => t[i] === c)); });
          let t = apply(t1, u), times = 0;
          while (!solvedPiece(t, DFR) && times < 6) { t = apply(t, ALGS.foundation.corner); times++; }
          // white facing the front takes five; the same moves backwards do it in one (0.6.2)
          const back = times === 5, alg = back ? ALGS.foundation.cornerBack : ALGS.foundation.corner;
          if (back) times = 1;
          return { moves: [y, u, ...Array(times).fill(alg)].join(' '), a, b, u, alg, back, times };
        });
        const best = cheapest(tries);
        const how = best.back
          ? `With the corner above its slot and its white square facing the front, do the sexy move backwards, U R U' R', once.${best.u ? ' Its first U joins the turn that lines the corner up.' : ''}`
          : "With the corner above its slot, repeat the sexy move, R U R' U', until it sits white side down.";
        run.step(best.moves, `Places the white, ${C(best.a)} and ${C(best.b)} corner. ${how}`, { alg: best.alg, times: best.times });
      } else {
        // every corner left is in the bottom layer but wrong: lift one out to the top first
        const sq = todo[0];
        const [a, b] = cornerColours(s, sq).filter((c) => c !== 'W');
        const y = Y.find((r) => { const t = apply(s, r); return ['W', a, b].every((c) => DFR.some((i) => t[i] === c)); });
        run.step(y + ' ' + ALGS.foundation.corner, `Lifts the white, ${C(a)} and ${C(b)} corner, which is in the wrong place or twisted, up into the top layer.`, { alg: ALGS.foundation.corner, times: 1 });
      }
    }
  }

  // ---- Foundation: middle layer ----

  const FR = at(1, 0, 1), UF = at(0, 1, 1);
  function middleStage(run) {
    for (let guard = 0; guard < 10 && !goals.twoLayers(run.s); guard++) {
      const s = run.s, top = s[CU];
      const upper = PIECES.filter((sq) => sq.length === 2 && layer(sq) === 1 && sq.every((i) => s[i] !== top));
      if (upper.length) {
        // turn the cube so the edge's side colour has its centre at the front, then the top until the edge is above it
        const tries = upper.map((sq) => {
          const side = sq.find((i) => dot(NRM[i], UP) !== 1), c = s[side], t0 = s[sq.find((i) => i !== side)];
          const y = toFront(s, c);
          const t1 = apply(s, y);
          const u = AUF.find((r) => { const t = apply(t1, r); return t[UF.find((i) => NRM[i][2] === 1)] === c && t[UF.find((i) => NRM[i][1] === 1)] === t0; });
          const t2 = apply(t1, u);
          const right = t2[CR] === t0;
          return { moves: [y, u, right ? ALGS.foundation.edgeRight : ALGS.foundation.edgeLeft].join(' '), c, t0, right };
        });
        const best = cheapest(tries);
        run.step(best.moves, `Moves the ${C(best.c)} and ${C(best.t0)} edge down to the ${best.right ? 'right' : 'left'} of the ${C(best.c)} centre.`, { alg: best.right ? ALGS.foundation.edgeRight : ALGS.foundation.edgeLeft, times: 1 });
      } else {
        // the edges left are all in the middle layer, in the wrong slot or flipped: swap one out with any top edge
        const sq = PIECES.find((p) => p.length === 2 && layer(p) === 0 && !solvedPiece(s, p));
        const cs = sq.map((i) => s[i]);
        const y = Y.find((r) => { const t = apply(s, r); return cs.every((c) => FR.some((i) => t[i] === c)); });
        run.step(y + ' ' + ALGS.foundation.edgeRight, `Takes the ${C(cs[0])} and ${C(cs[1])} edge, which is in the wrong place or flipped, up into the top layer.`, { alg: ALGS.foundation.edgeRight, times: 1 });
      }
    }
  }

  // ---- the last layer ----

  const TOP_EDGES = { b: 1, l: 3, r: 5, f: 7 };
  function yellowCrossBeginner(run) {
    for (let guard = 0; guard < 4 && !goals.topCross(run.s); guard++) {
      const s = run.s, top = s[CU];
      const up = (k) => s[TOP_EDGES[k]] === top;
      const n = 'blrf'.split('').filter(up).length;
      let pre = '', shape = 'dot';
      if (n === 2 && (up('l') && up('r') || up('b') && up('f'))) {
        shape = 'line';
        pre = AUF.find((u) => { const t = apply(s, u); return t[3] === top && t[5] === top; });
      } else if (n === 2) {
        shape = 'L';
        pre = AUF.find((u) => { const t = apply(s, u); return t[1] === top && t[3] === top; });
      }
      const made = goals.topCross(apply(s, pre + ' ' + ALGS.foundation.yellowCross)) ? 'completes the cross' : shape === 'dot' ? 'makes an L shape' : 'makes a line';
      const text = {
        dot: `With no yellow edges on top, F R U R' U' F' ${made}.`,
        L: pre ? `Turns the top until the yellow L points to the back and left. F R U R' U' F' then ${made}.` : `With the yellow L at the back and left, F R U R' U' F' ${made}.`,
        line: pre ? `Turns the top until the yellow line goes from left to right. F R U R' U' F' then ${made}.` : `With the yellow line going from left to right, F R U R' U' F' ${made}.`,
      }[shape];
      run.step(pre + ' ' + ALGS.foundation.yellowCross, text, { alg: ALGS.foundation.yellowCross, times: 1 });
    }
  }
  // the turn of the top that finishes a goal, if one does
  const finishWithTop = (s, goal) => AUF.find((u) => goals[goal](apply(s, u)));
  function lineUpEdges(run) {
    for (let guard = 0; guard < 4 && !goals.topEdges(run.s); guard++) {
      const s = run.s;
      const u = finishWithTop(s, 'topEdges');
      if (u != null) { run.step(u, 'Turns the top until every yellow edge matches the centre beside it.'); continue; }
      // two matching edges at the back and right: the sequence swaps the front and left ones
      const tries = [];
      for (const a of AUF) for (const y of Y) {
        const t = apply(s, a + ' ' + y);
        const ok = (n) => solvedPiece(t, at(n[0], 1, n[2]));
        if (!(ok([0, 0, -1]) && ok([1, 0, 0]))) continue;
        const after = apply(t, ALGS.foundation.lineUpEdges);
        const fin = finishWithTop(after, 'topEdges');
        if (fin != null) tries.push({ moves: [a, y, ALGS.foundation.lineUpEdges, fin].join(' ') });
      }
      const best = cheapest(tries);
      if (best) run.step(best.moves, 'Holds the two matching edges at the back and right, then the Sune, R U R\' U R U2 R\', swaps the other two.', { alg: ALGS.foundation.lineUpEdges, times: 1 });
      else {
        // the top is turned first when it has to be, so the two opposite edges really do match (Q12)
        const pre = AUF.find((u) => {
          const t = apply(s, u);
          const ok = (n) => solvedPiece(t, at(n[0], 1, n[2]));
          return (ok([0, 0, -1]) && ok([0, 0, 1])) || (ok([1, 0, 0]) && ok([-1, 0, 0]));
        });
        run.step((pre || '') + ' ' + ALGS.foundation.lineUpEdges, (pre ? 'Turns the top until two opposite edges match. The Sune, ' : 'With only opposite edges matching, the Sune, ') + 'R U R\' U R U2 R\', ' + (pre ? 'then ' : '') + 'sets up two matching edges side by side.', { alg: ALGS.foundation.lineUpEdges, times: 1 });
      }
    }
  }
  const placedCorner = (s, sq) => sq.map((i) => s[i]).sort().join() === sq.map((i) => centreAt(s, NRM[i])).sort().join();
  function placeCorners(run) {
    const A = ALGS.foundation.placeCorners;
    for (let guard = 0; guard < 3 && !goals.cornersPlaced(run.s); guard++) {
      const s = run.s;
      const tries = [];
      for (const y of Y) for (const times of [1, 2]) {
        const t = apply(s, y);
        if (!placedCorner(t, UFR)) continue;
        if (goals.cornersPlaced(apply(t, Array(times).fill(A).join(' ')))) tries.push({ moves: [y, ...Array(times).fill(A)].join(' '), times });
      }
      const best = cheapest(tries);
      if (best) run.step(best.moves, `Holds the corner already in its place at the front right, then repeats the Niklas, U R U' L' U R' U' L, until the other three are in place.`, { alg: A, times: best.times });
      else run.step(A, 'With no corner in its place yet, the Niklas, U R U\' L\' U R\' U\' L, puts one there.', { alg: A, times: 1 });
    }
  }
  function twistCorners(run) {
    const A = ALGS.foundation.twistCorner;
    const top = run.s[CU];
    const UFR_TOP = UFR.find((i) => NRM[i][1] === 1);
    const twisted = (s) => PIECES.filter((sq) => sq.length === 3 && layer(sq) === 1 && colourOn(s, sq, UP) !== top);
    if (goals.solved(run.s)) return;
    if (twisted(run.s).length) {
      // first hold a twisted corner at the front right; after that only the top turns, never the whole cube
      const y = Y.find((r) => colourOn(apply(run.s, r), UFR, UP) !== top);
      if (y) run.step(y, 'Holds a twisted corner at the front right of the top. Keep the cube this way until the end.');
      for (let guard = 0; guard < 4 && twisted(run.s).length; guard++) {
        let times = 0, t = run.s;
        while (t[UFR_TOP] !== top && times < 4) { t = apply(t, A); times++; }
        // yellow facing the front takes four; the same moves backwards take two (0.6.2)
        const back = times === 4, alg = back ? ALGS.foundation.twistCornerBack : A;
        if (back) times = 2;
        run.step(Array(times).fill(alg).join(' '), (back
          ? "With the yellow square facing the front, D' R' D R twice turns it to face up."
          : "With the yellow square facing the right, R' D' R D twice turns it to face up.") + ' The lower layers look mixed up until every corner is done.', { alg, times });
        if (!twisted(run.s).length) break;
        const u = AUF.find((r) => colourOn(apply(run.s, r), UFR, UP) !== top);
        run.step(u, 'Turns only the top to bring the next twisted corner to the front right.');
      }
    }
    const fin = finishWithTop(run.s, 'solved');
    if (fin) run.step(fin, 'Turns the top to line it up, solving the cube.');
  }

  // ---- Intermediate: F2L pairs ----

  const SLOT_TAKE = { '1,1': "R U R'", '-1,1': "L' U' L", '1,-1': "R' U' R", '-1,-1': "L U L'" };
  const pairDone = (s, a, b) => { const c = find(s, ['W', a, b]), e = find(s, [a, b]); return layer(c) === -1 && solvedPiece(s, c) && layer(e) === 0 && solvedPiece(s, e); };
  const F2L_TABLE = () => {
    if (!F2L_TABLE.t) {
      F2L_TABLE.t = {};
      for (const c of ALGS.f2l) F2L_TABLE.t[c.corner + ',' + c.edge] = c;
    }
    return F2L_TABLE.t;
  };
  // the pair for the slot between the side centres a (front) and b (right), solved from the case table
  function pairFromTable(s, a, b) {
    const y = Y.find((r) => { const t = apply(s, r); return t[CF] === a && t[CR] === b; });
    const t = apply(s, y);
    const c = find(t, ['W', a, b]), e = find(t, [a, b]);
    const inReach = (layer(c) === 1 || c.join() === DFR.join()) && (layer(e) === 1 || e.join() === FR.join());
    if (!inReach) return null;
    const tries = AUF.map((u) => {
      const t2 = apply(t, u);
      const cc = find(t2, ['W', a, b]).find((i) => t2[i] === 'W'), ee = find(t2, [a, b]).find((i) => t2[i] === a);
      const row = F2L_TABLE()[cc + ',' + ee];
      return row ? { moves: [y, u, row.alg].join(' '), case: row.id } : null;
    });
    return cheapest(tries);
  }
  function f2lStage(run) {
    for (let guard = 0; guard < 12 && !goals.twoLayers(run.s); guard++) {
      const s = run.s;
      const sides = SIDES.map((n) => centreAt(s, n));
      const pairs = [0, 1, 2, 3].map((k) => [sides[k], sides[(k + 1) % 4]]).filter(([a, b]) => !pairDone(s, a, b));
      const best = cheapest(pairs.map(([a, b]) => { const r = pairFromTable(s, a, b); return r && Object.assign(r, { a, b }); }));
      if (best) {
        run.step(best.moves, `Pairs the white, ${C(best.a)} and ${C(best.b)} corner with its edge and inserts them between the ${C(best.a)} and ${C(best.b)} centres.`, { case: best.case });
        continue;
      }
      // every pair left has a piece stuck in another slot: lift one out to the top without disturbing the rest
      const [a, b] = pairs[0];
      const c = find(s, ['W', a, b]), e = find(s, [a, b]);
      const stuck = layer(c) !== 1 ? c : e;
      const p = POS[stuck[0]];
      const home = stuck.every((i) => [a, b, 'W'].includes(centreAt(s, NRM[i])));
      run.step(SLOT_TAKE[p[0] + ',' + p[2]], `Lifts the ${stuck.length === 3 ? 'corner' : 'edge'} of the ${C(a)} and ${C(b)} pair ${home ? 'out of its slot, because its edge is in another one' : 'out of the wrong slot, up into the top layer'}.`);
    }
  }

  // ---- Intermediate: 2-look OLL and PLL ----

  // tries each algorithm of one look from each turn of the top, keeping the shortest that finishes the goal
  function look(s, list, goal, finish) {
    const tries = [];
    for (const u of AUF) for (const row of list) {
      let t = apply(s, u + ' ' + row.alg), fin = '';
      if (finish) { fin = finishWithTop(t, goal); if (fin == null) continue; t = apply(t, fin); }
      if (goals[goal](t)) tries.push({ moves: [u, row.alg, fin].join(' '), case: row.id, name: row.name });
    }
    return cheapest(tries);
  }
  function ollStage(run, goal) {
    const list = ALGS.oll.filter((r) => r.look === (goal === 'topCross' ? 1 : 2));
    for (let guard = 0; guard < 3 && !goals[goal](run.s); guard++) {
      const best = look(run.s, list, goal);
      if (best) {
        run.step(best.moves, goal === 'topCross'
          ? `Recognises the yellow ${best.name === 'Line' ? 'line' : 'L shape'} and completes the cross.`
          : `Recognises the ${best.name} case and turns the whole top face yellow.`, { case: best.case });
      } else if (goal === 'topCross') {
        const line = list[0];
        run.step(line.alg, 'With no yellow edges on top, the line algorithm makes an L shape first.', { case: line.id });
      }
    }
  }
  function pllStage(run, goal) {
    const s = run.s;
    if (goals[goal](s)) return;
    if (goal === 'solved') {
      const fin = finishWithTop(s, 'solved');
      if (fin != null) { run.step(fin, 'Turns the top to line it up, solving the cube.'); return; }
    }
    const list = ALGS.pll.filter((r) => r.look === (goal === 'cornersMatched' ? 1 : 2));
    const best = look(s, list, goal, goal === 'solved');
    if (best) run.step(best.moves, goal === 'cornersMatched'
      ? `Recognises a ${best.name} and swaps the corners into the right order.`
      : `Recognises ${best.name[0] === 'H' ? 'an' : 'a'} ${best.name} and moves the edges into place.`, { case: best.case });
  }

  // ---- the stages in order ----

  const WORK = {
    foundation: {
      cross: crossOneByOne, corners: whiteCornersStage, twoLayers: middleStage, topCross: yellowCrossBeginner,
      topEdges: lineUpEdges, cornersPlaced: placeCorners, solved: twistCorners,
    },
    intermediate: {
      cross: crossPlanned, twoLayers: f2lStage, topCross: (r) => ollStage(r, 'topCross'), topFace: (r) => ollStage(r, 'topFace'),
      cornersMatched: (r) => pllStage(r, 'cornersMatched'), solved: (r) => pllStage(r, 'solved'),
    },
  };

  function solve(state, level) {
    level = WORK[level] ? level : 'foundation';
    const s = String(state || '');
    if (typeof CUBE_CHECK !== 'undefined') {
      const c = CUBE_CHECK.cube(s);
      if (!c.ok) return c;
    }
    const run = Run(s);
    const stages = [];
    let pending = [];
    hold(run);
    pending = run.steps.splice(0);
    for (const id of STAGES[level]) {
      if (goals[id](run.s)) continue;
      WORK[level][id](run);
      if (!goals[id](run.s)) return { ok: false, code: 'solver', text: 'Lastlayer could not work out this step. Please check the colours and try again.', stage: id };
      const steps = pending.concat(run.steps.splice(0));
      pending = [];
      stages.push({ id, name: NAMES[level][id], text: TEXT[level][id], steps, moves: steps.map((x) => x.moves).join(' ') });
    }
    const moves = stages.map((x) => x.moves).join(' ');
    return { ok: true, level, stages, moves, count: len(moves) };
  }

  return {
    solve,
    next: (s, level) => { const r = solve(s, level); return r.ok ? r.stages[0] || null : r; },
    NAMES,
  };
})();
