/* Lastlayer · check.js (0.2.0, Q02)
   Checks a cube a person has tapped in, before the solver trusts it: all 54 squares, or the 21 of "Just the last layer"
   (the top face and the top row of each side). When something's wrong it names one square, in words a person holding
   the cube can act on, and returns which square so the screen (Q05) can point at it.
   Plain script (not a module): files share one global scope and load in the order listed in index.html.

   CUBE_CHECK.cube(s) and CUBE_CHECK.lastLayer(s, front) return { ok: true } or { ok: false, code, square, text }.
   s is a string of colour letters (W Y G B R O) in CUBE's square order; any other character is a square not filled in.

   The checks, in order: every square filled in; six different centres, arranged as on a standard cube; nine of each
   colour; every edge and corner a real piece, each once; then the three things a cube that was taken apart and put back
   can get wrong (a flipped edge, a twisted corner, two pieces swapped). The square named is the one whose change
   would most likely fix it: the search tries single changes (or swaps) and prefers the one that leaves the cube valid
   with the most pieces in place. */
const CUBE_CHECK = (() => {
  const { FACES, HOLDS, COLOURS, POS, NRM } = CUBE;
  const FACE_WORD = { U: 'top', R: 'right', F: 'front', D: 'bottom', L: 'left', B: 'back' };
  const SPOT = ['top-left', 'top-middle', 'top-right', 'middle-left', 'centre', 'middle-right', 'bottom-left', 'bottom-middle', 'bottom-right'];
  const CENTRES = [4, 13, 22, 31, 40, 49];
  // Kociemba's piece order (the same as cubejs): each corner's squares clockwise from its top or bottom square,
  // each edge's from its top or bottom square (front or back for the middle layer)
  const CORNERS = [[8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11], [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51]];
  const EDGES = [[5, 10], [7, 19], [3, 37], [1, 46], [32, 16], [28, 25], [30, 43], [34, 52], [23, 12], [21, 41], [50, 39], [48, 14]];
  const LETTERS = 'WYGBRO';

  // "the top-left square on the front face"
  const where = (i) => 'the ' + SPOT[i % 9] + ' square on the ' + FACE_WORD[FACES[(i / 9) | 0]] + ' face';
  const colour = (c) => COLOURS[c] || 'blank';
  const list = (cs) => (cs.length === 2 ? cs.join(' and ') : cs.slice(0, -1).join(', ') + ' and ' + cs[cs.length - 1]);
  const named = (s, sq) => list(sq.map((i) => colour(s[i])));
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  const fail = (code, square, text) => ({ ok: false, code, square, text });

  // The centres are fine when they match one of the 24 ways a standard cube can be held.
  const centresOk = (s) => HOLDS.some((h) => CENTRES.every((i) => h[i] === s[i]));

  // Reads the pieces against the centres. Returns null when the centres aren't usable, else
  // { corners: [{ at, piece, twist } | { at, bad }], edges: […] } where piece is the Kociemba piece number, or bad is
  // 'none' (no such piece) or 'mirror' (a corner with its colours in an order a real one can't have).
  function read(s) {
    if (!centresOk(s)) return null;
    const face = {};
    CENTRES.forEach((i, f) => (face[s[i]] = FACES[f]));
    const f = (i) => face[s[i]];
    const corners = CORNERS.map((sq, at) => {
      const fs = sq.map(f);
      if (fs.some((x) => !x)) return { at, bad: 'none' };
      const tw = fs.findIndex((x) => x === 'U' || x === 'D');
      if (tw < 0) return { at, bad: 'none' };
      const rot = [0, 1, 2].map((k) => fs[(tw + k) % 3]).join('');
      for (let p = 0; p < 8; p++) {
        const want = CORNERS[p].map((i) => FACES[(i / 9) | 0]);
        if (want.join('') === rot) return { at, piece: p, twist: tw };
        if ([...want].sort().join() === [...fs].sort().join()) return { at, bad: 'mirror' };
      }
      return { at, bad: 'none' };
    });
    const edges = EDGES.map((sq, at) => {
      const fs = sq.map(f).join('');
      for (let p = 0; p < 12; p++) {
        const want = EDGES[p].map((i) => FACES[(i / 9) | 0]).join('');
        if (want === fs) return { at, piece: p, flip: 0 };
        if (want === fs[1] + fs[0]) return { at, piece: p, flip: 1 };
      }
      return { at, bad: 'none' };
    });
    return { corners, edges };
  }
  const parity = (perm) => {
    let odd = 0;
    const seen = [];
    for (let i = 0; i < perm.length; i++) {
      if (seen[i]) continue;
      let len = 0;
      for (let j = i; !seen[j]; j = perm[j]) (seen[j] = 1), len++;
      odd ^= (len - 1) & 1;
    }
    return odd;
  };

  // How sure a fix looks: valid with the most pieces in place wins
  const inPlace = (s) => {
    const r = read(s);
    if (!r) return 0;
    return r.corners.filter((c) => c.piece === c.at && c.twist === 0).length + r.edges.filter((e) => e.piece === e.at && !e.flip).length;
  };
  // In "Just the last layer" only its 21 squares can be named, so they come first
  let ONLY = null;
  const shown = (c) => (!ONLY || ONLY.includes(c.square) ? 1 : 0);
  const best = (cands) => cands.sort((a, b) => shown(b) - shown(a) || b.valid - a.valid || b.score - a.score || a.square - b.square)[0];
  const tryState = (t, square, extra) => ({ square, valid: problem(t, true) ? 0 : 1, score: inPlace(t), ...extra });
  const set = (s, i, c) => s.slice(0, i) + c + s.slice(i + 1);
  const swap = (s, i, j) => set(set(s, i, s[j]), j, s[i]);
  // the best square among `squares` to swap with any other square of a different colour
  function bestSwap(s, squares) {
    const c = [];
    for (const i of squares)
      for (let j = 0; j < 54; j++) if (j !== i && !CENTRES.includes(j) && s[j] !== s[i] && (!ONLY || ONLY.includes(j))) c.push(tryState(swap(s, i, j), i));
    return best(c);
  }

  // Finds the first problem. With quick set, only says whether there is one (the search uses it to test a fix).
  function problem(s, quick) {
    // every square filled in
    const empty = [...s].findIndex((c) => !LETTERS.includes(c));
    if (empty >= 0) return quick || fail('empty', empty, cap(where(empty)) + ' has no colour yet.');

    // the centres: six different colours, as a standard cube has them
    if (!centresOk(s)) {
      if (quick) return true;
      const dup = CENTRES.find((i, k) => CENTRES.slice(0, k).some((j) => s[j] === s[i]));
      if (dup !== undefined)
        return fail('centres', dup, 'Two centre squares are ' + colour(s[dup]) + ". Each face's centre is a different colour, so " + where(dup) + ' looks wrong.');
      // six colours, wrongly placed: name the centre whose swap with another puts them right
      let i = CENTRES[0];
      for (const a of CENTRES) for (const b of CENTRES) if (a < b && centresOk(swap(s, a, b)) && i === CENTRES[0]) i = a;
      return fail(
        'centres',
        i,
        "The centres can't sit like this on a standard cube, where white is opposite yellow, green opposite blue and red opposite orange. Check " +
          where(i) +
          '.'
      );
    }

    // nine of each colour
    const n = {};
    for (const c of s) n[c] = (n[c] || 0) + 1;
    const over = [...LETTERS].filter((c) => n[c] > 9 || 0),
      under = [...LETTERS].filter((c) => (n[c] || 0) < 9);
    if (over.length) {
      if (quick) return true;
      const c = [];
      for (let i = 0; i < 54; i++)
        if (!CENTRES.includes(i) && over.includes(s[i])) for (const u of under) c.push(tryState(set(s, i, u), i, { to: u, real: realPieceAt(set(s, i, u), i) }));
      const pick = c.sort((a, b) => shown(b) - shown(a) || b.valid - a.valid || b.real - a.real || b.score - a.score || a.square - b.square)[0];
      const many = over.map((o) => n[o] + ' ' + colour(o)).join(' and ');
      return fail(
        'count',
        pick.square,
        'There are ' + many + ' squares, but a cube has nine of each colour. ' + cap(where(pick.square)) + ' looks wrong' + (pick.valid || pick.real ? '; it may be ' + colour(pick.to) : '') + '.'
      );
    }

    // every piece real, and each only once
    const r = read(s);
    const pieces = [...r.corners.map((p) => ({ ...p, sq: CORNERS[p.at], kind: 'corner' })), ...r.edges.map((p) => ({ ...p, sq: EDGES[p.at], kind: 'edge' }))];
    const bad = pieces.find((p) => p.bad);
    if (bad) {
      if (quick) return true;
      const pick = bestSwap(s, bad.sq);
      const why =
        bad.bad === 'mirror'
          ? 'The ' + named(s, bad.sq) + " corner has its colours in an order a real corner can't have."
          : 'No ' + bad.kind + ' on a real cube is ' + named(s, bad.sq) + '.';
      return fail('piece', pick.square, why + ' ' + cap(where(pick.square)) + ' looks wrong.');
    }
    const twin = pieces.find((p, k) => pieces.slice(0, k).some((q) => q.kind === p.kind && q.piece === p.piece));
    if (twin) {
      if (quick) return true;
      const both = pieces.filter((q) => q.kind === twin.kind && q.piece === twin.piece);
      const pick = bestSwap(s, [...both[0].sq, ...both[1].sq]);
      return fail('duplicate', pick.square, 'There are two ' + named(s, twin.sq) + ' ' + twin.kind + 's, but a cube has only one. ' + cap(where(pick.square)) + ' looks wrong.');
    }

    // what a cube put back together wrongly can do, but turning never can. Nothing in the colours says which piece it is,
    // so the words say it could be any of them, and the one named is only where to start (Q12)
    const layer = () => (ONLY ? ' in the top layer' : '');
    const apart = " A turned cube can't do this, so you probably tapped a square wrongly.";
    const corners = r.corners,
      edges = r.edges;
    if (edges.reduce((a, e) => a + e.flip, 0) % 2) {
      if (quick) return true;
      // the edge whose flip puts the most pieces in place
      const pick = best(edges.map((e) => tryState(swap(s, EDGES[e.at][0], EDGES[e.at][1]), EDGES[e.at][0], { at: e.at })));
      return fail('flip', pick.square, 'One edge is flipped.' + apart + ' It could be any edge' + layer() + ', so compare each one with your cube. Start with the ' + named(s, EDGES[pick.at]) + ' edge, at ' + where(pick.square) + '.');
    }
    if (corners.reduce((a, c) => a + c.twist, 0) % 3) {
      if (quick) return true;
      const c = [];
      for (const k of corners) {
        const [a, b, d] = CORNERS[k.at];
        for (const t of [set(set(set(s, a, s[d]), b, s[a]), d, s[b]), set(set(set(s, a, s[b]), b, s[d]), d, s[a])]) c.push(tryState(t, a, { at: k.at }));
      }
      const pick = best(c);
      return fail('twist', pick.square, 'One corner is twisted.' + apart + ' It could be any corner' + layer() + ', so compare each one with your cube. Start with the ' + named(s, CORNERS[pick.at]) + ' corner, at ' + where(pick.square) + '.');
    }
    if (parity(corners.map((c) => c.piece)) !== parity(edges.map((e) => e.piece))) {
      if (quick) return true;
      // the two pieces of a kind whose swap puts the most pieces in place
      const c = [];
      for (const [kind, ps, sqs] of [['edge', edges, EDGES], ['corner', corners, CORNERS]])
        for (const a of ps)
          for (const b of ps)
            if (a.at < b.at) {
              let t = s;
              sqs[a.at].forEach((i, k) => (t = set(t, i, s[sqs[b.at][k]])));
              sqs[b.at].forEach((i, k) => (t = set(t, i, s[sqs[a.at][k]])));
              c.push(tryState(t, sqs[a.at][0], { kind, a: sqs[a.at], b: sqs[b.at] }));
            }
      const pick = best(c);
      return fail(
        'swap',
        pick.square,
        'Two pieces look swapped.' + apart + ' It could be any two' + layer() + ', so compare each one with your cube. Start with the ' + named(s, pick.a) + ' ' + pick.kind + ' and the ' + named(s, pick.b) + ' ' + pick.kind + ', at ' + where(pick.square) + '.'
      );
    }
    return quick ? false : null;
  }
  // after a change to square i, is the piece it belongs to a real one?
  function realPieceAt(t, i) {
    const r = read(t);
    if (!r) return 0;
    const c = CORNERS.findIndex((sq) => sq.includes(i)),
      e = EDGES.findIndex((sq) => sq.includes(i));
    const p = c >= 0 ? r.corners[c] : r.edges[e];
    return p && !p.bad ? 1 : 0;
  }

  const cube = (s) => problem(String(s || '').padEnd(54, '.').slice(0, 54)) || { ok: true };

  // "Just the last layer": 21 squares, the top face (9) then the top row of the front, right, back and left faces
  // (3 each, left to right as you look at that face). The first two layers are taken as solved. Top is the top
  // centre's colour; front is the colour of the front centre, which the screen asks for (green when unsaid, or the
  // first colour that fits). The answer's square is a number from 0 to 20 in the same order.
  const LL_SQUARES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 18, 19, 20, 9, 10, 11, 45, 46, 47, 36, 37, 38];
  function lastLayer(s21, front) {
    s21 = String(s21 || '').padEnd(21, '.').slice(0, 21);
    const top = s21[4];
    if (!LETTERS.includes(top)) return fail('empty', 4, 'The centre of the top face has no colour yet.');
    const holds = HOLDS.filter((h) => h[4] === top);
    const hold = holds.find((h) => h[22] === (front || 'G')) || holds[0];
    let s = hold;
    LL_SQUARES.forEach((i, k) => (s = s.slice(0, i) + s21[k] + s.slice(i + 1)));
    // The 21 squares of a finished lower part always hold the same number of each colour. Two or more too many means
    // it probably isn't finished, and then every square may be right, so none is named (Q12)
    if ([...s21].every((c) => LETTERS.includes(c))) {
      const count = (cs) => (c) => cs.filter((x) => x === c).length;
      const has = count([...s21]),
        want = count(LL_SQUARES.map((i) => hold[i]));
      if ([...LETTERS].reduce((n, c) => n + Math.max(0, has(c) - want(c)), 0) > 1)
        return fail('layers', null, "These squares don't fit a cube with its first two layers solved. If yours aren't solved yet, go back and choose Solve my cube. If they are, check the colours you tapped.");
    }
    ONLY = LL_SQUARES;
    let p;
    try {
      p = problem(s);
    } finally {
      ONLY = null;
    }
    if (!p) return { ok: true, cube: s };
    const k = LL_SQUARES.indexOf(p.square);
    // a problem the 21 squares can't show (it would need a square in the first two layers) is still named on one of them
    return { ...p, square: k >= 0 ? k : 4, text: p.text.replace(/([Tt])he (top|middle|bottom)-(left|middle|right) square on the (front|right|back|left) face/g, (m, t, row, col, f) => (row === 'top' ? t + 'he ' + col + ' square of the ' + f + " face's top row" : m)).replace(/(top|bottom)-(left|middle|right) square on the top face/g, (m, row, col) => (row === 'top' ? 'back ' : 'front ') + col + ' square on the top face').replace(/middle-(left|right) square on the top face/g, 'middle $1 square on the top face') };
  }

  return { cube, lastLayer, LL_SQUARES, where, SPOT };
})();
