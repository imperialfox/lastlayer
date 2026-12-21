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
  const palette = () =>
    '<div class="ll-pal" data-name="colour-palette" role="radiogroup" aria-label="Colour">' +
    LETTERS.map((k) => '<button data-k="' + k + '" data-c="' + dc(k) + '" role="radio" aria-label="' + cap(CUBE.COLOURS[k]) + '"></button>').join('') +
    '</div>';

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
      '<p class="ll-t2" data-name="face-instruction"></p><p class="ll-sub" data-name="face-hint"></p>' +
      '<div class="ll-banner ll-wrong-banner" data-name="check-message" hidden><span class="ll-dot"></span><span></span></div>' +
      '<div class="ll-face-big" data-name="face-squares"></div>' +
      '<div class="ll-net" data-name="faces-entered"></div>' +
      palette() +
      '<p class="ll-foot ll-centre">Pick a colour, then tap the squares.</p>' +
      '<div class="ll-spacer"></div>' +
      '<button class="pk-btn pk-cta pk-solid pk-press-solid ll-cta" data-act="next-face" data-name="next-button">Next face</button>' +
      '</div></section>' +
      // LL-008 · Just the last layer (prototype C)
      '<section class="pk-push ll-push" id="pgLast">' + bar('pgLast', 'square-count-pill') +
      '<div class="ll-pushbody">' +
      '<p class="ll-t2">Look down at the top layer</p>' +
      '<p class="ll-sub">Hold yellow on top with green facing you. Enter the top face and the top row of each side; the first two layers stay as they are.</p>' +
      '<div class="ll-banner ll-wrong-banner" data-name="check-message" hidden><span class="ll-dot"></span><span></span></div>' +
      '<div class="ll-ll" data-name="last-layer-squares"></div>' +
      palette() +
      '<div class="ll-spacer"></div>' +
      '<button class="pk-btn pk-cta pk-solid pk-press-solid ll-cta" data-act="check-last" data-name="check-button">Check my cube</button>' +
      '</div></section>' +
      // LL-009 · Guided step (prototype D)
      '<section class="pk-push ll-push" id="pgStep">' + bar('pgStep', 'stage-pill') +
      '<div class="ll-zones" data-name="tap-zones" aria-hidden="true">' +
      '<div class="ll-zone ll-zl"><div class="ll-zfl"></div><span class="ll-zch">' + svg('chevL', 28) + '</span></div>' +
      '<div class="ll-zone ll-zr"><div class="ll-zfl"></div><span class="ll-zch">' + svg('chevR', 28) + '</span></div></div>' +
      '<div class="ll-pushbody">' +
      '<div class="ll-prog" data-name="move-bars"></div>' +
      '<div class="ll-banner" data-name="skipped-banner" hidden><span class="ll-dot ll-good"></span><span></span></div>' +
      '<p class="ll-stagename" data-name="stage-title"></p>' +
      '<div class="ll-stage" data-name="cube-area"><div class="ll-lean"><div class="ll-scene"><div data-name="cube-3d"></div></div></div></div>' +
      '<div class="ll-moves" data-name="moves"></div>' +
      '<p class="ll-movetext" data-name="move-words" aria-live="polite"></p>' +
      '<p class="ll-explain ll-steptext" data-name="explanation"></p>' +
      '<div class="ll-transport">' +
      '<button class="pk-row pk-tap" data-act="back" data-name="back-tile" aria-label="Previous move">' + svg('back', 30) + '<span class="ll-wname">Back</span></button>' +
      '<button class="pk-row pk-tap" data-act="play" data-name="play-tile"></button>' +
      '</div>' +
      '<div class="ll-spacer"></div>' +
      '<button class="pk-btn pk-cta pk-solid pk-press-solid ll-cta" data-act="next" data-name="next-move-button">Next move</button>' +
      '</div></section>';
    document.body.appendChild(pages);
    SCR.mark($('pgEnter'), 'enter');
    SCR.mark($('pgLast'), 'last-layer');
    SCR.mark($('pgStep'), 'step');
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
  // the tab bar steps aside while a pushed page is open (prototype 1.3, the kit's fade)
  const dockAway = () => setTimeout(() => $('dock') && $('dock').classList.toggle('ll-away', !!top()), 0);

  // ---------- LL-007 · Enter your cube ----------
  // the faces in the order they're asked for, how to hold the cube for each, and the CUBE face each one is
  const FACES = [
    { c: 'Y', f: 'U', title: 'Hold yellow on top, green facing you', hint: 'Look down at the top face. Green is nearest you.' },
    { c: 'G', f: 'F', title: 'Now look at the green face', hint: 'Keep yellow on top.' },
    { c: 'O', f: 'R', title: 'Turn the cube to the orange face', hint: 'Turn it to the left, keeping yellow on top.' },
    { c: 'B', f: 'B', title: 'Turn the cube to the blue face', hint: 'Turn it to the left again, keeping yellow on top.' },
    { c: 'R', f: 'L', title: 'Turn the cube to the red face', hint: 'Turn it to the left again, keeping yellow on top.' },
    { c: 'W', f: 'D', title: 'Tip the cube to see the white face', hint: 'Turn back to green, then tip the bottom towards you. Green is at the top.' },
  ];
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
    pg.querySelector('[data-name="face-squares"]').innerHTML = E.faces[E.face]
      .map((k, i) => {
        const fixed = i === 4,
          wrong = E.wrong === i;
        return '<button class="ll-sq' + (fixed ? ' ll-fixed' : '') + (wrong ? ' ll-wrong' : '') + '" data-i="' + i + '" data-c="' + dc(k) + '" aria-label="' + (fixed ? 'Centre, ' + CUBE.COLOURS[k] : 'Square ' + (i + 1) + ', ' + (CUBE.COLOURS[k] || 'empty')) + '"' + (fixed ? ' aria-disabled="true"' : '') + '></button>';
      })
      .join('');
    pg.querySelector('[data-name="faces-entered"]').innerHTML = FACES.map((f, fi) => {
      const open = fi <= E.furthest;
      return '<button class="ll-netface' + (fi === E.face ? ' ll-now' : '') + '" data-face="' + fi + '" style="grid-row:' + NET[f.f][0] + ';grid-column:' + NET[f.f][1] + '"' + (open ? '' : ' disabled') + ' aria-label="' + cap(CUBE.COLOURS[f.c]) + ' face">' +
        E.faces[fi].map((k) => '<i data-c="' + (open ? dc(k) : 'x') + '"></i>').join('') + '</button>';
    }).join('');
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
      message($('pgEnter'), c.text);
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
  const L = { s: [...'....Y................'], paint: 'Y', wrong: null };
  function drawLast() {
    const pg = $('pgLast');
    pg.querySelector('[data-name="square-count-pill"]').textContent = '21 squares';
    pg.querySelector('[data-name="last-layer-squares"]').innerHTML = LL_AT.map((a, k) => {
      const fixed = k === 4,
        side = a[2] !== 'top';
      return '<button class="ll-sq' + (side ? ' ll-edge ll-e-' + a[2] : '') + (fixed ? ' ll-fixed' : '') + (L.wrong === k ? ' ll-wrong' : '') + '" data-k="' + k + '" data-c="' + dc(L.s[k]) + '" style="grid-row:' + (a[0] + 1) + ';grid-column:' + (a[1] + 1) + '" aria-label="' +
        (fixed ? 'Top centre, yellow' : (side ? cap(a[2]) + ' side' : 'Top') + ' square, ' + (CUBE.COLOURS[L.s[k]] || 'empty')) + '"' + (fixed ? ' aria-disabled="true"' : '') + '></button>';
    }).join('');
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
  const G = { view: null, level: 'foundation', lesson: null, steps: [], k: 0, j: 0, playing: false, seen: {} };

  function begin(state, level, stages, banner, lesson) {
    G.level = level;
    G.lesson = lesson || null;
    G.playing = false;
    G.steps = [];
    stages.forEach((st, si) =>
      st.steps.forEach((step, i) => {
        const moves = CUBE.parse(step.moves);
        if (moves.length) G.steps.push({ stage: st, si, i, n: st.steps.length, step, moves });
      })
    );
    G.k = 0;
    G.j = 0;
    G.done = {};
    CUBE3D.paint(G.view, state);
    const b = $('pgStep').querySelector('[data-name="skipped-banner"]');
    b.hidden = !banner;
    b.lastChild.textContent = banner || '';
    drawStep();
    push('pgStep');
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
    const done = L0.stages.slice(0, L0.stages.findIndex((x) => x.id === first)).map((x) => x.name);
    const banner = done.length ? 'Already solved: ' + listOf(done) + '. Starting at ' + lessonName(first) + '.' : '';
    begin(s, level, r.stages, banner, null);
  }
  const listOf = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  // a lesson: the guided step on a sample cube for one stage, with the stages before it solved (flow step 2)
  function openLesson(id) {
    const f = stageOf(id);
    if (!f || f.L.soon) return false;
    const level = f.L.id;
    for (let tries = 0; tries < 40; tries++) {
      const mixed = CUBE.apply(CUBE.SOLVED, SCRAMBLE.get().moves);
      const r = SOLVER.solve(mixed, level);
      if (!r.ok) continue;
      const at = r.stages.findIndex((st) => LESSON_OF[level][st.id] === id);
      if (at < 0) continue;
      const before = r.stages.slice(0, at).map((st) => st.moves).join(' ');
      const stages = r.stages.slice(at).filter((st) => LESSON_OF[level][st.id] === id);
      const banner = at > 0 || f.L.stages[0].id !== id ? 'This is a sample cube with the stages before this one solved.' : 'This is a sample cube, mixed at random.';
      begin(CUBE.apply(mixed, before), level, stages, banner, id);
      return true;
    }
    Parts.toast('Lastlayer could not make a sample cube for this stage. Please try again.', { name: 'Lesson failed toast' });
    return false;
  }

  const cur = () => G.steps[G.k];
  const atEnd = () => G.k === G.steps.length - 1 && G.j === cur().moves.length;
  function drawStep() {
    const pg = $('pgStep'),
      c = cur();
    if (!c) return;
    const id = LESSON_OF[G.level][c.stage.id],
      parts = partsOf(G.level, id);
    pg.querySelector('[data-name="stage-pill"]').textContent = lessonName(id) + (parts.length > 1 ? ' · ' + (parts.indexOf(c.stage.id) + 1) + ' of ' + parts.length : '');
    pg.querySelector('[data-name="stage-title"]').textContent = c.stage.name + (c.n > 1 ? ' · step ' + (c.i + 1) + ' of ' + c.n : '');
    const prog = pg.querySelector('[data-name="move-bars"]');
    if (prog.children.length !== c.moves.length || prog.dataset.k !== String(G.k)) {
      prog.dataset.k = String(G.k);
      prog.innerHTML = c.moves.map(() => '<span class="pk-progress"><i></i></span>').join('');
    }
    [...prog.children].forEach((b, i) => b.style.setProperty('--pk-v', i < G.j ? 100 : 0));
    const mv = pg.querySelector('[data-name="moves"]');
    mv.classList.toggle('ll-many', c.moves.length > 8);
    mv.innerHTML = c.moves.map((m, i) => '<span class="' + (i < G.j ? 'll-done' : i === G.j ? 'll-now' : '') + '">' + esc(label(m)) + '</span>').join('');
    const last = G.j === c.moves.length;
    pg.querySelector('[data-name="move-words"]').textContent = !last
      ? say(c.moves[G.j])
      : atEnd()
        ? G.lesson
          ? 'This stage is complete. Now try it on your own cube.'
          : 'Your cube is solved.'
        : 'This step is complete.';
    pg.querySelector('[data-name="explanation"]').textContent = c.step.text;
    const next = pg.querySelector('[data-act="next"]');
    next.textContent = !last ? 'Next move' : atEnd() ? 'Done' : G.steps[G.k + 1].si !== c.si ? 'Next stage' : 'Next step';
    const play = pg.querySelector('[data-act="play"]');
    play.innerHTML = svg(G.playing ? 'pause' : 'play', 30) + '<span class="ll-wname">' + (G.playing ? 'Pause' : 'Play') + '</span>';
    play.setAttribute('aria-label', G.playing ? 'Pause' : 'Play the moves');
  }

  // a stage of the lessons is Seen once its last part in this run has been played to the end
  function markSeen() {
    const c = cur();
    if (G.j !== c.moves.length || c.i !== c.n - 1) return;
    const id = LESSON_OF[G.level][c.stage.id];
    const later = G.steps.slice(G.k + 1).some((x) => LESSON_OF[G.level][x.stage.id] === id);
    if (later || G.done[id]) return;
    G.done[id] = true;
    if (!D.seen.some((r) => r.id === id)) {
      const d = new Date();
      D.seen.push({ id, date: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') });
      if (!save()) Parts.toast("Lastlayer couldn't save this change on this device.", { name: 'Save failed toast' });
      drawHome();
      drawLearn();
    }
  }

  // one move forwards (d = 1) or back (d = -1); at the end of a step, forwards goes on to the next step
  async function go(d) {
    const c = cur();
    if (!c) return;
    if (d > 0) {
      if (G.j < c.moves.length) {
        const m = c.moves[G.j++];
        drawStep();
        const p = CUBE3D.turn(G.view, m);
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
  // Play: the rest of this step's moves one after another, waiting a spring's length between them (D16)
  async function play() {
    if (G.playing) return stop();
    const c = cur();
    if (G.j >= c.moves.length) return;
    G.playing = true;
    drawStep();
    while (G.playing && G.j < cur().moves.length) {
      await go(1);
      const gap = MOTION.on() ? MOTION.dur('gentle') * 0.4 : MOTION.dur('gentle');
      if (gap > 0 && G.playing && G.j < cur().moves.length) await new Promise((r) => setTimeout(r, gap));
    }
    G.playing = false;
    drawStep();
  }

  /* tap zones (D18, D19, D21), from prototype 1.3: the whole guided step, like stories. Left half back, right half
     next. Buttons and other controls keep their own taps; a finger that moves more than the kit's 10 pt is a swipe
     (so the kit's swipe back still works). The half lights up, its chevron shows and the cube leans 4 pt that way on the
     kit's press and release springs (all in app.css, kit values only). */
  const LEAN = 4;
  function tapZones(pg) {
    let t = null;
    const zl = pg.querySelector('.ll-zl'),
      zr = pg.querySelector('.ll-zr'),
      lean = pg.querySelector('.ll-lean');
    const own = (el) => el.closest('button, a, input, .pk-btn, .pk-seg, .pk-switch, [data-own-gesture]');
    const clear = () => {
      if (!t) return;
      t.z.classList.remove('ll-down');
      lean.classList.remove('ll-press');
      lean.style.translate = '0 0';
      t = null;
    };
    pg.addEventListener('pointerdown', (e) => {
      if (e.button > 0 || own(e.target)) return;
      const r = pg.getBoundingClientRect(),
        d = e.clientX - r.left < r.width / 2 ? -1 : 1;
      t = { d, x: e.clientX, y: e.clientY, z: d < 0 ? zl : zr };
      t.z.classList.add('ll-down');
      lean.classList.add('ll-press');
      lean.style.translate = d * LEAN + 'px 0';
    });
    pg.addEventListener('pointermove', (e) => {
      if (t && Math.hypot(e.clientX - t.x, e.clientY - t.y) > ((Parts.N && Parts.N.holdMove) || 10)) clear();
    });
    pg.addEventListener('pointerup', () => {
      if (!t) return;
      const d = t.d;
      clear();
      stop();
      go(d);
    });
    pg.addEventListener('pointercancel', clear);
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
      if (act === 'next') {
        stop();
        go(1);
      }
      if (act === 'back') {
        stop();
        go(-1);
      }
      if (act === 'play') play();
    });
    $('pgStep').addEventListener('pk:pop', () => stop());
    document.addEventListener('pk:push', dockAway);
    document.addEventListener('pk:pop', dockAway);
    tapZones($('pgStep'));
  }

  return { mount, openEnter, openLast, openLesson, LESSON_OF, FACES, LL_AT, G, E, L, go, say };
})();
