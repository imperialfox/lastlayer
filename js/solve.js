/* Lastlayer · solve.js (0.5.0, Q05)
   Getting help with a cube: Enter your cube (LL-007), Just the last layer (LL-008) and the guided step (LL-009), from
   prototype 1.3's screens B, C and D. Also the lessons: a Foundation or Intermediate widget opens the guided step on a
   sample cube for its stage (flow step 2, "watch it first").
   - All three are the kit's pushed pages (10), in #pages above the app; the tab bar steps aside while one is open.
   - The colours tapped in are checked by CUBE_CHECK (Q02) and solved by SOLVER (Q03) at Home's level (Advanced isn't
     taught in version 1, so it uses Intermediate: the Q05 default). They stay while the app is open, never saved.
   - The guided step shows one step of the solver at a time: its moves, a progress bar per move (D22), the move in
     words, and the step's one line of explanation (D12). Next move is the big button (D06, D16, D17); Back and Play are
     widget tiles (D24); tapping the right or left half of the screen is next or back (D18, D19, D21).
   - A lesson stage played to its end is marked Seen (lastlayer › seen, by LESSONS stage id).
   Every part is a parts kit part; the only timing is the kit's gentle spring for the cube's turn (D20).
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
const SOLVE = (() => {
  const LETTERS = ['W', 'Y', 'G', 'B', 'R', 'O'];
  const DC = { W: 'w', Y: 'y', G: 'g', B: 'b', R: 'r', O: 'o' };
  const dc = (k) => DC[k] || 'n';
  const cap = (t) => t[0].toUpperCase() + t.slice(1);

  // which lesson stage (LESSONS id) each solver stage (CUBE.STAGES) belongs to; Foundation's last layer has four parts
  const LESSON_OF = {
    foundation: { cross: 'foundation.cross', corners: 'foundation.corners', twoLayers: 'foundation.middle', topCross: 'foundation.lastLayer', topEdges: 'foundation.lastLayer', cornersPlaced: 'foundation.lastLayer', solved: 'foundation.lastLayer' },
    intermediate: { cross: 'intermediate.cross', twoLayers: 'intermediate.f2l', topCross: 'intermediate.oll', topFace: 'intermediate.oll', cornersMatched: 'intermediate.pll', solved: 'intermediate.pll' },
  };
  const lessonName = (id) => (stageOf(id) || { s: { name: id } }).s.name;
  // the parts of a lesson stage, in order (its solver stages)
  const partsOf = (level, id) => CUBE.STAGES[level].filter((g) => LESSON_OF[level][g] === id);
  const solveLevel = () => (SET.level() === 'intermediate' || SET.level() === 'advanced' ? 'intermediate' : 'foundation');

  // ---------- the moves in words (formal, D12) ----------
  // Each move is said by its standard name, as cubers say it (U, U prime, U2; wide, slice and rotation names), then
  // which way it goes on the cube in front of you. Ivan, 21 Dec 2026: name the moves the way the community does.
  // [clockwise, anticlockwise, the name for a half turn]
  const SAY = {
    U: ['Up face clockwise, so the top layer turns to the left', 'Up face anticlockwise, so the top layer turns to the right', 'Up face'],
    D: ['Down face clockwise, so the bottom layer turns to the right', 'Down face anticlockwise, so the bottom layer turns to the left', 'Down face'],
    R: ['Right face clockwise, so the right side turns up', 'Right face anticlockwise, so the right side turns down', 'Right face'],
    L: ['Left face clockwise, so the left side turns down', 'Left face anticlockwise, so the left side turns up', 'Left face'],
    F: ['Front face clockwise', 'Front face anticlockwise', 'Front face'],
    B: ['Back face clockwise, as seen from behind', 'Back face anticlockwise, as seen from behind', 'Back face'],
    M: ['M slice, turned like L, so the middle slice moves down', 'M slice, turned like L prime, so the middle slice moves up', 'M slice'],
    E: ['E slice, turned like D, so the middle layer moves to the right', 'E slice, turned like D prime, so the middle layer moves to the left', 'E slice'],
    S: ['S slice, turned like F, so the middle slice turns clockwise as seen from the front', 'S slice, turned like F prime, so the middle slice turns anticlockwise as seen from the front', 'S slice'],
    u: ['Wide U clockwise, so the top two layers turn to the left', 'Wide U anticlockwise, so the top two layers turn to the right', 'Wide U'],
    d: ['Wide D clockwise, so the bottom two layers turn to the right', 'Wide D anticlockwise, so the bottom two layers turn to the left', 'Wide D'],
    r: ['Wide R clockwise, so the right two layers turn up', 'Wide R anticlockwise, so the right two layers turn down', 'Wide R'],
    l: ['Wide L clockwise, so the left two layers turn down', 'Wide L anticlockwise, so the left two layers turn up', 'Wide L'],
    f: ['Wide F clockwise, so the front two layers turn clockwise', 'Wide F anticlockwise, so the front two layers turn anticlockwise', 'Wide F'],
    b: ['Wide B clockwise, as seen from behind', 'Wide B anticlockwise, as seen from behind', 'Wide B'],
    x: ['Cube rotation, turned like R, so the front goes to the top', 'Cube rotation, turned like R prime, so the front goes to the bottom', 'Cube rotation, turned like R'],
    y: ['Cube rotation, turned like U, so the front goes to the left', 'Cube rotation, turned like U prime, so the front goes to the right', 'Cube rotation, turned like U'],
    z: ['Cube rotation, turned like F, so the top goes to the right', 'Cube rotation, turned like F prime, so the top goes to the left', 'Cube rotation, turned like F'],
  };
  // the move's name as said aloud: R, R prime, R2
  const spoken = (mv) => mv.m + ['', '', '2', ' prime'][mv.n];
  const say = (mv) => spoken(mv) + ' · ' + (mv.n === 2 ? SAY[mv.m][2] + ', half a turn' : SAY[mv.m][mv.n === 1 ? 0 : 1]) + '.';
  const label = (mv) => mv.m + ['', '', '2', "'"][mv.n];

  // ---------- icons ----------
  const PATH = { chevL: 'M15 5l-7 7 7 7', chevR: 'M9 5l7 7-7 7', back: 'M11 6l-6 6 6 6M19 6l-6 6 6 6' };
  const svg = (n, s) =>
    n === 'play'
      ? '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>'
      : n === 'pause'
        ? '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>'
        : '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + PATH[n] + '"/></svg>';

  const bar = (key, pill) =>
    '<div class="ll-bar"><button class="pk-btn pk-circle pk-glass pk-press" data-pop="' + key + '" data-name="back-button" aria-label="Back">' + svg('chevL', 22) + '</button>' +
    '<span class="pk-glass ll-pill" data-name="' + pill + '"></span></div>';
  // the two halves tapZones lights up, and the left edge's strip where the kit's swipe back starts (D18, D21)
  const zones = () =>
    '<div class="ll-zones" data-name="tap-zones" aria-hidden="true">' +
    '<div class="ll-zone ll-zl"><div class="ll-zfl"></div><span class="ll-zch">' + svg('chevL', 28) + '</span></div>' +
    '<div class="ll-zone ll-zr"><div class="ll-zfl"></div><span class="ll-zch">' + svg('chevR', 28) + '</span></div></div>' +
    '<div class="ll-backedge" data-name="swipe-back-edge" aria-hidden="true"></div>';
  const palette = () =>
    '<div class="ll-pal" data-name="colour-palette" role="radiogroup" aria-label="Colour">' +
    LETTERS.map((k) => '<button data-k="' + k + '" data-c="' + dc(k) + '" role="radio" aria-label="' + cap(CUBE.COLOURS[k]) + '"></button>').join('') +
    '</div>';

  // ---------- Play's speeds (saved as settings.playSpeed) ----------
  // turn: how long each turn takes, as a share of the kit's gentle spring; gap: the pause after it, in ms before the
  // kit's speed. Slow leaves time to make each move on a cube in your hands; Fast is for watching a step go by.
  const SPEEDS = [
    { id: 'slow', name: 'Slow', turn: 1.6, gap: 2200 },
    { id: 'steady', name: 'Steady', turn: 1.25, gap: 1000 },
    { id: 'normal', name: 'Normal', turn: 1, gap: 250 },
    { id: 'fast', name: 'Fast', turn: 0.6, gap: 60 },
  ];
  const speedNow = () => SPEEDS.find((x) => x.id === D.settings.playSpeed) || SPEEDS[2];

  // Play's speed, folded into one small button until tapped (Ivan, 20 Dec 2026: cleaner): under Play here and on a case
  const speedBox = (id) =>
    '<div class="ll-speed"><button class="pk-btn pk-glass pk-press ll-speed-toggle" data-name="speed-button" aria-expanded="false" aria-controls="' + id + '"></button>' +
    '<div class="pk-seg ll-speeds" id="' + id + '" data-name="speed-picker" role="group" aria-label="Play speed" hidden><span class="pk-seg-ind"></span>' +
    SPEEDS.map((x) => '<button data-speed="' + x.id + '">' + x.name + '</button>').join('') + '</div></div>';

  // ---------- the pages ----------
  let pages = null;
  function mount() {
    if (pages) return;
    pages = document.createElement('div');
    pages.id = 'pages';
    pages.className = 'll-pages';
    pages.innerHTML =
      // LL-007 · Enter your cube (prototype B)
      '<section class="pk-push ll-push" id="pgEnter">' + bar('pgEnter', 'face-pill') +
      '<div class="ll-pushbody">' +
      '<p class="ll-t2" role="heading" aria-level="1" data-name="face-instruction"></p><p class="ll-sub" data-name="face-hint"></p>' +
      '<div class="ll-banner ll-wrong-banner" data-name="check-message" role="alert" hidden><span class="ll-dot"></span><span></span></div>' +
      '<div class="ll-face-frame"><div class="ll-face-big" data-name="face-squares"></div>' +
      ['top', 'right', 'bottom', 'left'].map((e) => '<i class="ll-edge-cue ll-cue-' + e + '" data-name="edge-cue" aria-hidden="true"></i>').join('') +
      '</div>' +
      '<div class="ll-net" data-name="faces-entered"></div>' +
      palette() +
      '<p class="ll-foot ll-centre">Pick a colour, then tap the squares.</p>' +
      '<div class="ll-spacer"></div>' +
      '<button class="pk-btn pk-cta pk-solid pk-press-solid ll-cta ll-held" data-act="next-face" data-name="next-button">Next face</button>' +
      '</div></section>' +
      // LL-008 · Just the last layer (prototype C)
      '<section class="pk-push ll-push" id="pgLast">' + bar('pgLast', 'square-count-pill') +
      '<div class="ll-pushbody">' +
      '<p class="ll-t2" role="heading" aria-level="1">Look down at the top layer</p>' +
      '<p class="ll-sub">Your first two layers need to be solved already. If they aren\'t, use Solve my cube. Hold yellow on top with green facing you, then enter the top face and the top row of each side.</p>' +
      '<div class="ll-banner ll-wrong-banner" data-name="check-message" role="alert" hidden><span class="ll-dot"></span><span></span></div>' +
      '<div class="ll-ll" data-name="last-layer-squares"></div>' +
      palette() +
      '<div class="ll-spacer"></div>' +
      '<button class="pk-btn pk-cta pk-solid pk-press-solid ll-cta ll-held" data-act="check-last" data-name="check-button">Check my cube</button>' +
      '</div></section>' +
      // LL-009 · Guided step (prototype D)
      '<section class="pk-push ll-push" id="pgStep">' + bar('pgStep', 'stage-pill') + zones() +
      '<div class="ll-pushbody ll-nosel" data-own-gesture>' +
      '<div class="ll-prog" data-name="move-bars"></div>' +
      '<div class="ll-banner" data-name="skipped-banner" hidden><span class="ll-dot ll-good"></span><span></span><button class="pk-btn pk-text ll-restart" data-do="restart" data-name="start-again-button" hidden>Start again</button></div>' +
      '<p class="ll-stagename" role="heading" aria-level="1" data-name="stage-title"></p>' +
      '<div class="ll-stage" data-name="cube-area"><div class="ll-lean"><div class="ll-scene"><div data-name="cube-3d"></div></div></div></div>' +
      '<div class="ll-moves" data-name="moves"></div>' +
      '<p class="ll-movetext" data-name="move-words" aria-live="polite"></p>' +
      '<p class="ll-explain ll-steptext" data-name="explanation"></p>' +
      '<div class="ll-spacer"></div>' +
      '<button class="pk-btn pk-cta pk-solid pk-press-solid ll-cta" data-act="next" data-name="next-move-button">Next move</button>' +
      '<div class="ll-transport">' +
      '<button class="pk-row pk-tap" data-act="back" data-name="back-tile" aria-label="Previous move">' + svg('back', 26) + '<span class="ll-wname">Back</span></button>' +
      '<button class="pk-row pk-tap" data-act="play" data-name="play-tile"></button>' +
      '</div>' +
      speedBox('llSpeeds') +
      '</div></section>';
    document.body.appendChild(pages);
    SCR.mark($('pgEnter'), 'enter');
    SCR.mark($('pgLast'), 'last-layer');
    SCR.mark($('pgStep'), 'step');
    drawSpeed();
    G.view = CUBE3D.make($('pgStep').querySelector('[data-name="cube-3d"]'));
    CUBE3D.paint(G.view, CUBE.SOLVED);
    wire();
  }

  const top = () => [...pages.querySelectorAll('.pk-push.pk-on')].pop() || null;
  const under = () => top() || document.querySelector('.wrap');
  function push(id) {
    const pg = $(id);
    pg.scrollTop = 0;
    Parts.push(pg, { under: under() });
  }
  // the tab bar steps aside while a pushed page is open (prototype 1.3, the kit's fade), and everything under the top
  // page is inert, so VoiceOver and a keyboard can't reach the buttons behind it
  // (a sheet or cover over everything makes the pages inert too, Q12)
  function settleInert() {
    const t = top(),
      over = A11Y.modal();
    $('dock').classList.toggle('ll-away', !!t);
    $('dock').inert = !!t || over;
    document.querySelector('.wrap').inert = !!t || over;
    pages.inert = over;
    pages.querySelectorAll('.pk-push').forEach((pg) => (pg.inert = pg.classList.contains('pk-on') && pg !== t));
  }
  const dockAway = () => setTimeout(settleInert, 0);

  // ---------- LL-007 · Enter your cube ----------
  // the faces in the order they're asked for, how to hold the cube for each, and the CUBE face each one is
  const FACES = [
    { c: 'Y', f: 'U', title: 'Hold yellow on top, green facing you', hint: 'Look down at the top face. Green is nearest you.', edges: 'BOGR' },
    { c: 'G', f: 'F', title: 'Now look at the green face', hint: 'Keep yellow on top.', edges: 'YOWR' },
    { c: 'O', f: 'R', title: 'Turn the cube to the orange face', hint: 'Turn it to the left, keeping yellow on top.', edges: 'YBWG' },
    { c: 'B', f: 'B', title: 'Turn the cube to the blue face', hint: 'Turn it to the left again, keeping yellow on top.', edges: 'YRWO' },
    { c: 'R', f: 'L', title: 'Turn the cube to the red face', hint: 'Turn it to the left again, keeping yellow on top.', edges: 'YGWB' },
    { c: 'W', f: 'D', title: 'Tip the cube to see the white face', hint: 'Turn back to green, then tip the bottom towards you, so green is at the top.', edges: 'GOBR' },
  ];
  // edges: the colours of the centres next to the face, as you hold it (top, right, bottom, left). They show as thin
  // bars round the nine squares, so the face can only be read one way round (the tests check them against CUBE)
  // where each face sits in the small unfolded cube: row and column of a 3 × 4 grid
  const NET = { U: [1, 2], L: [2, 1], F: [2, 2], R: [2, 3], B: [2, 4], D: [3, 2] };
  const E = { faces: FACES.map((f) => [...'....'].concat([f.c], [...'....'])), face: 0, furthest: 0, paint: 'Y', wrong: null };
  const enteredCube = () => CUBE.FACES.map((f) => E.faces[FACES.findIndex((x) => x.f === f)].join('')).join('');

  function drawPalette(pg, k) {
    pg.querySelectorAll('.ll-pal button').forEach((b) => {
      b.classList.toggle('on', b.dataset.k === k);
      b.setAttribute('aria-checked', String(b.dataset.k === k));
    });
  }
  // draws html into el, keeping the elements already there when their number hasn't changed, so the square just tapped
  // keeps VoiceOver's and the keyboard's place
  function redraw(el, html) {
    const next = document.createElement('div');
    next.innerHTML = html;
    const was = el.querySelectorAll('*'),
      now = next.querySelectorAll('*');
    if (was.length !== now.length) return void (el.innerHTML = html);
    now.forEach((n, i) => {
      [...was[i].attributes].forEach((a) => n.hasAttribute(a.name) || was[i].removeAttribute(a.name));
      [...n.attributes].forEach((a) => was[i].getAttribute(a.name) !== a.value && was[i].setAttribute(a.name, a.value));
    });
  }
  function message(pg, text) {
    const m = pg.querySelector('[data-name="check-message"]');
    m.hidden = !text;
    m.lastChild.textContent = text || '';
  }
  function drawEnter() {
    const pg = $('pgEnter'),
      F = FACES[E.face];
    pg.querySelector('[data-name="face-pill"]').textContent = 'Face ' + (E.face + 1) + ' of 6';
    pg.querySelector('[data-name="face-instruction"]').textContent = F.title;
    pg.querySelector('[data-name="face-hint"]').textContent = F.hint;
    pg.querySelectorAll('.ll-edge-cue').forEach((el, k) => (el.dataset.c = dc(F.edges[k])));
    const squares = E.faces[E.face]
      .map((k, i) => {
        const fixed = i === 4,
          wrong = E.wrong === i;
        return '<button class="ll-sq' + (fixed ? ' ll-fixed' : '') + (wrong ? ' ll-wrong' : '') + '" data-i="' + i + '" data-c="' + dc(k) + '" aria-label="' + (fixed ? 'Centre, ' + CUBE.COLOURS[k] : cap(CUBE_CHECK.where(i).split(' on ')[0].slice(4)) + ', ' + (CUBE.COLOURS[k] || 'empty')) + '"' + (fixed ? ' aria-disabled="true"' : '') + '></button>';
      })
      .join('');
    redraw(pg.querySelector('[data-name="face-squares"]'), squares);
    const net = FACES.map((f, fi) => {
      const open = fi <= E.furthest;
      return '<button class="ll-netface' + (fi === E.face ? ' ll-now' : '') + '" data-face="' + fi + '" style="grid-row:' + NET[f.f][0] + ';grid-column:' + NET[f.f][1] + '"' + (open ? '' : ' disabled') + ' aria-label="' + cap(CUBE.COLOURS[f.c]) + ' face">' +
        E.faces[fi].map((k) => '<i data-c="' + (open ? dc(k) : 'x') + '"></i>').join('') + '</button>';
    }).join('');
    redraw(pg.querySelector('[data-name="faces-entered"]'), net);
    drawPalette(pg, E.paint);
    pg.querySelector('[data-act="next-face"]').textContent = E.face === 5 ? 'Check my cube' : 'Next face';
  }
  function openEnter() {
    E.face = 0;
    E.wrong = null;
    message($('pgEnter'), '');
    drawEnter();
    push('pgEnter');
  }
  // the check says "the right face"; this page names faces by colour, so its message does too (FACES order)
  const byColour = (t) => t.replace(/\b(top|front|right|back|left|bottom) face\b/g, (m, w) => CUBE.COLOURS[FACES[['top', 'front', 'right', 'back', 'left', 'bottom'].indexOf(w)].c] + ' face');
  function checkEntered() {
    const s = enteredCube();
    const c = CUBE_CHECK.cube(s);
    if (!c.ok) {
      // go to the face with the square that looks wrong and mark it (Q02's "Left for later")
      const fi = FACES.findIndex((x) => x.f === CUBE.FACES[(c.square / 9) | 0]);
      E.face = fi;
      E.furthest = Math.max(E.furthest, fi);
      E.wrong = c.square % 9;
      drawEnter();
      message($('pgEnter'), byColour(c.text));
      $('pgEnter').scrollTop = 0;
      return;
    }
    startCube(s, 'pgEnter');
  }

  // ---------- LL-008 · Just the last layer ----------
  // the 21 squares in CUBE_CHECK.LL_SQUARES order, and where each sits in a 5 × 5 view from above, green nearest you
  const LL_AT = [];
  for (let k = 0; k < 9; k++) LL_AT.push([((k / 3) | 0) + 1, (k % 3) + 1, 'top']);
  for (let k = 0; k < 3; k++) LL_AT.push([4, 1 + k, 'front']);
  for (let k = 0; k < 3; k++) LL_AT.push([3 - k, 4, 'right']);
  for (let k = 0; k < 3; k++) LL_AT.push([0, 3 - k, 'back']);
  for (let k = 0; k < 3; k++) LL_AT.push([1 + k, 0, 'left']);
  // each square by its place, so no two sound the same (Q12). A side's three run left to right as you look at that side
  const squareName = (a, k) =>
    a[2] === 'top'
      ? 'Top face, ' + [['back left', 'back middle', 'back right'], ['middle left', '', 'middle right'], ['front left', 'front middle', 'front right']][(k / 3) | 0][k % 3]
      : cap(a[2]) + ' face, top row, ' + ['left', 'middle', 'right'][k % 3];
  const L = { s: [...'....Y................'], paint: 'Y', wrong: null };
  function drawLast() {
    const pg = $('pgLast');
    pg.querySelector('[data-name="square-count-pill"]').textContent = '21 squares';
    const squares = LL_AT.map((a, k) => {
      const fixed = k === 4,
        side = a[2] !== 'top';
      return '<button class="ll-sq' + (side ? ' ll-edge ll-e-' + a[2] : '') + (fixed ? ' ll-fixed' : '') + (L.wrong === k ? ' ll-wrong' : '') + '" data-k="' + k + '" data-c="' + dc(L.s[k]) + '" style="grid-row:' + (a[0] + 1) + ';grid-column:' + (a[1] + 1) + '" aria-label="' +
        (fixed ? 'Top centre, yellow' : squareName(a, k) + ', ' + (CUBE.COLOURS[L.s[k]] || 'empty')) + '"' + (fixed ? ' aria-disabled="true"' : '') + '></button>';
    }).join('');
    redraw(pg.querySelector('[data-name="last-layer-squares"]'), squares);
    drawPalette(pg, L.paint);
  }
  function openLast() {
    L.wrong = null;
    message($('pgLast'), '');
    drawLast();
    push('pgLast');
  }
  function checkLast() {
    const c = CUBE_CHECK.lastLayer(L.s.join(''), 'G');
    if (!c.ok) {
      L.wrong = c.square;
      drawLast();
      message($('pgLast'), c.text);
      $('pgLast').scrollTop = 0;
      return;
    }
    startCube(c.cube, 'pgLast');
  }

  // ---------- LL-009 · Guided step ----------
  // G: the run being shown. steps is every step of the stages in the run, in order; k is the step showing and j how
  // many of its moves are done. The 3D cube (G.view) always shows the cube after those moves.
  // one: the pill's words when the run is a single case (showCase), else null.
  // own: the level and colours of your own cube, else null. from: where this run opened, start: its cube before any move
  const G = { view: null, level: 'foundation', lesson: null, one: null, own: null, start: null, from: { k: 0, j: 0 }, steps: [], k: 0, j: 0, playing: false, seen: {} };
  // your own cube, left part way: { own, k, j }. Checking the same colours at the same level carries on from there (Q12)
  let left = null;

  function begin(state, level, stages, banner, lesson, one, own) {
    G.level = level;
    G.lesson = lesson || null;
    G.one = one || null;
    G.playing = false;
    G.steps = [];
    stages.forEach((st, si) =>
      st.steps.forEach((step, i) => {
        const moves = CUBE.parse(step.moves);
        if (moves.length) G.steps.push({ stage: st, si, i, n: st.steps.length, step, moves });
      })
    );
    G.own = own || null;
    G.start = state;
    G.done = {};
    const back = own && left && left.own === own;
    place(back ? left : { k: 0, j: 0 }, back ? 'Carrying on from where you left.' : banner, back);
    push('pgStep');
    inView();
  }
  // show the run at step k after j of its moves, with the banner above it
  function place({ k, j }, banner, again) {
    G.k = k;
    G.j = j;
    G.from = { k, j };
    const done = G.steps.slice(0, k).flatMap((x) => x.moves).concat(G.steps[k] ? G.steps[k].moves.slice(0, j) : []);
    CUBE3D.settle(G.view); // a turn still running from the last run would paint its own cube over this one
    CUBE3D.paint(G.view, CUBE.apply(G.start, done.map(label).join(' ')));
    const b = $('pgStep').querySelector('[data-name="skipped-banner"]');
    b.hidden = !banner;
    b.children[1].textContent = banner || '';
    b.querySelector('[data-do="restart"]').hidden = !again;
    drawStep();
  }
  // Start again: the same cube from its first move
  function restart() {
    stop();
    left = null;
    place({ k: 0, j: 0 }, '');
    $('pgStep').scrollTop = 0;
    $('pgStep').focus({ preventScroll: true });
    inView();
  }
  // The move to make, and its words, stay above Next move while it's held at the bottom of a short screen (Q12)
  function inView() {
    const pg = $('pgStep');
    if (!pg.classList.contains('pk-on')) return;
    const floor = pg.querySelector('[data-act="next"]').getBoundingClientRect().top - 4;
    const words = pg.querySelector('[data-name="move-words"]').getBoundingClientRect(),
      now = pg.querySelector('.ll-moves .ll-now');
    let by = words.bottom - floor;
    if (now) by = Math.min(by, now.getBoundingClientRect().top - pg.querySelector('.ll-bar').getBoundingClientRect().bottom); // never past the move itself
    if (by > 0) pg.scrollTop += Math.ceil(by);
  }

  // your own cube, checked: solve it at Home's level and walk it through
  function startCube(s, from) {
    const level = solveLevel();
    const r = SOLVER.solve(s, level);
    if (!r.ok) {
      message($(from), r.text);
      return;
    }
    if (!r.stages.length) {
      Parts.toast('This cube is already solved.', { name: 'Already solved toast' });
      return;
    }
    // the lesson stages already finished before the first stage to do
    const first = LESSON_OF[level][r.stages[0].id];
    const L0 = LESSONS.levels.find((x) => x.id === level);
    const done = L0.stages.slice(0, L0.stages.findIndex((x) => x.id === first)).filter((x) => !x.page).map((x) => x.name); // not Hands and moves: it solves nothing
    const banner = done.length ? 'Already solved: ' + listOf(done) + '. Starting at ' + lessonName(first) + '.' : '';
    begin(s, level, r.stages, banner, null, null, level + ' ' + s);
  }
  const listOf = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  // a lesson: the guided step on a sample cube for one stage, with the stages before it solved (flow step 2)
  function openLesson(id) {
    const f = stageOf(id);
    if (!f || f.L.soon) return false;
    if (f.s.page === 'hands') return HANDS.open(), true; // Q10: a lesson of its own, not a solve
    const level = f.L.id,
      parts = partsOf(level, id);
    // a stage taught in parts shows all of them, each with its own sequence and not just a turn of the top (Q12)
    const whole = (stages) => parts.length < 2 || parts.every((g) => stages.some((st) => st.id === g && st.steps.some((x) => x.alg || x.case)));
    for (let tries = 0; tries < 200; tries++) {
      const mixed = CUBE.apply(CUBE.SOLVED, SCRAMBLE.random());
      const r = SOLVER.solve(mixed, level);
      if (!r.ok) continue;
      const at = r.stages.findIndex((st) => LESSON_OF[level][st.id] === id);
      if (at < 0) continue;
      const before = r.stages.slice(0, at).map((st) => st.moves).join(' ');
      const stages = r.stages.slice(at).filter((st) => LESSON_OF[level][st.id] === id);
      if (!whole(stages)) continue;
      const banner = at > 0 || f.L.stages.find((x) => !x.page).id !== id ? 'This is a sample cube with the stages before this one solved.' : 'This is a sample cube, mixed at random.';
      begin(CUBE.apply(mixed, before), level, stages, banner, id);
      return true;
    }
    Parts.toast('Lastlayer could not make a sample cube for this stage. Please try again.', { name: 'Lesson failed toast' });
    return false;
  }

  // one case on its own, over the page it's shown from: the warm-up's Show me on the 3D cube (LL-015, Q08). It belongs to
  // no lesson stage, so it marks nothing Seen, and Done goes back to that page
  function showCase({ pill, name, state, moves, text }) {
    begin(state, 'foundation', [{ id: 'case', name, steps: [{ moves, text }] }], '', null, pill);
  }

  const cur = () => G.steps[G.k];
  const atEnd = () => G.k === G.steps.length - 1 && G.j === cur().moves.length;
  function drawStep() {
    const pg = $('pgStep'),
      c = cur();
    if (!c) return;
    const id = LESSON_OF[G.level][c.stage.id],
      parts = partsOf(G.level, id);
    pg.querySelector('[data-name="stage-pill"]').textContent = G.one || lessonName(id) + (parts.length > 1 ? ' · ' + (parts.indexOf(c.stage.id) + 1) + ' of ' + parts.length : '');
    pg.querySelector('[data-name="stage-title"]').textContent = c.stage.name + (c.n > 1 ? ' · step ' + (c.i + 1) + ' of ' + c.n : '');
    const prog = pg.querySelector('[data-name="move-bars"]');
    if (prog.children.length !== c.moves.length || prog.dataset.k !== String(G.k)) {
      prog.dataset.k = String(G.k);
      prog.innerHTML = c.moves.map(() => '<span class="pk-progress"><i></i></span>').join('');
    }
    [...prog.children].forEach((b, i) => b.style.setProperty('--pk-v', i < G.j ? 100 : 0));
    // on a short screen the banner makes way for the moves once you've started (app.css)
    pg.querySelector('[data-name="skipped-banner"]').classList.toggle('ll-spent', G.k !== G.from.k || G.j !== G.from.j);
    const mv = pg.querySelector('[data-name="moves"]');
    mv.classList.toggle('ll-many', c.moves.length > 8);
    // a move lights up once you've pressed Next for it (done); the one to make now has a grey pulsing dot above it
    mv.innerHTML = c.moves.map((m, i) => '<span class="' + (i < G.j ? 'll-done' : i === G.j ? 'll-now" aria-current="step' : 'll-next') + '">' + esc(label(m)) + FINGERS.tag(label(m)) + '</span>').join('');
    const last = G.j === c.moves.length;
    pg.querySelector('[data-name="move-words"]').textContent = !last
      ? say(c.moves[G.j])
      : atEnd()
        ? G.one
          ? 'This case is complete. Now do it on your own cube.'
          : G.lesson
          ? 'This stage is complete. Now try it on your own cube.'
          : 'Your cube is solved.'
        : 'This step is complete.';
    pg.querySelector('[data-name="explanation"]').textContent = c.step.text;
    const next = pg.querySelector('[data-act="next"]');
    next.textContent = !last ? 'Next move' : atEnd() ? 'Done' : G.steps[G.k + 1].si !== c.si ? 'Next stage' : 'Next step';
    const play = pg.querySelector('[data-act="play"]');
    play.innerHTML = svg(G.playing ? 'pause' : 'play', 26) + '<span class="ll-wname">' + (G.playing ? 'Pause' : 'Play') + '</span>';
    play.setAttribute('aria-label', G.playing ? 'Pause' : 'Play the moves');
    inView();
  }

  // a stage of the lessons is Seen once its last part in this run has been played to the end
  function markSeen() {
    const c = cur();
    if (G.one || G.j !== c.moves.length || c.i !== c.n - 1) return;
    const id = LESSON_OF[G.level][c.stage.id];
    const later = G.steps.slice(G.k + 1).some((x) => LESSON_OF[G.level][x.stage.id] === id);
    if (later || G.done[id]) return;
    G.done[id] = true;
    markStage(id);
  }
  // one LESSONS stage is Seen, once, with today's date
  function markStage(id) {
    if (!D.seen.some((r) => r.id === id)) {
      D.seen.push({ id, date: dayOf() });
      if (!save()) Parts.toast("Lastlayer couldn't save this change on this device.", { name: 'Save failed toast' });
      drawHome();
      drawLearn();
      SPEED.refresh(); // Suggested next, when this was opened from Results
      PRACTISE.draw(); // its speed test widget suggests a retest after a finished level (D28)
    }
  }

  // one move forwards (d = 1) or back (d = -1); at the end of a step, forwards goes on to the next step
  async function go(d, k) {
    const c = cur();
    if (!c) return;
    if (d > 0) {
      if (G.j < c.moves.length) {
        const m = c.moves[G.j++];
        drawStep();
        const p = CUBE3D.turn(G.view, m, k);
        markSeen();
        await p;
      } else if (G.k < G.steps.length - 1) {
        G.k++;
        G.j = 0;
        drawStep();
      } else finish();
    } else {
      if (G.j > 0) {
        const m = c.moves[--G.j];
        drawStep();
        await CUBE3D.turn(G.view, { m: m.m, n: (4 - m.n) % 4 });
      } else if (G.k > 0) {
        G.k--;
        G.j = cur().moves.length;
        drawStep();
      }
    }
  }
  // Done: back to where it started (Home, or the lesson's widget), clearing the colours tapped in
  function finish() {
    stop();
    if (G.one || G.lesson) return void Parts.pop($('pgStep')); // back to the page it was opened from: Home, Learn, Results or the warm-up
    [...pages.querySelectorAll('.pk-push.pk-on')].reverse().forEach((pg) => Parts.pop(pg));
    if (!G.lesson) {
      E.faces = FACES.map((f) => [...'....'].concat([f.c], [...'....']));
      E.furthest = 0;
      L.s = [...'....Y................'];
    }
  }
  const stop = () => {
    if (G.playing) {
      G.playing = false;
      drawStep();
    }
  };
  // Play: the rest of this step's moves one after another, waiting a spring's length between them (D16). Each Play has
  // its own number, so one paused mid-wait ends there instead of carrying on beside the next
  let playRun = 0;
  async function play() {
    if (G.playing) return stop();
    const c = cur();
    if (G.j >= c.moves.length) {
      // at the step's end: the same step again from its first move, as on a case (LL-020)
      CUBE3D.settle(G.view);
      G.j = 0;
      CUBE3D.paint(G.view, CUBE.apply(G.start, G.steps.slice(0, G.k).flatMap((x) => x.moves).map(label).join(' ')));
    }
    const run = ++playRun,
      mine = () => G.playing && run === playRun;
    G.playing = true;
    drawStep();
    while (mine() && G.j < cur().moves.length) {
      const sp = speedNow();
      await go(1, sp.turn);
      // with motion off the turn jumps, so the pause also takes the turn's time and the pace stays the same
      const gap = (sp.gap + (MOTION.on() ? 0 : MOTION.dur('gentle') * sp.turn)) * (MOTION.speed() || 1);
      if (gap > 0 && mine() && G.j < cur().moves.length) await new Promise((r) => setTimeout(r, gap));
    }
    if (run !== playRun) return;
    G.playing = false;
    drawStep();
  }

  // the speed picker shows the saved speed
  function drawSpeed(open) {
    pages.querySelectorAll('.ll-speed').forEach((box) => {
      const tg = box.querySelector('.ll-speed-toggle');
      if (open !== undefined) {
        box.querySelector('.ll-speeds').hidden = !open;
        tg.setAttribute('aria-expanded', String(open));
      }
      tg.textContent = 'Play speed · ' + speedNow().name;
    });
    const now = speedNow().id;
    pages.querySelectorAll('.ll-speeds button').forEach((b) => {
      b.classList.toggle('on', b.dataset.speed === now);
      b.setAttribute('aria-pressed', String(b.dataset.speed === now));
    });
    Parts.refresh();
  }

  /* tap zones (D18, D19, D21), from prototype 1.3: the whole guided step, and the warm-up (D32), like stories. Left half back, right half
     next. The half lights up and its chevron shows (in app.css, kit values only); the cube stays still (Ivan, 20 Dec
     2026: the nudge was distracting).
     Sloppy taps count (Ivan, 20 Dec 2026): a finger that drags before it lets go is still a tap on the half it went
     down on, and the half stays lit while it's held, so the tap always feels taken. Only a real scroll of the page
     cancels it. The kit's swipe back works from the left edge (.ll-backedge) and the back button, not from the middle of
     the page, so a drag can never close the guided step by mistake.
     Next move, Back and Play are the same: let go anywhere near the button (within SLOP) and it counts, even after a
     drag off it. Keyboard presses still come as clicks.
     names: the page's data-act buttons that work this way; h.act(name) is a press on one, h.go(±1) a tap on a half. */
  const SLOP = 24;
  function tapZones(pg, names, h) {
    let t = null;
    let swallow = null; // the button whose own click to ignore, because its press already counted
    const zl = pg.querySelector('.ll-zl'),
      zr = pg.querySelector('.ll-zr');
    // where the phone's own swipes start: the strip along the bottom (Home, the app switcher)
    const EDGE = 40;
    const own = (el) => el.closest('a, input, .pk-seg, .pk-switch, [data-pop], .ll-backedge, .ll-speed-toggle');
    const ACTS = names.map((n) => '#' + pg.id + ' [data-act="' + n + '"]').join(', ');
    const clear = () => {
      if (t && t.z) t.z.classList.remove('ll-down');
      t = null;
    };
    const fire = (tt) => {
      if (tt.b) {
        swallow = { b: tt.b, at: Date.now() };
        h.act(tt.b.dataset.act);
      } else h.go(tt.d);
    };
    pg.addEventListener('pointerdown', (e) => {
      if (e.button > 0 || own(e.target)) return;
      const b = e.target.closest('button');
      if (b && !b.matches(ACTS)) return;
      const r = pg.getBoundingClientRect(),
        d = e.clientX - r.left < r.width / 2 ? -1 : 1;
      const two = !!t; // two fingers down at once: a pinch, if the phone then takes them
      clear(); // a second finger takes over from the first, whose half mustn't stay lit
      t = { id: e.pointerId, two, x: e.clientX, y: e.clientY, far: 0, d, b, z: b ? null : d < 0 ? zl : zr, top: pg.scrollTop };
      if (t.z) t.z.classList.add('ll-down');
    });
    pg.addEventListener('pointermove', (e) => {
      if (t && e.pointerId === t.id) t.far = Math.max(t.far, Math.hypot(e.clientX - t.x, e.clientY - t.y));
    });
    pg.addEventListener('pointerup', (e) => {
      if (!t || e.pointerId !== t.id) return;
      const tt = t;
      clear();
      if (Math.abs(pg.scrollTop - tt.top) > 2) return;
      if (tt.b) {
        const r = tt.b.getBoundingClientRect();
        if (e.clientX < r.left - SLOP || e.clientX > r.right + SLOP || e.clientY < r.top - SLOP || e.clientY > r.bottom + SLOP) return;
      }
      fire(tt);
    });
    // the browser took the finger (it may be starting a scroll): count it unless the page really scrolled. Not when it was
    // the phone's: a swipe that went further than a sloppy tap, one from the bottom edge, a pinch or a drag while zoomed
    // in, or the app going away. Counting those would leave the cube on screen a move ahead of yours (Q12)
    pg.addEventListener('pointercancel', (e) => {
      if (!t || e.pointerId !== t.id) return;
      const tt = t;
      clear();
      const zoomed = window.visualViewport && window.visualViewport.scale > 1.01;
      if (tt.two || zoomed || tt.far > SLOP || tt.y > window.innerHeight - EDGE) return;
      setTimeout(() => {
        if (!document.hidden && Math.abs(pg.scrollTop - tt.top) <= 2) fire(tt);
      }, 120);
    });
    // a button's click after its press already counted is ignored; a click with no press (a keyboard) counts
    pg.addEventListener(
      'click',
      (e) => {
        const b = e.target.closest && e.target.closest(ACTS);
        if (!b) return;
        e.stopPropagation();
        if (swallow && swallow.b === b && Date.now() - swallow.at < 800) {
          swallow = null;
          return;
        }
        h.act(b.dataset.act);
      },
      true
    );
  }
  function act(a) {
    if (a === 'next') {
      stop();
      go(1);
    }
    if (a === 'back') {
      stop();
      go(-1);
    }
    if (a === 'play') play();
  }

  function wire() {
    pages.addEventListener('click', (ev) => {
      const pop = ev.target.closest('[data-pop]');
      if (pop) {
        if (pop.dataset.pop === 'pgStep') stop();
        return Parts.pop($(pop.dataset.pop));
      }
      const pg = ev.target.closest('.pk-push');
      const pal = ev.target.closest('.ll-pal button');
      if (pal) {
        if (pg.id === 'pgEnter') E.paint = pal.dataset.k;
        else L.paint = pal.dataset.k;
        return drawPalette(pg, pal.dataset.k);
      }
      const sq = ev.target.closest('.ll-sq');
      if (sq && !sq.classList.contains('ll-fixed')) {
        if (pg.id === 'pgEnter') {
          E.faces[E.face][+sq.dataset.i] = E.paint;
          E.wrong = null;
          message(pg, '');
          return drawEnter();
        }
        L.s[+sq.dataset.k] = L.paint;
        L.wrong = null;
        message(pg, '');
        return drawLast();
      }
      const nf = ev.target.closest('.ll-netface');
      if (nf && !nf.disabled) {
        E.face = +nf.dataset.face;
        E.wrong = null;
        message(pg, '');
        return drawEnter();
      }
      const b = ev.target.closest('[data-act]');
      if (!b) return;
      const act = b.dataset.act;
      if (act === 'next-face') {
        if (E.face < 5) {
          E.face++;
          E.furthest = Math.max(E.furthest, E.face);
          E.wrong = null;
          message(pg, '');
          drawEnter();
          pg.scrollTop = 0;
        } else checkEntered();
      }
      if (act === 'check-last') checkLast();
    });
    $('pgStep').addEventListener('pk:pop', () => {
      stop();
      if (G.own) left = atEnd() || (!G.k && !G.j) ? null : { own: G.own, k: G.k, j: G.j };
    });
    $('pgStep').addEventListener('click', (ev) => {
      if (ev.target.closest('[data-do="restart"]')) restart();
    });
    pages.addEventListener('pk:change', (ev) => {
      if (!ev.target.closest('.ll-speeds')) return;
      SET.put('playSpeed', SPEEDS[ev.detail.index].id);
      drawSpeed();
      // folds away again once the knob has landed
      setTimeout(() => drawSpeed(false), MOTION.dur('gentle'));
    });
    pages.addEventListener('click', (e) => {
      const tg = e.target.closest('.ll-speed-toggle');
      if (!tg) return;
      const seg = tg.parentElement.querySelector('.ll-speeds'),
        open = seg.hidden;
      drawSpeed(open);
      if (open) seg.scrollIntoView({ block: 'nearest', behavior: MOTION.on() ? 'smooth' : 'auto' });
    });
    // the app went to the background: Play stops, as on a case (LL-020), so the cube is where you left it
    document.addEventListener('visibilitychange', () => document.hidden && stop());
    document.addEventListener('pk:push', dockAway);
    document.addEventListener('pk:pop', dockAway);
    document.addEventListener('pk:pop', () => drawSpeed(false)); // folded again next time (D37)
    tapZones($('pgStep'), ['next', 'back', 'play'], {
      act,
      go(d) {
        stop();
        go(d);
      },
    });
  }

  return { mount, openEnter, openLast, openLesson, showCase, push, settleInert, bar, zones, tapZones, markStage, LESSON_OF, FACES, LL_AT, SPEEDS, speedNow, speedBox, drawSpeed, svg, G, E, L, go, say, spoken };
})();
