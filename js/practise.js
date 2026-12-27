/* Lastlayer · practise.js (0.7.0, Q06)
   Practise: the last layer cases, one at a time, until you know them without help (D15). The Practise tab (LL-010) has
   one widget per set, and LL-011 · Practise a case is the kit's pushed page (10) in #pages, from prototype 1.3's
   Practise tab and screen F.
   - Every picture is worked out from the case's own moves: a solved cube with the moves undone, seen from above with
     the top row of each side round it. So a picture can't disagree with its moves, and it shows the case as you hold
     it for them. Squares that say nothing about the case are grey (KINDS).
   - A set comes in a mixed order, each case once before any repeats; cases not seen yet come first.
   - A case is Seen (lastlayer › seen, by its permanent id) once its moves are shown or you go on to the next. Nothing is
     graded or timed.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
const PRACTISE = (() => {
  /* what a picture shows, by kind. show(k, s): does square k (CUBE_CHECK.LL_SQUARES order: the top face 0 to 8, then
     the top row of the front, right, back and left) matter on the cube string s? hint: the line above the picture */
  const isEdge = (k) => (k < 9 ? k % 2 === 1 : k % 3 === 1);
  const FRONT_RIGHT = [8, 11, 12]; // the front-right corner's top, front and right squares
  const KINDS = {
    cross: { hint: 'Only the yellow edges matter here. The rest is grey.', show: (k, c) => k === 4 || (c === 'Y' && isEdge(k)) },
    face: { hint: 'Only the yellow squares are shown, on the top and round the sides.', show: (k, c) => c === 'Y' },
    edges: { hint: 'Only the top edges matter here. The corners are grey.', show: (k) => k === 4 || isEdge(k) },
    all: { hint: 'Your cube may show other colours. The pattern is what counts.', show: () => true },
    place: { hint: 'This is one example. Your corners may be twisted another way.', show: () => true },
    twist: { hint: 'Only the front-right corner matters here. The other corners are grey.', show: (k) => k === 4 || isEdge(k) || FRONT_RIGHT.includes(k) },
    corners: { hint: 'Only the corners matter here. Your cube may show other colours in the same pattern.', show: (k) => k < 9 || !isEdge(k) },
  };

  /* the sets. A case: id (permanent, as in algs.js), name, alg (the moves shown), kind, and for the beginner method
     from (the moves the picture undoes, when they aren't alg) and text (how to use it; the other sets need no words) */
  const F = ALGS.foundation;
  const SETS = [
    {
      id: 'beginner', name: 'Beginner last layer', pic: '.Y.YYY.Y.', count: '4 parts',
      text: 'Practises the four short sequences that finish the cube once two layers are solved.',
      cases: [
        { id: 'beginner-cross', name: 'Yellow cross', kind: 'cross', alg: F.yellowCross, text: 'Hold the line from left to right. If you have an L shape instead, hold it at the back left and do this twice. With neither, do it once and look again.' },
        { id: 'beginner-edges', name: 'Line up edges', kind: 'edges', alg: F.lineUpEdges + ' U', text: 'Hold the two edges that match their centres at the back and right. This swaps the other two.' },
        { id: 'beginner-place', name: 'Place corners', kind: 'place', alg: F.placeCorners, text: 'Hold the corner that is already in its place at the front right. The other three move round. Do it again if they are not in place yet.' },
        { id: 'beginner-twist', name: 'Twist corners', kind: 'twist', alg: F.twistCorner, from: F.twistCorner + ' ' + F.twistCorner, text: "Do R' D' R D twice when the yellow square is on the right, or D' R' D R twice when it is on the front. Then turn only the top to bring the next corner to the front right." },
      ],
    },
    {
      id: 'oll', name: '2-look OLL', pic: 'Y.YYYYY.Y', count: '9 cases',
      text: 'Practises the nine cases that turn the whole top face yellow in two steps.',
      cases: ALGS.oll.map((c) => ({ id: c.id, name: c.name, alg: c.alg, kind: c.look === 1 ? 'cross' : 'face' })),
    },
    {
      id: 'pll', name: '2-look PLL', pic: 'YYYYYYYYY', count: '6 cases',
      text: 'Practises the six cases that move the top layer pieces to their places in two steps.',
      cases: ALGS.pll.map((c) => ({ id: c.id, name: c.name, alg: c.alg, kind: c.look === 1 ? 'corners' : 'all' })),
    },
  ];
  // Q11: the cases marked Learning on the Algorithms tab are a set of their own, once there are any
  const learning = () => {
    const cases = CASES.marked('learning');
    return cases.length ? { id: 'learning', name: "Cases you're learning", pic: '....Y....', count: cases.length + (cases.length === 1 ? ' case' : ' cases'), text: 'Practises the cases you have marked Learning on the Algorithms tab.', cases } : null;
  };
  const setOf = (id) => (id === 'learning' ? learning() : SETS.find((s) => s.id === id) || null);

  // the cube the picture is of, and its 21 squares as colour letters, . for one that doesn't matter
  const cubeOf = (c) => CUBE.apply(CUBE.SOLVED, CUBE.invert(c.from || c.alg));
  function picture(c) {
    const s = cubeOf(c);
    return CUBE_CHECK.LL_SQUARES.map((i, k) => (KINDS[c.kind].show(k, s[i]) ? s[i] : '.')).join('');
  }
  const DC = { W: 'w', Y: 'y', G: 'g', B: 'b', R: 'r', O: 'o' };
  // the picture in words, for VoiceOver
  function describe(p) {
    const say = (t) => [...t].map((k) => CUBE.COLOURS[k] || 'grey').join(', ');
    return 'The top face, row by row from the back: ' + [0, 3, 6].map((i) => say(p.slice(i, i + 3))).join('; ') + '. Sides, left to right as you face each: ' +
      ['front', 'right', 'back', 'left'].map((f, i) => f + ' ' + say(p.slice(9 + i * 3, 12 + i * 3))).join('; ') + '.';
  }

  // ---------- LL-010 · Practise ----------
  function draw() {
    const el = $('pgPractise');
    if (!el) return;
    const seen = seenIds(),
      mine = learning();
    const tile = (s) => {
      const n = s.cases.filter((c) => seen.has(c.id)).length;
      const sub = n ? n + ' of ' + s.cases.length + ' seen' : s.count;
      return '<div class="pk-row pk-tap pk-hold ll-widget" role="button" tabindex="0" data-set="' + s.id + '" data-name="set-widget" aria-label="' + esc(s.name + ', ' + sub) + '">' +
        facePic(s.pic) + '<span class="ll-wname">' + esc(s.name) + '</span><span class="ll-wsub">' + esc(sub) + '</span></div>';
    };
    el.innerHTML =
      '<h1 class="pk-large-title ll-title" data-name="large-title">Practise</h1>' +
      SPEED.widget() + // Q07 (D29)
      WARMUP.widget() + // Q08
      '<div class="ll-head" role="heading" aria-level="2">Last layer</div>' +
      '<div class="ll-grid" data-name="practise-sets">' + SETS.map(tile).join('') + '</div>' +
      (mine ? '<div class="ll-head" role="heading" aria-level="2">From Algorithms</div><div class="ll-grid" data-name="learning-set">' + tile(mine) + '</div>' : '') +
      '<p class="ll-foot" data-name="hold-hint">Touch and hold a set to see what it covers.</p>';
  }

  // ---------- LL-011 · Practise a case ----------
  // P: the set being practised, its cases in this round's order, which one is showing, and whether its moves are
  const P = { set: null, order: [], at: 0, shown: false };
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  // a new round: the cases not seen yet first, each part mixed; never the case just done straight away again
  function deal(last) {
    const seen = seenIds();
    P.order = [false, true].flatMap((was) => shuffle(P.set.cases.filter((c) => seen.has(c.id) === was)));
    if (last && P.order[0] === last) P.order.push(P.order.shift());
    P.at = 0;
    P.shown = false;
  }
  const now = () => P.order[P.at];
  // the case from above, drawn into el (the warm-up shows it too, Q08)
  function drawPicture(el, c) {
    const p = picture(c);
    el.setAttribute('aria-label', describe(p));
    el.innerHTML = SOLVE.LL_AT.map((a, k) => '<i class="ll-sq" data-c="' + (DC[p[k]] || 'n') + '" style="grid-row:' + (a[0] + 1) + ';grid-column:' + (a[1] + 1) + '"></i>').join('');
  }
  // moves in a row, each with its finger under it (D41)
  function moves(alg) {
    const mv = CUBE.parse(alg);
    return '<div class="ll-moves' + (mv.length > 8 ? ' ll-many' : '') + '" data-name="moves">' +
      mv.map((m) => m.m + ['', '', '2', "'"][m.n]).map((l) => '<span>' + esc(l) + FINGERS.tag(l) + '</span>').join('') + '</div>';
  }
  const part = (name) => $('pgCase').querySelector('[data-name="' + name + '"]');

  function drawCase() {
    const c = now();
    part('set-pill').textContent = P.set.name + ' · ' + (P.at + 1) + ' of ' + P.order.length;
    // the question becomes the case's name, so the longest case still fits a small iPhone with its moves
    part('case-name').textContent = P.shown ? (P.set.id === 'learning' ? CASES.nameOf(c) : c.name) : 'Which case is this?';
    part('case-hint').textContent = c.show ? 'Only the pieces that matter here have their colour.' : KINDS[c.kind].hint;
    // a case below the top layer is drawn from the front instead of from above (Q11)
    part('case-picture').hidden = !!c.show;
    part('case-solid').hidden = !c.show;
    if (c.show) part('case-solid').innerHTML = CASES.picture(c, true);
    else drawPicture(part('case-picture'), c);
    const ans = part('answer');
    ans.innerHTML = !P.shown
      ? ''
      : moves(c.alg) + (c.text ? '<p class="ll-sub" data-name="case-text">' + esc(c.text) + '</p>' : '');
    part('show-button').hidden = P.shown;
  }
  function open(id) {
    P.set = setOf(id);
    if (!P.set) return;
    deal(null);
    drawCase();
    SOLVE.push('pgCase');
  }
  // the case showing is Seen: markStage keeps one record per id
  function markSeen() {
    SOLVE.markStage(now().id);
    draw();
  }
  function show() {
    if (P.shown) return;
    P.shown = true;
    drawCase();
    markSeen();
    part('answer').focus({ preventScroll: true }); // the button just pressed has gone, so VoiceOver goes on from here
  }
  function next() {
    const c = now();
    markSeen();
    if (P.at < P.order.length - 1) {
      P.at++;
      P.shown = false;
    } else {
      deal(c);
      Parts.toast('All ' + P.order.length + ' done. Starting again.', { name: 'Round done toast' });
    }
    drawCase();
    $('pgCase').scrollTop = 0;
  }

  function mount() {
    if ($('pgCase')) return;
    $('pages').insertAdjacentHTML(
      'beforeend',
      '<section class="pk-push ll-push" id="pgCase">' + SOLVE.bar('pgCase', 'set-pill') +
        '<div class="ll-pushbody">' +
        '<p class="ll-t2" role="heading" aria-level="1" data-name="case-name" aria-live="polite"></p>' +
        '<p class="ll-sub" data-name="case-hint"></p>' +
        '<div class="ll-ll ll-casepic" data-name="case-picture" role="img"></div>' +
        '<div class="ll-casepic ll-solid" data-name="case-solid" role="img" aria-label="The cube from the front, above and to the right" hidden></div>' +
        '<div class="ll-answer-box" data-name="answer" tabindex="-1" aria-live="polite"></div>' +
        '<button class="pk-btn pk-cta pk-glass pk-press ll-cta" data-do="show" data-name="show-button">Show the moves</button>' +
        '<p class="ll-foot ll-centre" data-name="case-foot">Do it on your cube, then go to the next case.</p>' +
        '<div class="ll-spacer"></div>' +
        '<button class="pk-btn pk-cta pk-solid pk-press-solid ll-cta ll-held" data-do="next" data-name="next-case-button">Next case</button>' +
        '</div></section>'
    );
    SCR.mark($('pgCase'), 'case');
    $('pgCase').addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-do]');
      if (!b) return;
      if (b.dataset.do === 'show') show();
      if (b.dataset.do === 'next') next();
    });
  }

  return { mount, draw, open, setOf, picture, drawPicture, moves, cubeOf, SETS, KINDS, P };
})();
