/* Lastlayer · cases.js (0.10.0, Q11)
   Every case Lastlayer knows, in five sets, for the Algorithms tab (js/library.js): Foundation, 2-look, F2L, OLL and PLL.
   - A case is the same object everywhere, with one permanent id: Practise's and the warm-up's own cases are used as they
     are, and OLL and PLL share the 2-look cases that are exactly the same. So a mark (lastlayer › marks) or a Seen mark
     means the same case wherever it's shown.
   - Nothing about a case is typed in twice. Its picture, how to spot it, its set-up moves, how often it comes up and
     its reverse and mirror are all worked out from its own moves, so they can't disagree with them.
   - The starting grip and regrips come from one rule, GRIP below, not from a list.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
const CASES = (() => {
  const S = CUBE.SOLVED;
  const US = ['', 'U', 'U2', "U'"];
  const inv = (alg) => CUBE.print(CUBE.invert(alg));

  // ---------- the sets ----------
  const byKey = (list) => Object.fromEntries(list.map((c) => [c.id, c]));
  const TWO = byKey(PRACTISE.setOf('oll').cases.concat(PRACTISE.setOf('pll').cases));

  /* F2L: the lessons' own table, turned so each picture can be read from the front. With the corner in the top layer, it
     sits above its slot at the front right; with the corner in its slot, a first turn of the top isn't needed, so it goes.
     Either way the moves after the turn are the ones the guided step teaches */
  const FRONT_RIGHT = [8, 20, 9]; // the squares of the top layer's front-right corner
  const F2L_ALT = { 'f2l-12': "U' F' U F", 'f2l-23': "U R U' R'" }; // as short, and the way most people learn them
  const F2L = ALGS.f2l.map((c, i) => {
    const s = CUBE.apply(S, CUBE.invert(c.alg));
    const top = CUBE.POS[c.corner][1] === 1;
    let alg = c.alg.replace(/^U[2']? /, '');
    if (top) {
      const k = US.findIndex((u) => FRONT_RIGHT.some((q) => CUBE.apply(s, u)[q] === 'W'));
      alg = CUBE.print(CUBE.simplify(inv(US[k]) + ' ' + c.alg));
    }
    return { id: c.id, name: 'F2L ' + (i + 1), alg, alt: F2L_ALT[c.id], show: 'middle' };
  });
  const EDGE = [23, 12]; // the front-right slot's edge: its front and right squares
  // where the pair is, on the cube the picture shows: the corner's square with white, the edge's squares and colours
  function pair(c) {
    const s = PRACTISE.cubeOf(c);
    const at = CUBE.PIECES.find((sq) => sq.length === 3 && 'WGO'.split('').every((k) => sq.some((i) => s[i] === k)));
    const ed = CUBE.PIECES.find((sq) => sq.length === 2 && sq.some((i) => s[i] === 'G') && sq.some((i) => s[i] === 'O'));
    return { s, corner: at, white: at.find((i) => s[i] === 'W'), edge: ed, up: at.some((i) => i < 9), inTop: ed.some((i) => i < 9) };
  }
  const f2lGroup = (c) => {
    const p = pair(c);
    if (ALGS.f2l.find((x) => x.id === c.id).alg.replace(/^U[2']? /, '').split(' ').length === 3) return 'Shortest';
    if (p.up) return p.inTop ? (p.white < 9 ? 'Corner facing up, edge in top' : 'Corner and edge in top') : 'Corner in top, edge in middle';
    return p.inTop ? 'Corner in bottom, edge in top' : 'Corner in bottom, edge in middle';
  };
  const F2L_GROUPS = ['Shortest', 'Corner and edge in top', 'Corner facing up, edge in top', 'Corner in top, edge in middle', 'Corner in bottom, edge in top', 'Corner in bottom, edge in middle'];

  /* the learning orders. OLL: the 2-look cases first, then shape by shape, the hardest last. PLL: the most common and
     shortest first, mirror pairs together */
  const OLL_GROUPS = ['Crosses', 'Ts', 'Ps', 'Fish', 'Squares', 'Small lightning', 'Ws', 'Cs', 'Small Ls', 'Lines', 'Knights', 'Big lightning', 'Awkward', 'All corners', 'Dots'];
  const PLL_ORDER = ['T', 'Ua', 'Ub', 'H', 'Z', 'Aa', 'Ab', 'Jb', 'Ja', 'Y', 'F', 'Ra', 'Rb', 'V', 'E', 'Na', 'Nb', 'Ga', 'Gc', 'Gb', 'Gd'];
  const PLL_GROUPS = ['Edges only', 'Corners only', 'Edges and corners'];

  // one line of a set: { c: the case, title, nick, group, kind: which list it's in, order: its place in learning order }
  const of = (group) => (c) => ({ c, title: c.name, nick: '', group });
  const look = (id, words) => PRACTISE.setOf(id).cases.map((c) => of('2-look ' + id.toUpperCase() + ' · ' + words[ALGS[id].find((x) => x.id === c.id).look - 1])(c));
  const full = (c, kind) => TWO[c.same] || { id: c.id, name: kind === 'oll' ? 'OLL ' + c.n + ' · ' + c.shape : c.n + ' perm', alg: c.alg, kind: kind === 'oll' ? 'face' : 'all' };
  const SETS = [
    {
      id: 'foundation', name: 'Beginner', short: 'Beginner',
      lines: [
        ...WARMUP.OWN['foundation.cross'].map(of('White cross')),
        ...WARMUP.OWN['foundation.corners'].map(of('White corners')),
        ...WARMUP.OWN['foundation.middle'].map(of('Middle layer')),
        ...PRACTISE.setOf('beginner').cases.map(of('Last layer')),
      ],
    },
    { id: 'twolook', name: '2-look', short: '2-look', lines: [...look('oll', ['the cross', 'the top face']), ...look('pll', ['the corners', 'the edges'])] },
    { id: 'f2l', name: 'F2L', short: 'F2L', lines: F2L.map((c) => of(f2lGroup(c))(c)).sort((a, b) => F2L_GROUPS.indexOf(a.group) - F2L_GROUPS.indexOf(b.group)) },
    {
      id: 'oll', name: 'OLL', short: 'OLL', sorts: true,
      lines: ALGS.ollFull.map((c) => ({ c: full(c, 'oll'), title: 'OLL ' + c.n, nick: c.shape, group: c.group, n: c.n, order: OLL_GROUPS.indexOf(c.group) * 100 + c.n, alt: c.alt })),
    },
    {
      id: 'pll', name: 'PLL', short: 'PLL', sorts: true,
      lines: ALGS.pllFull.map((c, i) => ({ c: full(c, 'pll'), title: c.n + ' perm', nick: '', group: c.group, n: i, order: PLL_ORDER.indexOf(c.n), alt: c.alt })),
    },
  ];
  SETS.forEach((s) => s.lines.forEach((l) => (l.set = s.id)));
  const setOf = (id) => SETS.find((s) => s.id === id) || SETS[0];
  const ALL = {};
  SETS.forEach((s) => s.lines.forEach((l) => (ALL[l.c.id] = ALL[l.c.id] || l.c)));
  const caseOf = (id) => (Object.hasOwn(ALL, id) ? ALL[id] : null);
  // a case's name among all the others: the 2-look top faces by their OLL number too, like the rest of OLL
  const nameOf = (c) => {
    const f = ALGS.ollFull.find((x) => x.same === c.id);
    return f ? 'OLL ' + f.n + ' · ' + f.shape : c.name;
  };
  const lineOf = (set, id) => setOf(set).lines.find((l) => l.c.id === id) || null;

  // a set's lines in groups [[heading, lines]], after a filter; sort: 'group', 'order' (learning order) or 'number'
  function groups(set, sort, keep) {
    const lines = setOf(set).lines.filter(keep || (() => true));
    if (!lines.length) return [];
    if (sort === 'order') return [[set === 'pll' ? 'Suggested order, mirror pairs together' : '2-look cases first, hardest shapes last', lines.slice().sort((a, b) => a.order - b.order)]];
    if (sort === 'number') return [[set === 'pll' ? 'By letter' : 'By number', lines.slice().sort((a, b) => (set === 'pll' ? (a.title < b.title ? -1 : 1) : a.n - b.n))]];
    const names = set === 'oll' ? OLL_GROUPS : set === 'pll' ? PLL_GROUPS : [...new Set(lines.map((l) => l.group))];
    return names.map((g) => [g, lines.filter((l) => l.group === g)]).filter((g) => g[1].length);
  }

  // ---------- marks: Learning and Know it, set only by the person ----------
  const MARKS = { none: 'Not started', learning: 'Learning', know: 'Know it' };
  const markOf = (id) => (D.marks.find((r) => r.id === id) || { mark: 'none' }).mark;
  function setMark(id, mark) {
    const r = D.marks.find((x) => x.id === id);
    if (mark === 'none') D.marks = D.marks.filter((x) => x !== r);
    else if (r) Object.assign(r, { mark, date: dayOf() });
    else D.marks.push({ id, mark, date: dayOf() });
    return save();
  }
  // the cases with a mark, in the order the sets list them
  const marked = (mark) => Object.values(ALL).filter((c) => markOf(c.id) === mark);

  // ---------- pictures ----------
  const DC = { W: 'w', Y: 'y', G: 'g', B: 'b', R: 'r', O: 'o' };
  const rect = (k, x, y, w, h) => '<rect class="ll-p-' + (DC[k] || 'n') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (Math.min(w, h) > 5 ? 2 : 1) + '"/>';
  // from above, with the top row of each side round it: the same picture as Practise, small
  function flat(c) {
    const p = PRACTISE.picture(c);
    const at = (i) => (i === 0 ? 1 : i === 4 ? 40 : 6.2 + (i - 1) * 11.2);
    const len = (i) => (i % 4 ? 10 : 4);
    return '<svg class="ll-cpic" viewBox="0 0 45 45" aria-hidden="true">' + SOLVE.LL_AT.map((a, k) => rect(p[k], at(a[1]), at(a[0]), len(a[1]), len(a[0]))).join('') + '</svg>';
  }
  // from the front, above and to the right, as the 3D cube is held: for cases below the top layer
  const letter = (k, quad) => {
    const p = quad.split(' ').map((x) => x.split(',').map(Number));
    return '<text class="ll-p-letter" x="' + (p[0][0] + p[2][0]) / 2 + '" y="' + (p[0][1] + p[2][1]) / 2 + '">' + k + '</text>';
  };
  const SEEN_FROM = CUBE.POS.map((p, i) => i).filter((i) => CUBE.NRM[i].some((v) => v === 1)); // top, front and right
  function solid(c, letters) {
    const s = WARMUP.masked(c);
    const quad = (i) => {
      const p = CUBE.POS[i],
        n = CUBE.NRM[i];
      const [a, b] = [0, 1, 2].filter((x) => !n[x]);
      return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => {
        const q = p.map((x, k) => (n[k] ? 1.5 : x));
        q[a] += u * 0.45;
        q[b] += v * 0.45;
        return (22.5 + (q[0] - q[2]) * 7).toFixed(1) + ',' + (22.5 + (q[0] + q[2]) * 4 - q[1] * 7.6).toFixed(1);
      }).join(' ');
    };
    return '<svg class="ll-cpic" viewBox="0 0 45 45" aria-hidden="true">' + SEEN_FROM.map((i) => '<polygon class="ll-p-' + (DC[s[i]] || 'n') + '" points="' + quad(i) + '"/>' + (letters && DC[s[i]] ? letter(s[i], quad(i)) : '')).join('') + '</svg>';
  }
  // letters: with each colour's first letter on it, for the large picture on Practise (Q12, D51)
  const picture = (c, letters) => (c.show ? solid(c, letters) : flat(c));
  // the cube for the 3D view: the case, with the squares that don't matter to it grey, as in its picture
  function cube(c) {
    if (c.show) return WARMUP.masked(c);
    const s = [...PRACTISE.cubeOf(c)],
      p = PRACTISE.picture(c);
    CUBE_CHECK.LL_SQUARES.forEach((i, k) => (s[i] = p[k]));
    return s.join('');
  }
  // the moves that put a solved cube into the case
  const setup = (c) => inv(c.from || c.alg);

  // ---------- how to spot it ----------
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const where = (p) => [p[2] > 0 ? 'front' : p[2] < 0 ? 'back' : '', p[0] > 0 ? 'right' : p[0] < 0 ? 'left' : ''].filter(Boolean).join(' ');
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  // the top row of each side, as seen from above: [side, its three squares from the left or from the back]
  const SIDES = ['front', 'right', 'back', 'left'].map((f, i) => {
    const sq = CUBE_CHECK.LL_SQUARES.slice(9 + i * 3, 12 + i * 3);
    return [f, sq.sort((a, b) => (i % 2 ? CUBE.POS[a][2] - CUBE.POS[b][2] : CUBE.POS[a][0] - CUBE.POS[b][0]))];
  });
  const end = (f, last) => (f === 'front' || f === 'back' ? (last ? 'right' : 'left') : last ? 'front' : 'back');
  function spotOLL(s) {
    const top = CUBE_CHECK.LL_SQUARES.slice(0, 9);
    const on = (k) => s[top[k]] === 'Y';
    const edges = [1, 3, 5, 7].filter(on),
      corners = [0, 2, 6, 8].filter(on);
    const at = (k) => where(CUBE.POS[top[k]]);
    const shape = edges.length === 4 ? 'a cross' : on(1) && on(7) ? 'a line from front to back' : on(3) && on(5) ? 'a line from left to right' : edges.length ? 'an L to the ' + list(edges.map(at)) : '';
    // corners: none, one, two on one side, two opposite, or all four (three can't happen)
    const both = corners.length === 2 && at(corners[0]).split(' ').find((w) => at(corners[1]).split(' ').includes(w));
    const with_ = !corners.length ? '' : corners.length === 4 ? 'all four corners' : corners.length === 1 ? 'the ' + at(corners[0]) + ' corner' : both ? 'the two ' + both + ' corners' : 'two opposite corners, ' + list(corners.map(at));
    const t = shape ? 'On top, yellow makes ' + shape + (with_ ? ', with ' + with_ : ', with no corners') + '.' : with_ ? 'On top, the centre is yellow with ' + with_ + '.' : 'On top, only the centre is yellow.';
    // a side's middle square alone says nothing the top doesn't, so it's left out
    const sides = [];
    SIDES.forEach(([f, sq]) => {
      const y = sq.map((i) => s[i] === 'Y');
      if (y[0] && y[1] && y[2]) sides.push('a full bar on the ' + f);
      else if (y[0] && y[2]) sides.push('headlights on the ' + f);
      else if (y[0] || y[2]) sides.push((y[1] ? 'a pair' : 'one') + ' on the ' + f + ', towards the ' + end(f, y[2]));
    });
    return t + (sides.length ? ' Yellow round the sides: ' + sides.join('; ') + '.' : '');
  }
  function spotPLL(s) {
    const bar = [], head = [], two = [], none = [];
    SIDES.forEach(([f, sq]) => {
      const [a, b, c] = sq.map((i) => s[i]);
      if (a === b && b === c) bar.push(f);
      else if (a === c) head.push(f);
      else if (a === b || b === c) two.push(f + ', towards the ' + end(f, b === c));
      else none.push(f);
    });
    const out = [];
    if (bar.length) out.push('A finished side on the ' + list(bar) + '.');
    if (head.length) out.push('Headlights (two matching corners) on ' + (head.length === 4 ? 'every side' : 'the ' + list(head)) + '.');
    two.forEach((x) => out.push('A matching pair on the ' + x + '.'));
    if (none.length) out.push(none.length === 4 ? 'No side has two squares that match.' : 'Nothing matches on the ' + list(none) + '.');
    // with every corner matched only the edges are left, and which way they go tells the cases apart
    if (head.length > 2) {
      const f = head[0],
        k = SIDES.findIndex((x) => x[0] === f);
      const mid = s[SIDES[k][1][1]];
      out.push('The middle square on the ' + f + ' belongs on the ' + SIDES.find((x) => s[x[1][0]] === mid)[0] + '.');
    }
    return out.join(' ');
  }
  function spotF2L(c) {
    const p = pair(c),
      s = p.s;
    const face = (i) => ['right', 'top', 'front'][CUBE.NRM[i].findIndex((v) => v)];
    const corner = p.up
      ? 'The white corner is above its slot, with white facing ' + { top: 'up', front: 'you', right: 'right' }[face(p.white)] + '.'
      : 'The white corner is in its slot, ' + (CUBE.NRM[p.white][1] ? 'the right way round.' : 'with white facing ' + (face(p.white) === 'front' ? 'you.' : 'right.'));
    const up = p.edge.find((i) => i < 9);
    const edge = p.inTop
      ? ' Its edge is on top at the ' + where(CUBE.POS[up]) + ', with ' + CUBE.COLOURS[s[up]] + ' facing up.'
      : s[EDGE[0]] === 'G' ? ' Its edge is in the slot, the right way round.' : ' Its edge is in the slot, flipped.';
    return corner + edge;
  }
  const FIRST_LOOK = {
    'oll-line': 'Yellow makes a line on top. Hold it from left to right. The corners don\'t matter yet.',
    'oll-l': 'Yellow makes an L on top. Hold it so it points to the front and right. The corners don\'t matter yet.',
    'pll-adjacent': 'One side has headlights, two corners of the same colour. Hold that side on the left. The edges don\'t matter yet.',
    'pll-diagonal': 'No side has headlights, so no two corners match. It works from any side. The edges don\'t matter yet.',
  };
  function spot(c) {
    if (FIRST_LOOK[c.id]) return FIRST_LOOK[c.id];
    if (c.id.startsWith('f2l-')) return spotF2L(c);
    if (c.text) return c.text; // Foundation: how to use it, in the lesson's words
    return c.kind === 'all' ? spotPLL(PRACTISE.cubeOf(c)) : spotOLL(PRACTISE.cubeOf(c));
  }

  // ---------- how often, reverse and mirror ----------
  const LL = CUBE_CHECK.LL_SQUARES;
  const PLL_ODDS = { H: 72, Na: 72, Nb: 72, E: 36, Z: 36 }; // the rest are 1 in 18
  const yellows = (s) => US.map((u) => { const t = CUBE.apply(s, u); return LL.map((i) => (t[i] === 'Y' ? 1 : 0)).join(''); });
  // the same for every way round the case can be met; worked out from the moves that solve it
  const keyOLL = (alg) => yellows(CUBE.apply(S, CUBE.invert(alg))).sort()[0];
  const keyPLL = (alg) => US.flatMap((a) => US.map((b) => { const t = CUBE.apply(S, [b, inv(alg), a].join(' ')); return LL.map((i) => t[i]).join(''); })).sort()[0];
  const key = (set, alg) => (set === 'oll' ? keyOLL(alg) : keyPLL(alg));
  function odds(l) {
    if (l.set === 'oll') return 216 / new Set(yellows(PRACTISE.cubeOf(l.c))).size;
    return l.set === 'pll' ? PLL_ODDS[l.title.split(' ')[0]] || 18 : null;
  }
  // the same moves seen in a mirror: left for right, and every turn that isn't along the mirror's axis backwards
  const SWAP = { R: 'L', L: 'R', r: 'l', l: 'r' };
  const mirror = (alg) => CUBE.print(CUBE.parse(alg).map(({ m, n }) => ({ m: SWAP[m] || m, n: m === 'M' || m === 'x' ? n : (4 - n) % 4 })));
  const KEYS = {}; // set → key → line, worked out once, when first asked for
  function family(l) {
    if (l.set !== 'oll' && l.set !== 'pll') return [];
    const K = KEYS[l.set] || (KEYS[l.set] = new Map(setOf(l.set).lines.map((x) => [key(l.set, x.c.alg), x])));
    const back = K.get(key(l.set, inv(l.c.alg))),
      mir = K.get(key(l.set, mirror(l.c.alg)));
    const out = [];
    if (back && back !== l) out.push({ how: 'The same moves backwards solve', l: back });
    if (mir && mir !== l) out.push({ how: 'The same moves in a mirror, left for right, solve', l: mir });
    return out;
  }

  /* ---------- GRIP: the starting grip and regrips ----------
     R tilts the right wrist one step away from you and R' one step back (so do r and r'); L' and L are the same for the
     left. From the home grip, thumb on the front, a wrist reaches one step each way: thumb on top, or thumb underneath.
     So a hand can start at one of three places and has to let go and take hold again only when a turn would take it
     further. A half turn is two steps, either way. grip() finds the start with the fewest regrips, and the home grip
     whenever that's as good */
  const THUMB = { 0: 'on the front', 1: 'on top', '-1': 'underneath' };
  function hand(moves, right) {
    const steps = moves.map(({ m, n }) => ((right ? 'Rr' : 'Ll').includes(m) ? (n === 2 ? [2, -2] : [(n === 1) === right ? 1 : -1]) : [0]));
    // best[p]: the cheapest way to have the thumb at p so far. A regrip costs 1; starting or regripping away from home a
    // little, and a later regrip is preferred to an earlier one
    const PLACES = [0, 1, -1];
    const away = (p) => (p ? 0.01 : 0);
    let best = new Map(PLACES.map((p) => [p, { cost: away(p), start: p, regrips: [] }]));
    steps.forEach((opts, i) => {
      const next = new Map();
      const put = (p, w) => (!next.has(p) || w.cost < next.get(p).cost) && next.set(p, w);
      best.forEach((w, p) =>
        opts.forEach((d) => {
          if (Math.abs(p + d) <= 1) put(p + d, w);
          else PLACES.forEach((q) => Math.abs(q + d) <= 1 && put(q + d, { cost: w.cost + 1 + away(q) - i * 1e-5, start: w.start, regrips: [...w.regrips, { at: i, to: q }] }));
        })
      );
      best = next;
    });
    return [...best.values()].reduce((a, b) => (b.cost < a.cost - 1e-9 ? b : a));
  }
  // { start: words for the grip to begin with, regrips: [{ at: the move it comes before, words }] }
  function grip(alg) {
    const moves = CUBE.parse(alg);
    const r = hand(moves, true),
      l = hand(moves, false);
    const start = !r.start && !l.start ? 'Both thumbs on the front' : r.start && l.start ? 'Right thumb ' + THUMB[r.start] + ', left thumb ' + THUMB[l.start] : r.start ? 'Right thumb ' + THUMB[r.start] + ', left thumb on the front' : 'Left thumb ' + THUMB[l.start] + ', right thumb on the front';
    const regrips = [...r.regrips.map((x) => ({ at: x.at, words: 'right thumb ' + THUMB[x.to] })), ...l.regrips.map((x) => ({ at: x.at, words: 'left thumb ' + THUMB[x.to] }))].sort((a, b) => a.at - b.at);
    return { start, regrips };
  }

  return { SETS, ALL, MARKS, setOf, caseOf, nameOf, lineOf, groups, markOf, setMark, marked, picture, cube, setup, spot, odds, family, mirror, grip, inv, key, GROUPS: { oll: OLL_GROUPS, pll: PLL_GROUPS, f2l: F2L_GROUPS } };
})();
