/* Lastlayer · cube3d.js (0.5.0, Q05)
   The 3D cube on the guided step (LL-009): 26 small pieces drawn with CSS 3D, coloured from a CUBE string, turning
   one layer at a time. It never keeps a cube of its own: after every turn it repaints from the string CUBE.apply gives,
   so what it shows can't drift from the model the solver uses (rotations and slices included).
   - A turn lifts the pieces in the turning layers into one group, turns the group a quarter or half turn about the
     move's axis (CUBE.turnOf), then puts the pieces back and repaints. The turn is the app's own part, based on the
     kit's gentle spring (D20), through MOTION.animate: with Reduce Motion or motion off it jumps to the end.
   - Held as in prototype 1.3: tipped so the top, front and right faces show.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
const CUBE3D = (() => {
  const GAP = 46; // px between piece centres; each piece is 44 px (prototype 1.3)
  const HALF = 22;
  // each face of a piece: its outward direction (x right, y up, z towards you) and the CSS that puts it there
  const SIDES = [
    { n: [0, 0, 1], css: 'translateZ(22px)' },
    { n: [0, 0, -1], css: 'rotateY(180deg) translateZ(22px)' },
    { n: [1, 0, 0], css: 'rotateY(90deg) translateZ(22px)' },
    { n: [-1, 0, 0], css: 'rotateY(-90deg) translateZ(22px)' },
    { n: [0, 1, 0], css: 'rotateX(90deg) translateZ(22px)' },
    { n: [0, -1, 0], css: 'rotateX(-90deg) translateZ(22px)' },
  ];
  const COLOUR = { W: 'w', Y: 'y', G: 'g', B: 'b', R: 'r', O: 'o' };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];

  // CSS turns with y pointing down, so a turn about (x, y, z) is written about (x, −y, z). CUBE's quarter turn is
  // clockwise looking at the axis's end, which is +90° in CSS once y is flipped (the tests check every move).
  const cssTurn = (axis, n) => 'rotate3d(' + axis[0] + ',' + -axis[1] + ',' + axis[2] + ',' + [0, 90, 180, -90][n] + 'deg)';

  // build a cube inside el; returns the view that paint and turn work on
  function make(el) {
    el.innerHTML = '';
    el.classList.add('ll-cube');
    const pieces = [];
    const squares = new Array(54);
    for (let x = -1; x <= 1; x++)
      for (let y = -1; y <= 1; y++)
        for (let z = -1; z <= 1; z++) {
          if (!x && !y && !z) continue;
          const p = [x, y, z];
          const piece = document.createElement('div');
          piece.className = 'll-piece';
          piece.style.transform = 'translate3d(' + x * GAP + 'px,' + -y * GAP + 'px,' + z * GAP + 'px)';
          SIDES.forEach((sd) => {
            const f = document.createElement('div');
            f.className = 'll-side';
            f.style.transform = sd.css;
            const i = CUBE.POS.findIndex((q, k) => same(q, p) && same(CUBE.NRM[k], sd.n));
            if (i >= 0) {
              f.classList.add('ll-sticker');
              squares[i] = f;
            }
            piece.appendChild(f);
          });
          el.appendChild(piece);
          pieces.push({ el: piece, p });
        }
    return { el, pieces, squares, busy: null, s: null };
  }

  // colour every square from a cube string
  function paint(v, s) {
    v.s = s;
    v.squares.forEach((f, i) => (f.dataset.c = COLOUR[s[i]] || 'n'));
  }

  // finish a turn still running at once (a tap during a turn moves on straight away)
  function settle(v) {
    if (v.busy) v.busy();
  }

  // turn one move ({ m, n } from CUBE.parse) from the cube v shows; resolves once it has landed and been repainted.
  // k (Play's speed, from 0.6 to 1.6) stretches the gentle spring's length; left out, it's the spring as it is
  function turn(v, mv, k) {
    settle(v);
    const after = CUBE.apply(v.s, mv.m + ['', '', '2', "'"][mv.n]);
    const t = CUBE.turnOf(mv.m);
    return new Promise((done) => {
      const group = document.createElement('div');
      group.className = 'll-turn';
      v.el.appendChild(group);
      const moving = v.pieces.filter((pc) => t.layers.includes(dot(pc.p, t.axis)));
      moving.forEach((pc) => group.appendChild(pc.el));
      let a = null;
      const finish = () => {
        if (v.busy !== finish) return;
        v.busy = null;
        if (a) a.onfinish = null;
        moving.forEach((pc) => v.el.insertBefore(pc.el, group));
        group.remove();
        paint(v, after);
        done();
      };
      v.busy = finish;
      const o = { spring: 'gentle', fill: 'forwards' };
      if (k && k !== 1 && MOTION.speed() > 0) Object.assign(o, { ms: (MOTION.dur('gentle') / MOTION.speed()) * k, easing: MOTION.ease('gentle') });
      a = MOTION.animate(group, [{ transform: 'rotate3d(0,1,0,0deg)' }, { transform: cssTurn(t.axis, mv.n) }], o);
      if (a) a.onfinish = finish;
      else finish();
    });
  }

  return { make, paint, turn, settle, cssTurn, GAP, HALF };
})();
