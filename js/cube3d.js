/* Lastlayer · cube3d.js (0.5.0, Q05)
   The 3D cube on the guided step (LL-009): 26 small pieces drawn with CSS 3D, coloured from a CUBE string, turning
   one layer at a time. It never keeps a cube of its own: after every turn it repaints from the string CUBE.apply gives,
   so what it shows can't drift from the model the solver uses (rotations and slices included).
   - A turn lifts the pieces in the turning layers into one group, turns the group a quarter or half turn about the
     move's axis (CUBE.turnOf), then puts the pieces back and repaints. The turn is the app's own part, based on the
     kit's gentle spring (D20), through MOTION.animate: with Reduce Motion or motion off it jumps to the end.
   - Light (D52): a soft light from above and a little to the left, drawn as a faint black layer (.ll-shade) on each
     square, 11% at most so yellow, orange and red stay apart (D34). It belongs to the cube, not the screen, so a square
     has the same light again wherever it lands; during a turn it eases with the turn. Only its opacity changes.
   - Held as in prototype 1.3: tipped so the top, front and right faces show.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
const CUBE3D = (() => {
  const GAP = 46; // px between piece centres, and each piece's size, so the pieces touch and nothing shows between them
  const HALF = GAP / 2;
  const OUT = 'translateZ(' + HALF + 'px)';
  // each face of a piece: its outward direction (x right, y up, z towards you) and the CSS that puts it there
  const SIDES = [
    { n: [0, 0, 1], css: OUT },
    { n: [0, 0, -1], css: 'rotateY(180deg) ' + OUT },
    { n: [1, 0, 0], css: 'rotateY(90deg) ' + OUT },
    { n: [-1, 0, 0], css: 'rotateY(-90deg) ' + OUT },
    { n: [0, 1, 0], css: 'rotateX(90deg) ' + OUT },
    { n: [0, -1, 0], css: 'rotateX(-90deg) ' + OUT },
  ];
  // how much a face turned to n is darkened: nothing facing up, most facing away from the light
  const LIGHT = [-0.3, 0.82, 0.49];
  const shade = (n) => Math.max(0, 0.11 * (1 - Math.max(0, dot(n, LIGHT)) / LIGHT[1]));
  // n turned by deg about the axis, anticlockwise looking at its end (Rodrigues' formula)
  function spin(n, axis, deg) {
    const r = (deg * Math.PI) / 180,
      c = Math.cos(r),
      d = dot(n, axis) * (1 - c),
      x = [axis[1] * n[2] - axis[2] * n[1], axis[2] * n[0] - axis[0] * n[2], axis[0] * n[1] - axis[1] * n[0]];
    return n.map((v, i) => v * c + x[i] * Math.sin(r) + axis[i] * d);
  }
  // the light on a square through a turn, every 22.5 degrees
  function shades(n, axis, quarters) {
    const full = [0, -90, -180, 90][quarters],
      steps = Math.abs(full) / 22.5;
    return Array.from({ length: steps + 1 }, (_, i) => ({ opacity: shade(spin(n, axis, (full * i) / steps)) }));
  }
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
          const lit = [];
          SIDES.forEach((sd) => {
            const f = document.createElement('div');
            f.className = 'll-side';
            f.style.transform = sd.css;
            const i = CUBE.POS.findIndex((q, k) => same(q, p) && same(CUBE.NRM[k], sd.n));
            if (i >= 0) {
              f.classList.add('ll-sticker');
              squares[i] = f;
              const sh = document.createElement('i');
              sh.className = 'll-shade';
              sh.style.opacity = shade(sd.n);
              f.appendChild(sh);
              lit.push({ el: sh, n: sd.n });
            }
            piece.appendChild(f);
          });
          el.appendChild(piece);
          pieces.push({ el: piece, p, lit });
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
      let light = [];
      const finish = () => {
        if (v.busy !== finish) return;
        v.busy = null;
        if (a) a.onfinish = null;
        light.forEach((x) => x && x.cancel());
        moving.forEach((pc) => v.el.insertBefore(pc.el, group));
        group.remove();
        paint(v, after);
        done();
      };
      v.busy = finish;
      const o = { spring: 'gentle', fill: 'forwards' };
      if (k && k !== 1 && MOTION.speed() > 0) Object.assign(o, { ms: (MOTION.dur('gentle') / MOTION.speed()) * k, easing: MOTION.ease('gentle') });
      a = MOTION.animate(group, [{ transform: 'rotate3d(0,1,0,0deg)' }, { transform: cssTurn(t.axis, mv.n) }], o);
      if (a) {
        light = moving.flatMap((pc) => pc.lit.map((q) => MOTION.animate(q.el, shades(q.n, t.axis, mv.n), o)));
        a.onfinish = finish;
      } else finish();
    });
  }

  return { make, paint, turn, settle, cssTurn, shade, shades, GAP, HALF };
})();
