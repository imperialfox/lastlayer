/* Lastlayer · cube.js (0.2.0, Q02)
   The cube model every later part stands on: 54 squares, standard move notation, and the goal check for each stage.
   Plain script (not a module): files share one global scope and load in the order listed in index.html.

   A cube is a string of 54 colour letters (W Y G B R O for white, yellow, green, blue, red, orange), nine per face in
   the usual order U R F D L B (top, right, front, bottom, left, back), each face read row by row as you look straight at
   it: the top face with the back edge at the top, the bottom face with the front edge at the top, the sides with the top
   face above them. That is the same order as cubejs's own strings, so the two can be compared square for square.

   Solved, Lastlayer holds the cube the way its lessons do: yellow on top, white underneath, green in front, orange on
   the right, red on the left and blue behind (the standard colour scheme, turned white side down).

   Moves are worked out from where each square sits in space rather than typed in as tables, so every face turn, wide
   move, slice and rotation comes from the same few lines and can't disagree with the others. The tests check the
   result against cubejs on 1,000 random sequences. */
const CUBE = (() => {
  const FACES = [...'URFDLB'];
  const SOLVED = 'YYYYYYYYYOOOOOOOOOGGGGGGGGGWWWWWWWWWRRRRRRRRRBBBBBBBBB';
  const COLOURS = { W: 'white', Y: 'yellow', G: 'green', B: 'blue', R: 'red', O: 'orange' };
  // each face's outward direction, with x to the right, y up and z towards you
  const NORMAL = { U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1] };

  // where square i sits: the piece's position (each of x, y, z is -1, 0 or 1) and the way the square faces
  const POS = [],
    NRM = [];
  for (let f = 0; f < 6; f++)
    for (let i = 0; i < 9; i++) {
      const r = (i / 3) | 0,
        c = i % 3;
      const p = {
        U: [c - 1, 1, r - 1],
        R: [1, 1 - r, 1 - c],
        F: [c - 1, 1 - r, 1],
        D: [c - 1, -1, 1 - r],
        L: [-1, 1 - r, c - 1],
        B: [1 - c, 1 - r, -1],
      }[FACES[f]];
      POS.push(p);
      NRM.push(NORMAL[FACES[f]]);
    }
  const key = (p, n) => p.join() + '|' + n.join();
  const AT = {};
  POS.forEach((p, i) => (AT[key(p, NRM[i])] = i));
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // a quarter turn clockwise, as seen looking at the end of axis a: v → a(a·v) − a×v
  const turn = (a, v) => {
    const d = dot(a, v);
    return [a[0] * d - (a[1] * v[2] - a[2] * v[1]), a[1] * d - (a[2] * v[0] - a[0] * v[2]), a[2] * d - (a[0] * v[1] - a[1] * v[0])];
  };

  // every move: the face it turns like, and which layers along that face's axis it takes (1 = the face itself)
  const LIKE = {
    U: ['U', [1]], R: ['R', [1]], F: ['F', [1]], D: ['D', [1]], L: ['L', [1]], B: ['B', [1]],
    M: ['L', [0]], E: ['D', [0]], S: ['F', [0]],
    u: ['U', [1, 0]], r: ['R', [1, 0]], f: ['F', [1, 0]], d: ['D', [1, 0]], l: ['L', [1, 0]], b: ['B', [1, 0]],
    x: ['R', [1, 0, -1]], y: ['U', [1, 0, -1]], z: ['F', [1, 0, -1]],
  };
  // the axis each move turns about, so moves on the same axis can be merged when simplifying
  const AXIS = {};
  for (const m in LIKE) AXIS[m] = 'xyz'[NORMAL[LIKE[m][0]].findIndex((v) => v !== 0)];
  // PERM[m][j] = the square whose colour lands on square j after one quarter turn of m
  const PERM = {};
  for (const m in LIKE) {
    const a = NORMAL[LIKE[m][0]],
      layers = LIKE[m][1],
      perm = new Array(54);
    for (let i = 0; i < 54; i++) {
      if (layers.includes(dot(POS[i], a))) perm[AT[key(turn(a, POS[i]), turn(a, NRM[i]))]] = i;
      else perm[i] = i;
    }
    PERM[m] = perm;
  }

  // ---- reading and writing moves ----

  // A move string is moves separated by spaces (spaces are optional between moves): a letter, then 2 for a half turn
  // and ' for anticlockwise. Wide moves can be written r or Rw. Brackets group moves and can repeat them: (R U R' U')3.
  // The ’ and ′ an iPhone keyboard types count as '. A move is { m, n }: the move letter (wide moves as r, u …) and
  // quarter turns clockwise, 1 to 3.
  function parse(str) {
    if (Array.isArray(str)) return str.map((mv) => ({ m: mv.m, n: mv.n }));
    const s = String(str == null ? '' : str).replace(/[’′‘`]/g, "'");
    let i = 0;
    const fail = (why) => {
      const e = new Error(why);
      e.at = i;
      throw e;
    };
    const count = () => {
      const m = /^\d+/.exec(s.slice(i));
      if (!m) return 1;
      i += m[0].length;
      return +m[0];
    };
    function seq(close) {
      const out = [];
      while (i < s.length) {
        const ch = s[i];
        if (/\s|,/.test(ch)) { i++; continue; }
        if (ch === '(' || ch === '[') {
          i++;
          const inner = seq(ch === '(' ? ')' : ']');
          const times = count();
          for (let k = 0; k < times; k++) out.push(...inner.map((mv) => ({ m: mv.m, n: mv.n })));
          continue;
        }
        if (ch === ')' || ch === ']') {
          if (ch !== close) fail('“' + ch + '” closes a bracket that was never opened.');
          i++;
          return out;
        }
        let m = ch;
        if ('XYZ'.includes(m)) m = m.toLowerCase();
        if (!LIKE[m]) fail('“' + ch + '” is not a move.');
        i++;
        if (s[i] === 'w') {
          if (!'URFDLB'.includes(m)) fail('“' + m + 'w” is not a move.');
          m = m.toLowerCase();
          i++;
        }
        let n = 1;
        const num = /^\d+/.exec(s.slice(i));
        if (num) {
          n = +num[0] % 4;
          i += num[0].length;
        }
        if (s[i] === "'") {
          n = (4 - n) % 4;
          i++;
        }
        if (n) out.push({ m, n });
      }
      if (close) fail('A bracket was opened and never closed.');
      return out;
    }
    return seq('');
  }

  // Moves back to a string: R, R2 and R' (anticlockwise half turns are written R2).
  const print = (moves) =>
    parse(moves)
      .map(({ m, n }) => m + ['', '', '2', "'"][n])
      .join(' ');

  const invert = (moves) =>
    parse(moves)
      .reverse()
      .map(({ m, n }) => ({ m, n: (4 - n) % 4 }));

  // Merges what can be merged: R R becomes R2, R R' disappears, and moves on the same axis turn independently, so
  // R L R' becomes L. Rotations and wide moves are kept as they are, only merged with the same move.
  function simplify(moves) {
    let list = parse(moves);
    for (let changed = true; changed; ) {
      changed = false;
      const out = [];
      for (const mv of list) {
        // look back through the moves on the same axis for one of the same letter
        let j = out.length - 1;
        while (j >= 0 && out[j].m !== mv.m && AXIS[out[j].m] === AXIS[mv.m]) j--;
        if (j >= 0 && out[j].m === mv.m) {
          out[j] = { m: mv.m, n: (out[j].n + mv.n) % 4 };
          if (!out[j].n) out.splice(j, 1);
          changed = true;
        } else out.push({ m: mv.m, n: mv.n });
      }
      list = out;
    }
    return list;
  }

  // ---- turning the cube ----

  function apply(state, moves) {
    let s = state.split('');
    for (const { m, n } of parse(moves)) {
      const p = PERM[m];
      for (let k = 0; k < n; k++) s = p.map((from) => s[from]);
    }
    return s.join('');
  }

  // ---- stage goals ----

  // The colour of the centre on the face pointing direction n (after slices and rotations, centres move too).
  const centre = (s, n) => s[AT[key(n, n)]];
  const faceOf = (n) => FACES.find((f) => dot(NORMAL[f], n) === 1);
  // the pieces: each is the list of its squares, grouped by position
  const PIECES = (() => {
    const by = {};
    POS.forEach((p, i) => (by[p.join()] = by[p.join()] || []).push(i));
    return Object.values(by).filter((sq) => sq.length > 1);
  })();
  // a piece is solved when each of its squares matches the centre of the face it's on
  const pieceSolved = (s, sq) => sq.every((i) => s[i] === centre(s, NRM[i]));
  // The base is the face the first layer is built on: the face whose centre is white, unless another colour is given.
  function frame(s, base) {
    const want = base || 'W';
    const f = FACES.find((x) => centre(s, NORMAL[x]) === want);
    if (!f) return null;
    const b = NORMAL[f],
      up = b.map((v) => -v);
    // each piece's layer counted from the base: 1 the first layer, 0 the middle, -1 the last
    const layer = (sq) => dot(POS[sq[0]], b);
    return { b, up, top: faceOf(up), layer, topColour: centre(s, up) };
  }
  const isEdge = (sq) => sq.length === 2,
    isCorner = (sq) => sq.length === 3;

  // Each goal says whether a stage is finished, counting the stages before it (so "corners" means the cross and the
  // corners). They work however the cube is held. AUF: a turn of the last layer is allowed only where named.
  const goals = {
    cross: (s, base) => {
      const F = frame(s, base);
      return !!F && PIECES.every((sq) => !(isEdge(sq) && F.layer(sq) === 1) || pieceSolved(s, sq));
    },
    corners: (s, base) => {
      const F = frame(s, base);
      return !!F && PIECES.every((sq) => F.layer(sq) !== 1 || pieceSolved(s, sq));
    },
    twoLayers: (s, base) => {
      const F = frame(s, base);
      return !!F && PIECES.every((sq) => F.layer(sq) === -1 || pieceSolved(s, sq));
    },
    // the last layer's edges show its colour on top (the yellow cross; 2-look OLL's first look)
    topCross: (s, base) => {
      const F = frame(s, base);
      return goals.twoLayers(s, base) && lastLayer(F, isEdge).every((sq) => sq.every((i) => dot(NRM[i], F.up) !== 1 || s[i] === F.topColour));
    },
    // the yellow cross with each edge lined up with the centre beside it
    topEdges: (s, base) => {
      const F = frame(s, base);
      return goals.twoLayers(s, base) && lastLayer(F, isEdge).every((sq) => pieceSolved(s, sq));
    },
    // the whole top face one colour (2-look OLL done)
    topFace: (s, base) => {
      const F = frame(s, base);
      return goals.twoLayers(s, base) && lastLayer(F, () => true).every((sq) => sq.every((i) => dot(NRM[i], F.up) !== 1 || s[i] === F.topColour));
    },
    // the edges lined up, and each corner in its place, perhaps still twisted
    cornersPlaced: (s, base) => {
      const F = frame(s, base);
      return goals.topEdges(s, base) && lastLayer(F, isCorner).every((sq) => placed(s, sq));
    },
    // the top face done and the corners in the right places relative to each other, after a turn of the top if needed
    // (2-look PLL's first look)
    cornersMatched: (s, base) => {
      const F = frame(s, base);
      if (!goals.topFace(s, base)) return false;
      for (let k = 0; k < 4; k++) {
        const t = k ? apply(s, F.top + ['', '', '2', "'"][k]) : s;
        if (lastLayer(F, isCorner).every((sq) => placed(t, sq))) return true;
      }
      return false;
    },
    solved: (s) => isSolved(s),
  };
  const lastLayer = (F, kind) => PIECES.filter((sq) => kind(sq) && F.layer(sq) === -1);
  // a piece is in its place when its colours are the colours of the centres around it, in any order
  const placed = (s, sq) =>
    sq
      .map((i) => s[i])
      .sort()
      .join() ===
    sq
      .map((i) => centre(s, NRM[i]))
      .sort()
      .join();

  // the stages in teaching order for each level, as the solver (Q03) walks them
  const STAGES = {
    foundation: ['cross', 'corners', 'twoLayers', 'topCross', 'topEdges', 'cornersPlaced', 'solved'],
    intermediate: ['cross', 'twoLayers', 'topCross', 'topFace', 'cornersMatched', 'solved'],
  };
  // The first stage that isn't finished yet, or null when the cube is solved.
  const firstUnsolved = (s, level, base) => (STAGES[level || 'foundation'] || STAGES.foundation).find((g) => !goals[g](s, base)) || null;

  // Solved means every face is one colour, however the cube is held.
  function isSolved(s) {
    for (let f = 0; f < 6; f++) for (let i = 1; i < 9; i++) if (s[f * 9 + i] !== s[f * 9]) return false;
    return true;
  }

  // the 24 ways the solved cube can be held, for the check (centres) and for "Just the last layer" (Q05)
  const HOLDS = (() => {
    const out = [];
    for (const a of ['', 'x', 'x2', "x'", 'z', "z'"]) for (const b of ['', 'y', 'y2', "y'"]) out.push(apply(SOLVED, a + ' ' + b));
    return out;
  })();

  return {
    FACES, SOLVED, COLOURS, HOLDS, STAGES, PIECES,
    // for the check and the tests: where each square sits and which way it faces
    POS, NRM,
    parse, print, invert, simplify, apply, isSolved, goals, firstUnsolved,
    moves: Object.keys(LIKE),
    isValidMove: (m) => !!LIKE[m],
    // which way a move turns and which layers it takes, for the 3D cube (Q05): the axis it turns clockwise about, as
    // seen looking at that axis's end, and the layers along it (1 = the face that way, 0 the middle, -1 the far face)
    turnOf: (m) => (LIKE[m] ? { axis: NORMAL[LIKE[m][0]].slice(), layers: LIKE[m][1].slice() } : null),
  };
})();
