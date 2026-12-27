/* Lastlayer · library.js (0.10.0, Q11)
   The Algorithms tab (LL-019): every case in one place, in five sets, with a filter for your own marks; and LL-020 ·
   Case, the kit's pushed page (10) in #pages. From the prototype "Algorithms, notation and hands".
   - The cases, their pictures and everything said about them are cases.js's.
   - A mark, Learning or Know it, is set only here and only by the person (lastlayer › marks). Practise shows the ones
     you're learning as a set of their own, and the warm-up starts with one (warmup.js).
   - Opening a case marks nothing Seen: that stays with the lessons and Practise.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
const LIBRARY = (() => {
  // ---------- LL-019 · Algorithms ----------
  // which set, filter and order are showing; not saved. The first set follows the level on Home
  const A = { set: null, filter: 'all', sort: 'group' };
  const FIRST = { foundation: 'foundation', intermediate: 'twolook', advanced: 'oll' };
  const SORTS = { oll: ['By shape', 'To learn', 'By number'], pll: ['By type', 'To learn', 'By letter'] };
  const SORT_KEYS = ['group', 'order', 'number'];
  const seg = (name, aria, labels, at, cls) =>
    '<div class="pk-seg ' + (cls || '') + '" data-name="' + name + '" aria-label="' + aria + '"><span class="pk-seg-ind"></span>' +
    labels.map((l, i) => '<button class="' + (i === at ? 'on' : '') + '" aria-pressed="' + (i === at) + '"' + (l.aria ? ' aria-label="' + l.aria + '"' : '') + '>' + (l.text || l) + '</button>').join('') + '</div>';
  const door = (to, ic, name, sub) =>
    '<button class="pk-row pk-tap ll-widget ll-door" data-do="' + to + '" data-name="' + to + '-door">' + '<span class="ll-wicon">' + icon(ic, 28) + '</span><span class="ll-wname">' + name + '</span><span class="ll-wsub">' + sub + '</span></button>';

  const row = (l) => {
    const m = CASES.markOf(l.c.id),
      odds = CASES.odds(l);
    return '<button class="pk-row pk-tap ll-crow" data-do="case" data-set="' + l.set + '" data-id="' + l.c.id + '" data-name="case-row">' + CASES.picture(l.c) +
      '<span class="pk-row-text"><b>' + esc(l.title) + (l.nick ? ' <span class="ll-nick">' + esc(l.nick) + '</span>' : '') + '</b><small class="ll-alg">' + esc(l.c.alg) + '</small>' +
      (odds ? '<small>1 in ' + odds + ' solves</small>' : '') + '</span>' +
      (m === 'none' ? '' : '<span class="ll-mark ll-mark-' + m + '">' + CASES.MARKS[m] + '</span>') + chev() + '</button>';
  };

  function draw() {
    const el = $('pgAlgs');
    if (!el) return;
    if (!A.picked) A.set = FIRST[SET.level()] || 'foundation'; // follows Home's level until a set is picked here
    const set = CASES.setOf(A.set);
    const count = { all: set.lines.length, none: 0, learning: 0, know: 0 };
    set.lines.forEach((l) => count[CASES.markOf(l.c.id)]++);
    const groups = CASES.groups(set.id, set.sorts ? A.sort : 'group', A.filter === 'all' ? null : (l) => CASES.markOf(l.c.id) === A.filter);
    el.innerHTML =
      '<h1 class="pk-large-title ll-title" data-name="large-title">Algorithms</h1>' +
      '<div class="ll-grid">' + door('notation', 'letters', 'Notation', 'What each letter means') + door('hands', 'hand', 'Hands and moves', 'Grip and fingers') + '</div>' +
      seg('set-picker', 'Set', CASES.SETS.map((s) => ({ text: s.short, aria: s.name })), CASES.SETS.indexOf(set), 'll-five') +
      '<div class="pk-chips pk-static" data-name="filter-chips" role="group" aria-label="Show">' +
      [['all', 'All'], ...Object.entries(CASES.MARKS)].map(([k, name]) => '<button class="pk-chip' + (A.filter === k ? ' on' : '') + '" data-do="filter" data-filter="' + k + '" aria-pressed="' + (A.filter === k) + '">' + name + ' ' + count[k] + '</button>').join('') + '</div>' +
      (set.sorts ? seg('sort-picker', 'Order', SORTS[set.id], SORT_KEYS.indexOf(A.sort)) : '') +
      groups.map(([name, lines]) => '<div class="ll-head" role="heading" aria-level="2" data-name="group-heading">' + esc(name.replace(/^(Small )?([A-Z])s$/, '$1$2 shapes')) + ' · ' + lines.length + '</div><div class="pk-list" data-name="case-list">' + lines.map(row).join('') + '</div>').join('') +
      (groups.length ? '' : '<p class="ll-foot ll-centre" data-name="empty-note">No ' + esc(set.name) + ' cases are marked ' + esc(CASES.MARKS[A.filter]) + '. Open a case to mark it.</p>');
    Parts.refresh();
  }

  // the tab at one set with every case showing: Learn's Full OLL and Full PLL open it (D53)
  function showSet(id) {
    A.set = id;
    A.picked = true;
    A.filter = 'all';
    draw();
  }

  // ---------- LL-020 · Case ----------
  // l: the case's line in its set, at: how many of its moves are done, run: goes up to stop a Play that's still going
  const C = { l: null, alg: '', moves: [], grip: null, at: 0, playing: false, run: 0, view: null };
  const page = () => $('pgAlg');
  const part = (name) => page().querySelector('[data-name="' + name + '"]');
  const label = (m) => m.m + ['', '', '2', "'"][m.n];

  // the moves with a finger under each (D41), and a line where the grip changes. Once started, they light up as on the
  // guided step (D35)
  function movesHTML(alg, grip, at) {
    const mv = CUBE.parse(alg);
    return '<div class="ll-moves' + (mv.length > 8 ? ' ll-many' : '') + '">' +
      mv.map((m, i) =>
        (grip && grip.regrips.some((r) => r.at === i) ? '<i class="ll-regrip"></i>' : '') +
        '<span class="' + (!at ? '' : i < at ? 'll-done' : i === at ? 'll-now' : 'll-next') + '"' + (at && i === at ? ' aria-current="step"' : '') + '>' + esc(label(m)) + FINGERS.tag(label(m)) + '</span>'
      ).join('') + '</div>';
  }
  function gripText(g) {
    const n = g.regrips.length;
    const again = g.regrips.map((r) => r.words);
    return 'Start with ' + g.start[0].toLowerCase() + g.start.slice(1) + '.' + (n ? ' At ' + (n === 1 ? 'the line' : 'each line') + ', change your grip: ' + again.join(', then ') + '.' : '');
  }
  function drawMoves() {
    const box = part('moves');
    box.innerHTML = movesHTML(C.alg, C.grip, C.at);
    const p = part('play-tile');
    p.innerHTML = SOLVE.svg(C.playing ? 'pause' : 'play', 26) + '<span class="ll-wname">' + (C.playing ? 'Pause' : 'Play') + '</span>';
  }
  function stop() {
    C.run++;
    C.playing = false;
  }
  function reset() {
    stop();
    CUBE3D.settle(C.view);
    CUBE3D.paint(C.view, CASES.cube(C.l.c));
    C.at = 0;
    drawMoves();
  }
  const atEnd = () => C.at >= C.moves.length;
  function turn(k) {
    const mv = C.moves[C.at++];
    part('step-words').textContent = SOLVE.say(mv) + (atEnd() ? ' That was the last move.' : ''); // Step and Play alike
    drawMoves();
    return CUBE3D.turn(C.view, mv, k);
  }
  function step() {
    stop();
    if (atEnd()) {
      part('step-words').textContent = 'Back to the start.';
      return reset();
    }
    turn();
  }
  async function play() {
    if (C.playing) {
      stop();
      return drawMoves();
    }
    if (atEnd()) reset();
    const run = ++C.run;
    C.playing = true;
    while (run === C.run && !atEnd()) {
      const sp = SOLVE.speedNow(); // the speed picked on the guided step (D37)
      await turn(sp.turn);
      // as on the guided step: with motion off the pause takes the turn's time too
      const gap = (sp.gap + (MOTION.on() ? 0 : MOTION.dur('gentle') * sp.turn)) * (MOTION.speed() || 1);
      if (run === C.run && !atEnd()) await new Promise((r) => setTimeout(r, gap));
    }
    if (run !== C.run) return;
    C.playing = false;
    drawMoves();
  }

  function drawCase() {
    const l = C.l,
      c = l.c,
      odds = CASES.odds(l),
      alt = l.alt || c.alt;
    part('set-pill').textContent = CASES.setOf(l.set).name;
    part('case-head').innerHTML = CASES.picture(c) + '<div class="ll-col"><p class="ll-t2" role="heading" aria-level="1" data-name="case-name">' + esc(l.title) + '</p><p class="ll-sub">' + esc(l.nick || l.group) + '</p>' +
      (odds ? '<p class="ll-foot ll-flush" data-name="case-odds">Comes up in about 1 in ' + odds + ' solves</p>' : '') + '</div>';
    C.alg = c.from || c.alg; // a sequence done two or three times is shown and played every time, to the end (Q12)
    C.grip = CASES.grip(C.alg);
    C.moves = CUBE.parse(C.alg);
    part('step-words').textContent = '';
    part('grip').textContent = gripText(C.grip);
    part('details').innerHTML =
      '<div class="ll-head" role="heading" aria-level="2">' + (c.text ? 'How to use it' : 'How to spot it') + '</div><p class="ll-sub ll-inset" data-name="spot">' + esc(CASES.spot(c)) + '</p>' +
      '<div class="ll-head" role="heading" aria-level="2">Your mark</div>' + seg('mark-picker', 'Your mark', Object.values(CASES.MARKS), Object.keys(CASES.MARKS).indexOf(CASES.markOf(c.id))) +
      '<p class="ll-foot">Cases you\'re learning come up in Practise and the daily warm-up.</p>' +
      '<div class="ll-head" role="heading" aria-level="2">Set it up on your cube</div><p class="ll-sub ll-inset">Start from a solved cube with yellow on top and green facing you. These moves give you this case to practise on.</p>' +
      '<div class="ll-card" data-name="setup">' + movesHTML(CASES.setup(c)) + '</div>' +
      (alt ? '<div class="ll-head" role="heading" aria-level="2">Another way</div><div class="ll-card" data-name="alternative">' + movesHTML(alt) + '</div>' : '') +
      (CASES.family(l).length
        ? '<div class="ll-head" role="heading" aria-level="2">Related cases</div><div class="pk-list" data-name="related">' +
          CASES.family(l).map((f) => '<button class="pk-row pk-tap ll-crow" data-do="case" data-set="' + f.l.set + '" data-id="' + f.l.c.id + '">' + CASES.picture(f.l.c) + '<span class="pk-row-text"><small>' + esc(f.how) + '</small><b>' + esc(f.l.title) + '</b></span>' + chev() + '</button>').join('') + '</div>'
        : '');
    reset();
  }
  // show a case, from the tab or from a related case on the page itself
  function open(set, id) {
    const l = CASES.lineOf(set, id);
    if (!l) return;
    C.l = l;
    drawCase();
    if (page().classList.contains('pk-on')) page().scrollTop = 0;
    else SOLVE.push('pgAlg');
    Parts.refresh();
  }

  function mark(i) {
    if (!CASES.setMark(C.l.c.id, Object.keys(CASES.MARKS)[i])) Parts.toast("Lastlayer couldn't save this change on this device.", { name: 'Save failed toast' });
    part('mark-picker').querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    draw();
    PRACTISE.draw();
  }

  function tap(ev) {
    const b = ev.target.closest('[data-do]');
    if (!b) return;
    const act = {
      notation: HANDS.openNotation,
      hands: HANDS.open,
      filter() {
        A.filter = b.dataset.filter;
        draw();
        $('pgAlgs').querySelector('[data-filter="' + A.filter + '"]').focus({ preventScroll: true });
      },
      case: () => open(b.dataset.set, b.dataset.id),
      reset() {
        reset();
        part('step-words').textContent = 'Back to the start.';
      },
      step, play,
    }[b.dataset.do];
    if (act) act();
  }

  function mount() {
    if ($('pgAlg')) return;
    const tile = (act, ic, name) => '<button class="pk-row pk-tap" data-do="' + act + '" data-name="' + act + '-tile">' + icon(ic, 26) + '<span class="ll-wname">' + name + '</span></button>';
    $('pages').insertAdjacentHTML(
      'beforeend',
      '<section class="pk-push ll-push" id="pgAlg">' + SOLVE.bar('pgAlg', 'set-pill') +
        '<div class="ll-pushbody"><div class="ll-algside"><div class="ll-casehead" data-name="case-head"></div>' +
        '<div class="ll-stage" data-name="cube-area" aria-hidden="true"><div class="ll-lean"><div class="ll-scene"><div data-name="cube-3d"></div></div></div></div></div>' +
        '<div class="ll-algmain"><div data-name="moves"></div><p class="sr-only" data-name="step-words" aria-live="polite"></p><p class="ll-foot ll-centre" data-name="grip"></p>' +
        '<div class="ll-transport ll-three">' + tile('reset', 'reset', 'Reset') + tile('step', 'step', 'Step') + '<button class="pk-row pk-tap" data-do="play" data-name="play-tile"></button></div>' +
        SOLVE.speedBox('llCaseSpeeds') +
        '<div class="ll-algmain" data-name="details"></div></div></div></section>'
    );
    SCR.mark(page(), 'algorithm');
    C.view = CUBE3D.make(part('cube-3d'));
    SOLVE.drawSpeed();
    page().addEventListener('click', tap);
    page().addEventListener('pk:pop', () => {
      stop();
      drawMoves();
    });
    page().addEventListener('pk:change', (ev) => ev.target.closest('[data-name="mark-picker"]') && mark(ev.detail.index));
    $('pgAlgs').addEventListener('click', tap);
    $('pgAlgs').addEventListener('pk:change', (ev) => {
      if (ev.target.closest('[data-name="set-picker"]')) Object.assign(A, { set: CASES.SETS[ev.detail.index].id, picked: true, filter: 'all' });
      else if (ev.target.closest('[data-name="sort-picker"]')) A.sort = SORT_KEYS[ev.detail.index];
      else return;
      draw();
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden || !C.playing) return;
      stop();
      drawMoves();
    });
  }

  return { mount, draw, showSet, open, A, C };
})();
