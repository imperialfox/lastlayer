/* Lastlayer · hands.js (0.6.0, Q10)
   The first Foundation stage, before any algorithm: Hands and moves (LL-016), Notation (LL-017) and Move drills
   (LL-018), from the prototype "Algorithms, notation and hands". All three are the kit's pushed pages (10) in #pages,
   beside solve.js's.
   - The demonstration cube is CUBE3D's, pinned under the top bar while the list scrolls (D43).
   - A new tap always wins: it ends whatever the cube was doing and starts again from solved.
   - Done on LL-016 marks the stage Seen; nothing in the drills is saved.
   - The mirror is the front camera drawn in the page. Nothing is recorded or saved, and the camera stops when the
     mirror or the page closes, or the app goes to the background.
   The finger for each move is in fingers.js, the words for moves in solve.js (SOLVE.say).
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
const HANDS = (() => {
  const VIDEO = 'https://jperm.net/3x3/fingertricks';
  const page = (id) => $(id);
  const part = (id, name) => $(id).querySelector('[data-name="' + name + '"]');
  const labels = (alg) => CUBE.parse(alg).map((m) => m.m + ['', '', '2', "'"][m.n]);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms * MOTION.speed()));

  // ---------- the demonstration cube ----------
  const HOME = 'rotateX(-27deg) rotateY(-36deg)'; // as in app.css (.ll-cube)
  // B, L and D can't be seen well from the front, so the cube turns to show that side first (D44)
  const LOOK = { B: 'rotateX(-27deg) rotateY(144deg)', L: 'rotateX(-27deg) rotateY(54deg)', D: 'rotateX(35deg) rotateY(-36deg)' };
  const views = {};
  const demo = () =>
    '<div class="ll-pin" data-name="demo-cube"><div class="ll-demo-cube"><div class="ll-scene"><div data-name="cube-3d"></div></div></div>' +
    '<p class="ll-caption" data-name="move-caption" aria-live="polite">Tap a move to see it.</p></div>';
  function makeView(id) {
    const v = CUBE3D.make(part(id, 'cube-3d'));
    v.run = 0;
    v.at = HOME;
    CUBE3D.paint(v, CUBE.SOLVED);
    return (views[id] = v);
  }
  function look(v, to) {
    return new Promise((done) => {
      const end = () => {
        if (v.look !== end) return;
        v.look = null;
        v.at = to;
        v.el.style.transform = to;
        if (a) {
          a.onfinish = null;
          a.cancel();
        }
        done();
      };
      v.look = end;
      const a = MOTION.animate(v.el, [{ transform: v.at }, { transform: to }], { spring: 'gentle', fill: 'forwards' });
      if (a) a.onfinish = end;
      else end();
    });
  }
  const STILL = 600; // ms
  // play moves from a solved cube; show: turn to the side being turned first. Resolves true if nothing cut in
  async function play(v, alg, show) {
    const run = ++v.run;
    if (v.look) v.look();
    CUBE3D.settle(v);
    CUBE3D.paint(v, CUBE.SOLVED);
    v.at = HOME;
    v.el.style.transform = HOME;
    const list = CUBE.parse(alg);
    const side = show && list.length === 1 && LOOK[list[0].m.toUpperCase()];
    if (side) {
      await look(v, side);
      await wait(250);
    }
    // with Reduce Motion a turn jumps to its end, so each one waits first: the cube before it can be seen (Q12)
    const still = !MOTION.on() && MOTION.speed() > 0;
    for (const mv of list) {
      if (still) await wait(STILL);
      if (v.run !== run) return false;
      await CUBE3D.turn(v, mv);
    }
    if (side) {
      await wait(700);
      if (v.run !== run) return false;
      await look(v, HOME);
    }
    return v.run === run;
  }
  function pick(id, b) {
    page(id).querySelectorAll('[data-mv]').forEach((x) => x.classList.toggle('ll-picked', x === b));
  }

  // ---------- LL-016 · Hands and moves ----------
  const ROWS = ['R', "R'", 'L', "L'", 'U', "U'", 'U2', 'F', "F'", 'D', "D'", "M'", 'x'];
  const GRIP = [
    'Rest both thumbs on the front face, near the bottom corners.',
    'Rest your index fingers on the top layer, at the back corners.',
    'Put your other fingers on the back face, holding lightly.',
    'Hold with your fingertips. Keep your palms off the cube and your wrists loose and level.',
    'Come back to this grip after every algorithm.',
  ];
  // the cube from the front and a little above, yellow on top, green facing you, with a dot for each thumb and index
  function gripPic() {
    let s = '<svg class="ll-grippic" viewBox="0 0 260 156" role="img" aria-label="The home grip: thumbs near the bottom corners of the front face, index fingers on the back corners of the top layer">';
    s += '<path class="ll-gcore" d="M96 12H164L184 44V148H76V44Z"/>';
    const X = (c, y) => 130 + (c - 1.5) * (22 + (12 * (y - 14)) / 30); // the top face narrows towards the back
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++) {
        const y1 = 14 + r * 10,
          y2 = y1 + 9;
        s += '<path class="ll-gy" d="M' + (X(c, y1) + 1) + ' ' + y1 + 'H' + (X(c + 1, y1) - 1) + 'L' + (X(c + 1, y2) - 1) + ' ' + y2 + 'H' + (X(c, y2) + 1) + 'Z"/>';
        s += '<rect class="ll-gg" x="' + (79 + c * 34.5) + '" y="' + (46 + r * 34) + '" width="33" height="32" rx="4"/>';
      }
    s += '<circle class="ll-gindex" cx="99" cy="17" r="8"/><circle class="ll-gindex" cx="161" cy="17" r="8"/>';
    s += '<circle class="ll-gthumb" cx="92" cy="134" r="10"/><circle class="ll-gthumb" cx="168" cy="134" r="10"/>';
    s += '<text x="84" y="21" text-anchor="end">Left index</text><text x="176" y="21">Right index</text>';
    s += '<text x="68" y="138" text-anchor="end">Left thumb</text><text x="192" y="138">Right thumb</text>';
    return s + '</svg>';
  }
  const door = (to, ic, name, sub) =>
    '<button class="pk-row pk-tap ll-widget" data-do="' + to + '" data-name="' + to + '-door"><span class="ll-wicon">' + icon(ic, 28) + '</span><span class="ll-wname">' + name + '</span><span class="ll-wsub">' + sub + '</span></button>';
  function drawHands() {
    page('pgHands').querySelector('.ll-pushbody').innerHTML =
      '<p class="ll-t2" role="heading" aria-level="1">How to hold the cube</p>' +
      '<p class="ll-sub">Learn this before any algorithm, so your hands pick up the right movements from the first solve.</p>' +
      '<div class="ll-head" role="heading" aria-level="2">Home grip</div>' +
      '<div class="ll-card" data-name="home-grip">' + gripPic() +
      '<ol class="ll-steps">' + GRIP.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol>' +
      '<button class="pk-btn pk-glass pk-press ll-wide" data-do="mirror" data-name="mirror-button" aria-expanded="false">' + icon('camera', 20) + '<span>Check my grip in a mirror</span></button>' +
      '<div class="ll-mirror" data-name="mirror" hidden><video playsinline muted autoplay></video><p class="ll-foot" role="status"></p></div>' +
      '</div>' +
      '<div class="ll-head" role="heading" aria-level="2">One finger for each move</div>' +
      '<div class="ll-demo">' + demo() +
      '<div class="pk-list" data-name="finger-table">' +
      ROWS.map((l) => {
        const f = FINGERS.of(l);
        return '<button class="pk-row pk-tap ll-frow" data-do="try" data-mv="' + esc(l) + '"><span class="ll-fmove">' + esc(l) + '</span><span class="pk-row-text"><b>' + esc(f.who) + '</b><small>' + esc(f.how) + '</small><small><em>Avoid:</em> ' + esc(f.avoid) + '</small></span></button>';
      }).join('') +
      '</div></div>' +
      '<div class="ll-head" role="heading" aria-level="2">Your cube</div>' +
      '<p class="ll-sub ll-inset" data-name="cube-note">A stiff cube makes you grip hard, and that habit is difficult to undo. A loose, magnetic speed cube turns with your fingertips alone.</p>' +
      '<div class="pk-list"><a class="pk-row" href="' + VIDEO + '" target="_blank" rel="noopener noreferrer" data-name="video-link"><span class="pk-row-text">Watch finger tricks online<small>J Perm\'s video page. Needs a connection.</small></span>' + chev() + '</a></div>' +
      '<div class="ll-head" role="heading" aria-level="2">Next</div>' +
      '<div class="ll-grid">' + door('notation', 'letters', 'Notation', 'What each letter means') + door('drills', 'repeat', 'Move drills', 'Two short drills') + '</div>' +
      '<button class="pk-btn pk-cta pk-solid pk-press-solid ll-cta" data-do="done" data-name="done-button">Done</button>';
    makeView('pgHands');
  }
  function openNotation() {
    mirrorClose();
    drawNotation();
    SOLVE.push('pgNotation');
  }
  function open() {
    SET.closeHandsCard();
    drawHands();
    SOLVE.push('pgHands');
    pinned('pgHands');
  }

  // the mirror. cam.want guards against a camera that answers after the mirror was closed
  const cam = { want: 0, stream: null };
  const stopStream = (st) => st.getTracks().forEach((t) => t.stop());
  function mirrorOff() {
    cam.want++;
    if (cam.stream) stopStream(cam.stream);
    cam.stream = null;
    const box = part('pgHands', 'mirror');
    if (!box) return;
    box.hidden = true;
    box.querySelector('video').srcObject = null;
    const b = part('pgHands', 'mirror-button');
    b.setAttribute('aria-expanded', 'false');
    b.lastChild.textContent = 'Check my grip in a mirror';
  }
  // another page over this one, or the app in the background: the camera stops (Q12)
  function mirrorClose() {
    const box = part('pgHands', 'mirror');
    if (box && !box.hidden) mirrorOff();
  }
  async function mirrorOn() {
    const box = part('pgHands', 'mirror'),
      vid = box.querySelector('video'),
      say = box.querySelector('p'),
      b = part('pgHands', 'mirror-button');
    const mine = ++cam.want;
    box.hidden = false;
    vid.hidden = false;
    say.textContent = 'Opening the camera…';
    b.setAttribute('aria-expanded', 'true');
    b.lastChild.textContent = 'Close the mirror';
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('no camera');
      const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      if (mine !== cam.want) return stopStream(st);
      cam.stream = st;
      vid.srcObject = st;
      const p = vid.play();
      if (p) p.catch(() => {});
      say.textContent = 'Thumbs on the front, palms off the cube, wrists level. Nothing is recorded or saved.';
    } catch (e) {
      if (mine !== cam.want) return;
      vid.hidden = true;
      say.textContent =
        e && e.name === 'NotAllowedError'
          ? "Lastlayer isn't allowed to use the camera. Close the mirror, open it again and choose Allow, or use a real mirror."
          : "Lastlayer can't open a camera on this device. A real mirror works just as well.";
    }
  }

  // ---------- LL-017 · Notation ----------
  const GROUPS = [
    ['Face turns', 'A letter alone turns that face clockwise, as if you were looking straight at it. A mark after it, as in R\', is said "prime" and means anticlockwise. A 2 is half a turn.', ['R', "R'", 'R2', 'L', "L'", 'L2', 'U', "U'", 'U2', 'D', "D'", 'D2', 'F', "F'", 'F2', 'B', "B'", 'B2']],
    ['Wide moves', 'A small letter turns the face and the layer behind it together. It is also written Rw.', ['r', "r'", 'l', "l'", 'u', "u'", 'd', "d'", 'f', "f'", 'b', "b'"]],
    ['Slice moves', 'Only the layer in the middle turns. M follows L, E follows D and S follows F.', ['M', "M'", 'M2', 'E', "E'", 'E2', 'S', "S'", 'S2']],
    ['Rotations', 'The whole cube turns in your hands. x follows R, y follows U and z follows F.', ['x', "x'", 'x2', 'y', "y'", 'y2', 'z', "z'", 'z2']],
  ];
  const TRIGGERS = [
    ["R U R' U'", 'Sexy move', 'The most common trigger of all.'],
    ["R' F R F'", 'Sledgehammer', 'Often follows the sexy move.'],
    ["R U R' U R U2 R'", 'Sune', 'A whole algorithm, short enough to read as one.'],
  ];
  // moves in a row, each with its finger under it
  const moves = (alg) => '<span class="ll-line">' + labels(alg).map((l) => '<span class="ll-mv"><b>' + esc(l) + '</b>' + FINGERS.tag(l) + '</span>').join('') + '</span>';
  function drawNotation() {
    page('pgNotation').querySelector('.ll-pushbody').innerHTML =
      '<p class="ll-t2" role="heading" aria-level="1">Read the moves</p>' +
      '<p class="ll-sub">Tap any move to see it. For the back, left and bottom, the cube turns to show you that side first.</p>' +
      '<div class="ll-demo">' + demo() + '<div class="ll-col ll-groups">' +
      GROUPS.map(
        ([t, d, list]) =>
          '<div class="ll-head" role="heading" aria-level="2">' + t + '</div><p class="ll-sub ll-inset">' + esc(d) + '</p><div class="ll-keys' + (t === 'Wide moves' ? ' ll-pairs' : '') + '">' +
          list.map((l) => '<button class="pk-btn pk-glass pk-press ll-key" data-do="note" data-mv="' + esc(l) + '"><b>' + esc(l) + '</b>' + FINGERS.tag(l) + '</button>').join('') +
          '</div>'
      ).join('') +
      '<div class="ll-head" role="heading" aria-level="2">Triggers</div><p class="ll-sub ll-inset">Short runs that come up again and again. Read each one as a single move.</p>' +
      '<div class="pk-list" data-name="triggers">' +
      TRIGGERS.map(([a, n, d]) => '<button class="pk-row pk-tap ll-trow" data-do="note" data-mv="' + esc(a) + '"><span class="pk-row-text"><b>' + n + '</b><small>' + d + '</small></span>' + moves(a) + '</button>').join('') +
      '</div></div></div>';
    makeView('pgNotation');
  }

  // ---------- LL-018 · Move drills ----------
  const ROUND = 10;
  const POOL = ['R', "R'", 'R2', 'L', "L'", 'U', "U'", 'U2', 'F', "F'", 'D', "D'"];
  const LINES = ['R', "U'", 'R U', "R U R' U'", "R' F R F'", "R U R' U R U2 R'", "R U2 R' U' R U' R'", "F R U R' U' F'", "R U' R U R U R U' R' U' R2", "R U R' U' R' F R2 U' R' U' R U R' F'"];
  const BPM = [40, 60, 80];
  // tab 0 is Name the move (q asked so far, ans, given = the pick or null), tab 1 Read and turn (line)
  const G = { tab: 0, q: 0, right: 0, ans: null, given: null, line: 0, beat: false, bpm: 1, timer: null, ticks: 0 };
  const TRIG = ["R U R' U R U2 R'", "R U R' U'", "R' F R F'", "R U R' U", "R U2 R'", "R U' R'", "R U R'"].map((t) => t.split(' '));
  // a line cut into triggers and the single moves between them
  function chunks(alg) {
    const mv = labels(alg),
      out = [];
    for (let i = 0; i < mv.length; ) {
      const t = TRIG.find((tr) => tr.every((x, k) => mv[i + k] === x));
      out.push({ trig: !!t, alg: mv.slice(i, i + (t ? t.length : 1)).join(' ') });
      i += t ? t.length : 1;
    }
    return out;
  }
  const random = (a) => a[Math.floor(Math.random() * a.length)];
  const inverse = (l) => CUBE.print(CUBE.invert(l));
  const spoken = (l) => SOLVE.spoken(CUBE.parse(l)[0]);

  function drawDrills() {
    page('pgDrills').querySelector('.ll-pushbody').innerHTML =
      '<div class="pk-seg" data-name="drill-picker" role="group" aria-label="Drill"><span class="pk-seg-ind"></span>' +
      ['Name the move', 'Read and turn'].map((n, i) => '<button class="' + (G.tab === i ? 'on' : '') + '" aria-pressed="' + (G.tab === i) + '">' + n + '</button>').join('') + '</div>' +
      '<div class="ll-drill" data-name="drill"></div>';
    drawDrill();
    Parts.refresh();
  }
  function drawDrill() {
    const el = part('pgDrills', 'drill');
    el.classList.toggle('ll-naming', G.tab === 0);
    if (G.tab === 0) {
      el.innerHTML =
        '<p class="ll-sub">The cube makes one turn. Tap the move you saw.</p>' +
        '<span class="ll-count" data-name="round-count"></span>' +
        '<div class="ll-stage" data-name="cube-area"><div class="ll-lean"><div class="ll-scene"><div data-name="cube-3d"></div></div></div></div>' +
        '<p class="ll-result" data-name="result" role="status"></p>' +
        '<div class="ll-choices" data-name="choices"></div>' +
        '<div class="ll-spacer"></div>' +
        '<button class="pk-btn pk-cta pk-solid pk-press-solid ll-cta ll-held" data-do="show" data-name="show-button"></button>';
      makeView('pgDrills');
      drawName();
    } else drawLine();
  }
  function drawName() {
    const asked = G.ans !== null,
      over = G.given !== null && G.q === ROUND;
    part('pgDrills', 'round-count').textContent = 'Move ' + Math.max(1, G.q) + ' of ' + ROUND;
    part('pgDrills', 'result').textContent =
      G.given === null ? '' : (G.given === G.ans ? 'Right, ' + spoken(G.ans) + '.' : 'That was ' + spoken(G.ans) + ', not ' + spoken(G.given) + '.') + (over ? ' You named ' + G.right + ' of ' + ROUND + '.' : '');
    part('pgDrills', 'choices').innerHTML = (asked ? G.opts : [])
      .map((l) => '<button class="pk-btn pk-glass pk-press ll-key' + (G.given === null ? '' : l === G.ans ? ' ll-right' : ' ll-spent') + '" data-do="answer" data-mv="' + esc(l) + '"' + (G.given !== null ? ' aria-disabled="true"' : '') + '><b>' + esc(l) + '</b>' + FINGERS.tag(l) + '</button>')
      .join('');
    part('pgDrills', 'show-button').textContent = !asked ? 'Show a move' : G.given === null ? 'Show it again' : over ? 'New round' : 'Next move';
  }
  function show() {
    if (G.ans === null || G.given !== null) {
      if (G.q === ROUND) G.q = G.right = 0;
      G.q++;
      const last = G.ans;
      do G.ans = random(POOL);
      while (G.ans === last);
      G.given = null;
      // its opposite is always a choice (or a quarter turn of the same face), so the direction has to be seen too
      const inv = inverse(G.ans);
      const o = new Set([G.ans, inv === G.ans ? G.ans[0] : inv]);
      while (o.size < 4) o.add(random(POOL));
      G.opts = [...o].map((l) => [Math.random(), l]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      drawName();
    }
    return play(views.pgDrills, G.ans);
  }
  function answer(l) {
    if (G.given !== null) return;
    G.given = l;
    if (l === G.ans) G.right++;
    drawName();
  }

  function drawLine() {
    const el = part('pgDrills', 'drill');
    const over = G.line >= LINES.length;
    el.innerHTML =
      '<p class="ll-sub">Do each line on your own cube, slowly, turning each move with its own finger. A box is a trigger. Read it as one move.</p>' +
      '<span class="ll-count" data-name="round-count">' + (over ? 'All ' + LINES.length + ' lines done' : 'Line ' + (G.line + 1) + ' of ' + LINES.length) + '</span>' +
      '<div class="ll-read" data-name="line">' +
      (over ? '<p class="ll-sub">Come back to these whenever a move feels awkward. Even and slow is the goal.</p>' : chunks(LINES[G.line]).map((c) => '<span class="' + (c.trig ? 'll-trig' : 'll-single') + '">' + moves(c.alg) + '</span>').join('')) +
      '</div>' +
      '<div class="pk-list"><div class="pk-row pk-switch-row" data-name="beat-row"><i class="ll-beat" data-name="beat-dot" aria-hidden="true"></i><span class="pk-row-text">Steady beat<small>A soft tick for an even pace. On silent, the dot still blinks.</small></span>' +
      '<span class="pk-switch' + (G.beat ? ' on' : '') + '" role="switch" tabindex="0" aria-checked="' + G.beat + '" aria-label="Steady beat" data-name="beat-switch"><span class="pk-switch-knob"></span></span></div></div>' +
      '<div class="pk-seg" data-name="beat-speed" role="group" aria-label="Beats a minute"' + (G.beat ? '' : ' hidden') + '><span class="pk-seg-ind"></span>' +
      BPM.map((x, i) => '<button class="' + (i === G.bpm ? 'on' : '') + '" aria-pressed="' + (i === G.bpm) + '">' + x + ' a minute</button>').join('') + '</div>' +
      '<div class="ll-spacer"></div>' +
      '<button class="pk-btn pk-cta pk-solid pk-press-solid ll-cta ll-held" data-do="line" data-name="line-button">' + (over ? 'Start again' : G.line === LINES.length - 1 ? 'Done' : 'Done, next line') + '</button>';
    Parts.refresh();
  }

  // the beat: a short soft tick made here, no sound file. iOS only lets it play once the switch has been tapped
  let audio = null;
  function tick() {
    G.ticks++;
    const dot = part('pgDrills', 'beat-dot');
    if (dot) MOTION.animate(dot, [{ opacity: 1 }, { opacity: 0.25 }], { spring: 'ripple', fade: true });
    if (!audio) return;
    if (audio.state !== 'running') audio.resume().catch(() => {});
    const o = audio.createOscillator(),
      g = audio.createGain(),
      t = audio.currentTime;
    o.frequency.value = 1200;
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + 0.06);
  }
  function setBeat(on) {
    clearInterval(G.timer);
    G.timer = null;
    G.beat = on;
    if (on) {
      const AC = window.AudioContext || window.webkitAudioContext;
      try {
        audio = audio || (AC ? new AC() : null);
      } catch (e) {}
      tick();
      G.timer = setInterval(tick, 60000 / BPM[G.bpm]);
    } else if (audio) audio.suspend().catch(() => {});
    const sw = part('pgDrills', 'beat-switch'),
      seg = part('pgDrills', 'beat-speed');
    if (sw) Parts.setSwitch(sw, on);
    if (seg) seg.hidden = !on;
    Parts.refresh();
  }

  // ---------- pages, taps ----------
  // the pinned cube gets a plain strip behind the top bar while it's pinned, so the list never shows above it
  function pinned(id) {
    const pin = page(id).querySelector('.ll-pin');
    if (pin) pin.classList.toggle('ll-pinned', page(id).scrollTop > 0 && pin.getBoundingClientRect().top - page(id).getBoundingClientRect().top <= parseFloat(getComputedStyle(pin).top) + 1);
  }
  const PAGES = [
    { id: 'pgHands', key: 'hands', pill: 'Hands and moves' },
    { id: 'pgNotation', key: 'notation', pill: 'Notation' },
    { id: 'pgDrills', key: 'drills', pill: 'Move drills' },
  ];
  function mount() {
    if ($('pgHands')) return;
    PAGES.forEach((p) => {
      $('pages').insertAdjacentHTML('beforeend', '<section class="pk-push ll-push" id="' + p.id + '">' + SOLVE.bar(p.id, 'title-pill') + '<div class="ll-pushbody"></div></section>');
      part(p.id, 'title-pill').textContent = p.pill;
      SCR.mark($(p.id), p.key);
      $(p.id).addEventListener('scroll', () => pinned(p.id), { passive: true });
      $(p.id).addEventListener('click', tap);
    });
    $('pgHands').addEventListener('pk:pop', mirrorOff);
    $('pgDrills').addEventListener('pk:pop', () => setBeat(false));
    $('pgDrills').addEventListener('pk:change', change);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      mirrorClose();
      if (G.beat) setBeat(false);
    });
  }
  function tap(ev) {
    const b = ev.target.closest('[data-do]');
    if (!b) return;
    const id = b.closest('.pk-push').id,
      mv = b.dataset.mv;
    const act = {
      try() {
        pick(id, b);
        part(id, 'move-caption').textContent = spoken(mv) + ' · ' + FINGERS.of(mv).who;
        play(views[id], mv);
      },
      note() {
        pick(id, b);
        const t = TRIGGERS.find((x) => x[0] === mv);
        part(id, 'move-caption').textContent = t ? t[1] + ' · ' + mv : SOLVE.say(CUBE.parse(mv)[0]);
        play(views[id], mv, true);
      },
      mirror: () => (part(id, 'mirror').hidden ? mirrorOn() : mirrorOff()),
      notation: openNotation,
      drills() {
        mirrorClose();
        Object.assign(G, { tab: 0, q: 0, right: 0, ans: null, given: null, line: 0 });
        drawDrills();
        SOLVE.push('pgDrills');
      },
      done() {
        SOLVE.markStage('foundation.hands');
        Parts.pop($('pgHands'));
      },
      show,
      answer: () => answer(mv),
      line() {
        G.line = G.line >= LINES.length ? 0 : G.line + 1;
        drawLine();
        $('pgDrills').scrollTop = 0;
      },
    }[b.dataset.do];
    if (act) act();
  }
  function change(ev) {
    const el = ev.target.closest('[data-name]');
    if (!el) return;
    if (el.dataset.name === 'beat-switch') setBeat(!!ev.detail.on);
    const i = ev.detail.index;
    if (el.dataset.name === 'drill-picker' || el.dataset.name === 'beat-speed') el.querySelectorAll('button').forEach((x, k) => x.setAttribute('aria-pressed', String(k === i)));
    if (el.dataset.name === 'drill-picker') {
      G.tab = i;
      setBeat(false);
      drawDrill();
    }
    if (el.dataset.name === 'beat-speed') {
      G.bpm = i;
      setBeat(true);
    }
  }

  return { mount, open, openNotation, play, chunks, views, ROWS, GROUPS, TRIGGERS, POOL, LINES, HOME, LOOK, G, cam };
})();
