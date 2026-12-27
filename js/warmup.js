/* Lastlayer · warmup.js (0.8.0, Q08)
   The daily warm-up (D30): three short sequences a day, about two minutes, done slowly and never timed. LL-015 is the
   kit's pushed page (10) in #pages, from prototype 1.3's screen K; its widget sits near the top of Home (LL-001, D31)
   and Practise (LL-010).
   - The app picks the set, never the person: from the stages and cases marked Seen, newer ones more often. Until
     Foundation is finished it's the moves of the stage you're on. See pick().
   - The same set all day (settings.warmup). A finished day is saved once in lastlayer › warmups, for the weekly count.
     No streak and no reminders (D30).
   - It has the guided step's tap zones (D32), and Show me on the 3D cube plays a case on the guided step (LL-009).
   - It marks nothing Seen: that stays with the lessons and Practise.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
const WARMUP = (() => {
  const SIZE = 3; // D30
  const TEXT = "Three short sequences from the cases you're learning, the stage you're on and the stages you have seen, done slowly. A little repetition every day makes the moves automatic.";

  /* The Foundation stages before the last layer, which Practise has no cases for. As in practise.js: id (permanent),
     name, alg (the moves shown), from (what the picture undoes, when it isn't alg) and text (how to use it). These show
     on a small 3D cube, because the top alone wouldn't tell you the case; show says which pieces have their colour:
     cross, corners, middle (each with the ones before it) or all */
  const F = ALGS.foundation;
  const three = (alg) => [alg, alg, alg].join(' ');
  const OWN = {
    'foundation.hands': HANDS.TRIGGERS.map(([alg, name], i) => ({
      id: ['hands-sexy', 'hands-sledgehammer', 'hands-sune'][i], name, alg, solved: true, show: 'all',
      text: 'Any cube will do, solved or mixed. Turn each move with its own finger.',
    })),
    'foundation.cross': [
      { id: 'cross-up', name: 'White edge facing up', alg: 'F2', show: 'cross', text: 'Turn the top until the edge is above its matching centre, then do this.' },
      { id: 'cross-front', name: 'White edge facing you', alg: "U' R' F R", show: 'cross', text: 'Start with the edge at the front of the top layer, above its matching centre.' },
      { id: 'cross-side', name: 'White edge in the middle layer', alg: "R U R' F2", show: 'cross', text: 'White faces you at the front right. This lifts the edge to the top, then brings it down.' },
    ],
    'foundation.corners': [
      { id: 'corner-right', name: 'White corner facing right', alg: F.corner, show: 'corners', text: 'Hold the corner above its place at the front right, with white facing right. This puts it in place.' },
      { id: 'corner-front', name: 'White corner facing you', alg: F.cornerBack, show: 'corners', text: 'Hold the corner above its place at the front right, with white facing you. This puts it in place.' },
      { id: 'corner-up', name: 'White corner facing up', alg: F.corner, from: three(F.corner), show: 'corners', text: "Hold the corner above its place at the front right, with white facing up. Do R U R' U' three times." },
    ],
    'foundation.middle': [
      { id: 'middle-right', name: 'Edge going right', alg: F.edgeRight, show: 'middle', text: 'Match the edge to the centre at the front. Its top colour belongs on the right.' },
      { id: 'middle-left', name: 'Edge going left', alg: F.edgeLeft, show: 'middle', text: 'Match the edge to the centre at the front. Its top colour belongs on the left.' },
    ],
  };
  const setCases = (id) => PRACTISE.setOf(id).cases;
  // the sequences each lesson stage teaches; a stage with no fixed ones (Better cross, F2L pairs) has none
  const STAGES = Object.assign({}, OWN, {
    'foundation.lastLayer': setCases('beginner'),
    'intermediate.oll': setCases('oll'),
    'intermediate.pll': setCases('pll'),
  });
  const ALL = {};
  Object.values(STAGES).forEach((list) => list.forEach((c) => (ALL[c.id] = c)));

  // ---------- which three ----------
  /* The Foundation stage you're on: the first one after the last you've seen, from where the first open answer starts.
     null once Foundation is finished, or for "Yes". Not Home's "Start here", which goes back for a skipped stage: a
     skipped first lesson would keep the warm-up on it for good */
  function stageOn() {
    if (SET.start() === 'solver') return null;
    const ids = LESSONS.levels.find((L) => L.id === 'foundation').stages.map((s) => s.id);
    const seen = seenIds();
    const from = SET.start() === 'last-layer' ? ids.indexOf('foundation.lastLayer') : 0;
    const last = Math.max(-1, ...ids.map((id, i) => (seen.has(id) ? i : -1)));
    const at = Math.max(from, last + 1);
    return ids[at] || null;
  }
  // how often a case comes up: 1 when seen today, a half after a week, a third after two, never nothing
  function weight(date) {
    const days = (Date.parse(dayOf()) - Date.parse(date)) / 864e5;
    return days >= 0 ? 1 / (1 + days / 7) : days < 0 ? 1 : 0.1; // a date that can't be read counts as old
  }
  // every case behind a Seen mark, with its weight; a case's own mark counts before its stage's
  function seenCases() {
    const w = new Map();
    D.seen.forEach((r) => (STAGES[r.id] || []).forEach((c) => w.set(c, weight(r.date))));
    D.seen.forEach((r) => ALL[r.id] && w.set(ALL[r.id], weight(r.date)));
    // Q11: a case marked on the Algorithms tab counts as seen: Know it now and then, Learning often
    CASES.marked('know').forEach((c) => w.set(c, Math.min(w.has(c) ? w.get(c) : 0.3, 0.3))); // also when it's Seen (Q12)
    CASES.marked('learning').forEach((c) => w.set(c, 2));
    return [...w];
  }
  const caseOf = (id) => (Object.hasOwn(ALL, id) ? ALL[id] : CASES.caseOf(id));
  /* three cases, filled in this order: one marked Learning on the Algorithms tab (Q11), the stage you're on, then cases you've seen, then the Foundation stages before
     it, nearest first (the last layer, once Foundation is finished). Never the same moves twice */
  function pick() {
    const on = stageOn();
    const even = (list) => list.map((c) => [c, 1]);
    const back = Object.keys(STAGES).filter((id) => id.startsWith('foundation.')).reverse();
    const before = on ? back.slice(back.indexOf(on) + 1) : back;
    const out = [];
    const learning = CASES.marked('learning');
    if (learning.length) out.push(learning[Math.floor(Math.random() * learning.length)]);
    [on ? even(STAGES[on]) : [], seenCases(), ...before.map((id) => even(STAGES[id]))].forEach((list) => {
      while (out.length < SIZE) {
        const left = list.filter(([c]) => !out.some((o) => (o.from || o.alg) === (c.from || c.alg)));
        if (!left.length) return;
        let r = Math.random() * left.reduce((sum, x) => sum + x[1], 0);
        out.push((left.find((x) => (r -= x[1]) < 0) || left[left.length - 1])[0]);
      }
    });
    return out;
  }
  // today's set: picked the first time it's opened that day, then kept
  function today() {
    const s = D.settings.warmup;
    if (s && s.date === dayOf() && Array.isArray(s.cases)) {
      const kept = s.cases.map(caseOf);
      if (kept.length === SIZE && kept.every(Boolean)) return kept;
    }
    const cases = pick();
    SET.put('warmup', { date: dayOf(), cases: cases.map((c) => c.id) });
    return cases;
  }

  // ---------- the weekly count ----------
  const done = (day = dayOf()) => D.warmups.some((r) => r.date === day);
  // the days a warm-up was done this week, Monday to Sunday, each counted once
  function week() {
    const d = new Date();
    const days = new Set();
    for (let i = 0, back = (d.getDay() + 6) % 7; i < 7; i++) days.add(dayOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() - back + i)));
    return new Set(D.warmups.map((r) => r.date).filter((x) => days.has(x))).size;
  }
  const weekText = (n) => (n ? n + (n === 1 ? ' day' : ' days') + ' this week' : 'Not done yet this week');

  // the widget on Home and Practise
  function widget() {
    const sub = done() ? 'Done today' : SIZE + ' cases · about 2 min',
      wk = weekText(week());
    return '<div class="pk-row pk-tap pk-hold ll-wide-widget" role="button" tabindex="0" data-act="warm" data-name="warm-up-widget" aria-label="' + esc("Today's warm-up, " + sub + ', ' + wk) + '">' +
      '<span class="ll-wicon">' + icon('flame', 30) + '</span><span class="ll-col"><span class="ll-wname">Today\'s warm-up</span><span class="ll-wsub">' + esc(sub) + '</span><span class="ll-wsub">' + esc(wk) + '</span></span></div>';
  }

  // ---------- LL-015 · Daily warm-up ----------
  const W = { cases: [], at: 0, view: null, day: null }; // day: the date the set showing belongs to (Q12)
  const part = (name) => $('pgWarm').querySelector('[data-name="' + name + '"]');
  const cubeOf = (c) => (c.solved ? CUBE.SOLVED : PRACTISE.cubeOf(c));

  // the cube string for the small 3D cube, with . for every square whose piece doesn't matter yet
  const PIECES = {
    all: () => true,
    middle: (p) => !p.includes('Y'),
    corners: (p) => p.includes('W'),
    cross: (p) => p.includes('W') && p.length === 2,
  };
  function masked(c) {
    const s = cubeOf(c);
    return [...s].map((k, i) => {
      const at = CUBE.POS[i].join();
      const piece = [...s].filter((_, j) => CUBE.POS[j].join() === at);
      return piece.length === 1 || PIECES[c.show](piece) ? k : '.';
    }).join('');
  }

  function drawCase() {
    const c = W.cases[W.at];
    part('case-pill').textContent = 'Case ' + (W.at + 1) + ' of ' + W.cases.length;
    [...part('case-bars').children].forEach((b, i) => b.style.setProperty('--pk-v', i < W.at ? 100 : 0));
    const flat = part('case-picture'),
      solid = part('cube-area');
    flat.hidden = !!c.show;
    solid.hidden = !c.show;
    if (c.show) CUBE3D.paint(W.view, masked(c));
    else PRACTISE.drawPicture(flat, c);
    part('case-name').textContent = c.name;
    part('moves-box').innerHTML = PRACTISE.moves(c.alg);
    part('case-text').textContent = c.text || '';
    part('case-text').hidden = !c.text;
    part('done-button').textContent = W.at < W.cases.length - 1 ? 'Next case' : 'Done'; // Practise's words until the last one
  }
  function deal() {
    W.day = dayOf();
    W.cases = today();
    W.at = 0;
    drawCase();
  }
  function open() {
    deal();
    SOLVE.push('pgWarm');
  }
  // back in the app on a new day with yesterday's set still open: that day's own three, from the first (Q12)
  function newDay() {
    if (!$('pgWarm').classList.contains('pk-on') || W.day === dayOf()) return;
    deal();
    $('pgWarm').scrollTop = 0;
    Parts.toast("Here are today's three.", { name: 'New day toast' });
  }
  // the next case (d = 1) or the one before (d = -1); next after the last one finishes
  function go(d) {
    const to = W.at + d;
    if (to < 0) return;
    if (to >= W.cases.length) return finish();
    W.at = to;
    drawCase();
    $('pgWarm').scrollTop = 0;
  }
  function finish() {
    // the day it was opened, so one finished just after midnight doesn't count for the new day
    if (!done(W.day)) {
      D.warmups.push({ date: W.day });
      if (!save()) Parts.toast("Lastlayer couldn't save this change on this device.", { name: 'Save failed toast' });
    }
    drawHome();
    PRACTISE.draw();
    Parts.pop($('pgWarm'));
  }
  function show() {
    const c = W.cases[W.at];
    SOLVE.showCase({ pill: 'Daily warm-up', name: c.name, state: cubeOf(c), moves: c.from || c.alg, text: c.text || '' });
  }

  function mount() {
    if ($('pgWarm')) return;
    // before the guided step, which opens over it
    $('pgStep').insertAdjacentHTML(
      'beforebegin',
      '<section class="pk-push ll-push" id="pgWarm">' + SOLVE.bar('pgWarm', 'case-pill') + SOLVE.zones() +
        '<div class="ll-pushbody ll-nosel" data-own-gesture>' +
        '<div class="ll-prog" data-name="case-bars">' + '<span class="pk-progress"><i></i></span>'.repeat(SIZE) + '</div>' +
        '<div class="ll-warmpic"><div class="ll-ll ll-casepic" data-name="case-picture" role="img"></div>' +
        '<div class="ll-stage" data-name="cube-area" aria-hidden="true"><div class="ll-lean"><div class="ll-scene"><div data-name="cube-3d"></div></div></div></div></div>' +
        '<p class="ll-t2 ll-centre" role="heading" aria-level="1" data-name="case-name" aria-live="polite"></p>' +
        '<div class="ll-answer-box" data-name="moves-box"></div>' +
        '<p class="ll-sub" data-name="case-text"></p>' +
        '<p class="ll-foot ll-centre" data-name="case-foot">Go through it twice, slowly. There\'s no timer.</p>' +
        '<button class="pk-btn pk-cta pk-glass pk-press ll-cta" data-do="show" data-name="show-button">Show me on the 3D cube</button>' +
        '<div class="ll-spacer"></div>' +
        '<button class="pk-btn pk-cta pk-solid pk-press-solid ll-cta ll-held" data-act="done" data-name="done-button">Done</button>' +
        '</div></section>'
    );
    const pg = $('pgWarm');
    SCR.mark(pg, 'warm-up');
    W.view = CUBE3D.make(part('cube-3d'));
    SOLVE.tapZones(pg, ['done'], { act: () => go(1), go });
    pg.addEventListener('click', (ev) => {
      if (ev.target.closest('[data-do="show"]')) show();
    });
  }

  return { mount, open, newDay, widget, pick, today, stageOn, week, weekText, done, masked, cubeOf, STAGES, OWN, ALL, TEXT, SIZE, W };
})();
