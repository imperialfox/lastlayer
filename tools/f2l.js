/* Lastlayer · tools/f2l.js (Q03)
   Works out the F2L case table in js/algs.js, so the list is our own and not copied from a site.

       node tools/f2l.js            prints the table, ready to paste over ALGS.f2l in js/algs.js

   For the front-right slot (white underneath, the slot's corner and edge anywhere in the top layer or in the slot
   itself), every arrangement is a case; arrangements that differ only by a turn of the top are one case, so there are
   41. Each case gets the shortest move sequence in R, U and F that puts the pair in its slot and leaves the cross and
   the other three slots as they were. Among sequences up to two moves longer, it keeps the one a person finds easiest:
   few F2s and R2s, R and F not jammed together, and not ending on a U.
   Takes about a second. The tests check every line of the table against the cube model. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'cube.js'), 'utf8') + '\nthis.CUBE = CUBE;', ctx);
const { CUBE } = ctx;
const { POS, PIECES, SOLVED } = CUBE;

// each move as a map of where every square goes
const ID = Array.from({ length: 54 }, (_, i) => String.fromCharCode(256 + i)).join('');
const fwd = (m) => {
  const t = CUBE.apply(ID, m), f = new Array(54);
  for (let j = 0; j < 54; j++) f[t.charCodeAt(j) - 256] = j;
  return f;
};
const MOVES = [];
for (const face of 'RUF') for (const n of [1, 2, 3]) {
  const name = face + ['', '', '2', "'"][n];
  MOVES.push({ face, name, fwd: fwd(name) });
}
const UF = fwd('U');

// A piece is followed by one of its squares: a corner by its white square, an edge by its green (front) or white one.
const at = (x, y, z) => PIECES.find((sq) => POS[sq[0]].join() === [x, y, z].join());
const ref = (sq, colours) => sq.find((i) => colours.includes(SOLVED[i]));
const CORNER = ref(at(1, -1, 1), 'W'), EDGE = ref(at(1, 0, 1), 'G');
const REST = [];
for (const [x, z] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) REST.push(ref(at(x, -1, z), 'W'));
for (const [x, z] of [[1, -1], [-1, 1], [-1, -1]]) REST.push(ref(at(x, -1, z), 'W'), at(x, 0, z)[0]);

// distance tables, each counting moves to put its pieces back, for the search's lower bound
function table(start) {
  const d = new Map([[start.join(), 0]]);
  for (let front = [start], k = 1; front.length; k++) {
    const next = [];
    for (const s of front) for (const mv of MOVES) {
      const t = s.map((i) => mv.fwd[i]), key = t.join();
      if (!d.has(key)) { d.set(key, k); next.push(t); }
    }
    front = next;
  }
  return d;
}
const PAIR = table([CORNER, EDGE]), CROSS = table(REST.slice(0, 4)), SLOTS = table(REST.slice(4));
const bound = (s) => Math.max(PAIR.get(s.slice(0, 2).join()), CROSS.get(s.slice(2, 6).join()), SLOTS.get(s.slice(6).join()));

function search(start) {
  const found = [];
  let first = -1;
  const path = [];
  const go = (s, left, last) => {
    const b = bound(s);
    if (b > left) return;
    if (!left) { if (!b) found.push(path.slice()); return; }
    for (const mv of MOVES) {
      if (mv.face === last) continue;
      path.push(mv.name);
      go(s.map((i) => mv.fwd[i]), left - 1, mv.face);
      path.pop();
    }
  };
  for (let depth = bound(start); depth <= 14; depth++) {
    const before = found.length;
    go(start, depth, null);
    if (found.length > before && first < 0) first = depth;
    if (first >= 0 && depth >= first + 2) break;
  }
  return found;
}
const cost = (s) => {
  let v = s.length;
  s.forEach((m, i) => {
    if (m === 'F2') v += 3;
    if (m === 'R2') v += 1.2;
    if (i && ((m[0] === 'F' && s[i - 1][0] === 'R') || (m[0] === 'R' && s[i - 1][0] === 'F'))) v += 2;
  });
  if (s[s.length - 1][0] === 'U') v += 3;
  return v;
};

const top = (n) => PIECES.filter((sq) => sq.length === n && POS[sq[0]][1] === 1).flat();
const corners = [...top(3), ...at(1, -1, 1)], edges = [...top(2), ...at(1, 0, 1)];
const seen = new Set(), out = [];
for (const c of corners) for (const e of edges) {
  if ((c === CORNER && e === EDGE) || seen.has(c + ',' + e)) continue;
  for (let k = 0, cc = c, ee = e; k < 4; k++, cc = UF[cc], ee = UF[ee]) seen.add(cc + ',' + ee);
  const best = search([c, e, ...REST]).sort((a, b) => cost(a) - cost(b) || a.join(' ').localeCompare(b.join(' ')))[0];
  out.push({ c, e, alg: best.join(' ') });
}
console.log('  f2l: [');
out.forEach((x, i) => console.log(`    { id: 'f2l-${String(i + 1).padStart(2, '0')}', corner: ${x.c}, edge: ${x.e}, alg: "${x.alg}" },`));
console.log('  ],');
