/* Lastlayer · speed.js (0.9.0, Q07)
   The speed test (D26 to D29, D31): an average of five solves from fair scrambles, compared with your starting time.
   From prototype 1.3's screens H to J. LL-012 · Speed test and LL-014 · Results are one of the kit's pushed pages (10)
   in #pages, which changes from one to the other; LL-013 · Timer is a layer over it that fades in (--dur-fade). Its
   widget is at the top of Practise (LL-010), and on Home (LL-001) once there's a starting time.
   - Scrambles come from the worker (SCRAMBLE.start), started when the page opens and not before.
   - The timer starts when the finger lifts and stops when it lands, as cube timers do. A second tap straight after
     another never counts (GUARD), and a tap never falls through to the button behind.
   - The best and worst times are left out of the average. The first finished test is the starting time.
   - An unfinished test is settings.speedTest, kept for the rest of that day; a finished one goes in lastlayer › tests.
   - Plain numbers: no grades, no celebration, no reminders (D28).
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
const SPEED = (() => {
  const SIZE = 5; // D26
  const LOOK = 15; // seconds
  const GUARD = { open: 400, solve: 1000 }; // ms before a tap counts: after the timer opens, and after the last tap (on the page behind the timer too)
  const TEXT = 'Times five solves and averages the middle three. Later tests are compared with your first one.';

  /* the stages a split test times, and the usual share of a solve each takes (Blueprint decision 3). The beginner method
     has no moment when only the top face is done, so its last layer is one stage. tap: the timer's words while it runs */
  const LAST = { tap: 'Tap anywhere to stop' };
  const PARTS = {
    foundation: [
      { name: 'Cross', share: 0.15, tap: 'Tap when the cross is done', lesson: ['foundation.cross'] },
      { name: 'Two layers', share: 0.5, tap: 'Tap when two layers are done', lesson: ['foundation.corners', 'foundation.middle'] },
      { name: 'Last layer', share: 0.35, tap: LAST.tap, lesson: ['foundation.lastLayer'] },
    ],
    intermediate: [
      { name: 'Cross', share: 0.15, tap: 'Tap when the cross is done', lesson: ['intermediate.cross'] },
      { name: 'F2L pairs', share: 0.5, tap: 'Tap when two layers are done', lesson: ['intermediate.f2l'] },
      { name: '2-look OLL', share: 0.15, tap: 'Tap when the top is all yellow', lesson: ['intermediate.oll'] },
      { name: '2-look PLL', share: 0.2, tap: LAST.tap, lesson: ['intermediate.pll'] },
    ],
  };

  // ---------- numbers and dates ----------
  // 48.3, then 1:48 from a minute up; never rounded up, as cube timers do. run: tenths all the way, for the timer
  function fmt(ms, run) {
    const t = Math.floor(ms / 100),
      m = Math.floor(t / 600),
      s = (t % 600) / 10;
    if (!m) return s.toFixed(1);
    return m + ':' + (run ? s.toFixed(1).padStart(4, '0') : String(Math.floor(s)).padStart(2, '0'));
  }
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dayText(date) {
    if (date === dayOf()) return 'Today';
    const [y, m, d] = String(date).split('-').map(Number);
    if (!MONTHS[m - 1] || !d) return String(date);
    return d + ' ' + MONTHS[m - 1] + (y === new Date().getFullYear() ? '' : ' ' + y);
  }
  const good = (x) => !!x && Number.isFinite(x.ms) && x.ms > 0;
  // the average with the best and worst left out, and which two those are; null when it isn't five good solves
  function result(solves) {
    if (!Array.isArray(solves) || solves.length !== SIZE || !solves.every(good)) return null;
    const ms = solves.map((x) => x.ms);
    const best = ms.indexOf(Math.min(...ms)),
      worst = ms.lastIndexOf(Math.max(...ms));
    return { ms: Math.round(ms.reduce((sum, x, i) => sum + (i === best || i === worst ? 0 : x), 0) / (SIZE - 2)), best, worst };
  }
  // the finished tests, oldest first, each with its average
  const tests = () => D.tests.map((r) => ({ r, avg: result(r.solves) })).filter((x) => x.avg);
  const ends = () => {
    const all = tests();
    return all.length ? { start: all[0], now: all[all.length - 1], n: all.length } : null;
  };

  // ---------- levels ----------
  // the levels finished: Foundation once its last stage is Seen, however it was reached; Intermediate once all are
  function finished() {
    const seen = seenIds();
    const all = LESSONS.levels.find((L) => L.id === 'intermediate').stages.every((s) => seen.has(s.id));
    return [seen.has('foundation.lastLayer') && 'foundation', all && 'intermediate'].filter(Boolean);
  }
  // the level a test is about: Home's, but never Foundation once it's finished, and Advanced isn't taught yet
  const level = () => (SET.level() === 'foundation' && SET.start() !== 'solver' && !finished().includes('foundation') ? 'foundation' : 'intermediate');
  // D28: the level finished since the last test, if any, by name
  function due() {
    const e = ends();
    const before = e && Array.isArray(e.now.r.finished) ? e.now.r.finished : [];
    const id = finished().filter((x) => !before.includes(x)).pop();
    return id ? LESSONS.levels.find((L) => L.id === id).name : null;
  }

  /* what to do next (Blueprint decision 3). With splits, the stage furthest above its usual share of a solve: the raw
     slowest would nearly always be the first two layers. Without, the first stage of the level not seen yet, and once
     they all are, the last layer cases on Practise. { lesson | set, name, pic | icon, why, text } */
  function suggest(test) {
    const parts = PARTS[test.level] || PARTS.intermediate;
    const split = test.solves.filter((x) => Array.isArray(x.splits) && x.splits.length === parts.length - 1);
    if (split.length) {
      const total = split.reduce((sum, x) => sum + x.ms, 0);
      const share = parts.map((_, i) => split.reduce((sum, x) => sum + [...x.splits, x.ms][i] - (i ? x.splits[i - 1] : 0), 0) / total);
      const at = share.map((x, i) => x - parts[i].share).reduce((top, x, i, all) => (x > all[top] ? i : top), 0);
      const seen = seenIds();
      const id = parts[at].lesson.find((x) => !seen.has(x)) || parts[at].lesson[parts[at].lesson.length - 1];
      const pct = (x) => Math.round(x * 100) + '%';
      return Object.assign(lessonOf(id), {
        why: parts[at].name + ' took ' + pct(share[at]) + ' of your time. About ' + pct(parts[at].share) + ' is usual.',
        text: 'Compares how your time was shared between the stages with a usual solve, and picks the stage furthest above its share.',
      });
    }
    const lv = level();
    const id = startHere(lv);
    if (id) return Object.assign(lessonOf(id), { why: 'The next stage of ' + LESSONS.levels.find((L) => L.id === lv).name, text: 'Picks the first stage of your level that you have not seen yet. Turn on Stage splits to have it chosen from your times.' });
    const seen = seenIds();
    const s = ['oll', 'pll'].map(PRACTISE.setOf).find((x) => x.cases.some((c) => !seen.has(c.id))) || PRACTISE.setOf('pll');
    return { set: s.id, name: 'Practise ' + s.name, pic: s.pic, why: "You've seen every stage. " + s.count + ' to know by heart.', text: s.text };
  }
  function lessonOf(id) {
    const { s } = stageOf(id);
    return { lesson: id, name: s.name, pic: s.pic, icon: s.icon };
  }

  // ---------- the widget ----------
  // Practise always has it; Home only once there's a starting time (D29)
  function widget() {
    const e = ends(),
      d = draft(),
      after = due();
    const left = d && d.solves.length ? d.solves.length + ' of ' + SIZE + ' solves done today' : '';
    // Foundation counts from its last stage alone (finished), so it isn't called finished while Home still says Start here on it
    const ended = after === 'Foundation' && startHere('foundation') ? "You've reached the end of " : "You've finished ";
    const nudge = after && !left ? ended + after + '. ' + (e ? 'Test again to compare.' : 'Time to test yourself.') : '';
    const lines = e
      ? [(e.n > 1 ? 'Now ' : 'Start ') + fmt(e.now.avg.ms), e.n > 1 ? 'Start ' + fmt(e.start.avg.ms) + ' · ' + dayText(e.start.r.date) : dayText(e.start.r.date), left || nudge]
      : ['Speed test', left || nudge || 'Five solves set your starting time'];
    const [first, ...rest] = lines.filter(Boolean);
    return '<div class="pk-row pk-tap pk-hold ll-wide-widget" role="button" tabindex="0" data-act="test" data-name="time-widget" aria-label="' + esc((e ? 'Your time. ' : '') + [first, ...rest].join(', ') + (e ? '. Speed test' : '')) + '">' +
      '<span class="ll-wicon">' + icon('clock', 30) + '</span><span class="ll-col"><span class="' + (e ? 'll-num' : 'll-wname') + '">' + esc(first) + '</span>' +
      rest.map((x) => '<span class="ll-wsub">' + esc(x) + '</span>').join('') + '</span>' + (e ? '<span class="ll-end">Speed test</span>' : '') + '</div>';
  }
  const homeWidget = () => (ends() ? '<div class="ll-head" role="heading" aria-level="2">Your time</div>' + widget() : '');

  // ---------- the test being taken ----------
  // T: level, the scramble on screen ('' while one is made), the solves so far, and the saved test once all five are in
  const T = { level: 'intermediate', scramble: '', solves: [], done: null };
  let asked = 0; // each scramble asked for has a number, so a late one can't replace a newer one

  function draft() {
    const d = D.settings.speedTest;
    return d && typeof d === 'object' && d.date === dayOf() && PARTS[d.level] && typeof d.scramble === 'string' && Array.isArray(d.solves) && d.solves.length < SIZE && d.solves.every(good) ? d : null;
  }
  function store() {
    if (!T.solves.length || T.done) delete D.settings.speedTest;
    else D.settings.speedTest = { date: dayOf(), level: T.level, scramble: T.scramble, solves: T.solves };
    if (!save()) Parts.toast("Lastlayer couldn't save this change on this device.", { name: 'Save failed toast' });
    drawHome();
    PRACTISE.draw();
  }
  async function scramble() {
    const n = ++asked;
    T.scramble = '';
    drawSetup();
    SCRAMBLE.start();
    const s = await SCRAMBLE.next(10000);
    if (n !== asked) return;
    T.scramble = s.moves;
    if (T.solves.length) store();
    drawSetup();
  }

  function open() {
    const d = draft();
    T.done = null;
    T.solves = d ? d.solves.slice() : [];
    T.level = d ? d.level : level();
    if (d && d.scramble) {
      asked++;
      T.scramble = d.scramble; // the cube may already be mixed with it
      SCRAMBLE.start();
      drawSetup();
    } else scramble();
    SOLVE.push('pgTest');
  }
  function record(ms, splits) {
    const one = { ms: Math.round(ms), scramble: T.scramble };
    if (splits.length) one.splits = splits.map(Math.round);
    T.solves.push(one);
    if (T.solves.length === SIZE) {
      T.done = { id: 't' + Date.now(), date: dayOf(), level: T.level, finished: finished(), solves: T.solves.slice() };
      D.tests.push(T.done);
      store();
      drawResults();
    } else {
      scramble();
      store();
    }
    $('pgTest').scrollTop = 0;
  }
  // a tap by mistake, or a solve that went wrong: the last time goes, and that solve is done again
  function redo() {
    if (!T.solves.length) return;
    if (T.done) D.tests = D.tests.filter((r) => r !== T.done && r.id !== T.done.id);
    T.done = null;
    T.solves.pop();
    scramble();
    store();
    $('pgTest').scrollTop = 0;
    part('scramble').focus({ preventScroll: true });
  }

  // ---------- LL-012 · Speed test, and LL-014 · Results ----------
  const part = (name) => $('pgTest').querySelector('[data-name="' + name + '"]');
  function shell(results) {
    SCR.mark($('pgTest'), results ? 'results' : 'speed-test');
    $('testSetup').hidden = results;
    $('testResults').hidden = !results;
    part('solve-pill').textContent = results ? SIZE + ' of ' + SIZE : 'Solve ' + (T.solves.length + 1) + ' of ' + SIZE;
  }
  function drawSetup() {
    shell(false);
    const n = T.solves.length;
    [...part('solve-bars').children].forEach((b, i) => b.style.setProperty('--pk-v', i < n ? 100 : 0));
    part('last-solve').hidden = !n;
    if (n) part('last-time').textContent = 'Solve ' + n + ': ' + fmt(T.solves[n - 1].ms);
    part('scramble').innerHTML = T.scramble ? PRACTISE.moves(T.scramble) : '<p class="ll-sub ll-centre">Making a fair scramble…</p>';
    part('ready-button').disabled = !T.scramble;
    [['look-switch', SET.look()], ['splits-switch', SET.splits()]].forEach(([name, on]) => {
      part(name).classList.toggle('on', on);
      part(name).setAttribute('aria-checked', String(on));
    });
    part('splits-note').hidden = !SET.splits();
    part('splits-note').textContent = T.level === 'foundation'
      ? 'Tap when the cross is done, again when two layers are done, then to stop.'
      : 'Tap when the cross is done, when two layers are done and when the top is all yellow, then to stop.';
  }
  function drawResults() {
    shell(true);
    const avg = result(T.solves),
      e = ends(),
      s = suggest(T.done);
    part('average').textContent = fmt(avg.ms);
    part('times').innerHTML = T.solves.map((x, i) => {
      const out = i === avg.best ? 'best' : i === avg.worst ? 'worst' : '';
      return out ? '<span class="ll-out">(' + fmt(x.ms) + ')<span class="sr-only"> ' + out + ', left out</span></span>' : '<span>' + fmt(x.ms) + '</span>';
    }).join('');
    const tile = (name, x) => '<div class="pk-row ll-widget" data-name="' + name.toLowerCase() + '-tile"><span class="ll-wsub">' + name + '</span><span class="ll-num">' + fmt(x.avg.ms) + '</span><span class="ll-wsub">' + esc(dayText(x.r.date)) + '</span></div>';
    part('compare').innerHTML = e.n > 1
      ? '<div class="ll-grid">' + tile('Start', e.start) + tile('Now', e.now) + '</div>'
      : '<div class="ll-banner" data-name="starting-note">This is your starting time. Later tests are compared with it.</div>';
    const w = part('suggested-widget');
    w.innerHTML = (s.icon ? '<span class="ll-wicon">' + icon(s.icon, 40) + '</span>' : facePic(s.pic)) +
      '<span class="ll-col"><span class="ll-wname">' + esc(s.name) + '</span><span class="ll-wsub">' + esc(s.why) + '</span></span>';
    w.setAttribute('aria-label', s.name + '. ' + s.why);
    w._next = s;
  }

  // ---------- LL-013 · Timer ----------
  // phase: off, look (counting down), ready (no look) or solving. t0: when this phase began. at: the last tap that counted
  // stopped: when a solve last ended; the page behind takes no taps for GUARD.solve after it (Q12)
  const C = { phase: 'off', stopped: 0, t0: 0, at: 0, marks: [], split: false, down: null, tick: 0, said: '' };
  const tpart = (name) => $('llTimer').querySelector('[data-name="' + name + '"]');
  function words(state, hint) {
    tpart('timer-state').textContent = state;
    tpart('timer-hint').textContent = hint;
    tpart('timer-area').setAttribute('aria-label', state + '. ' + hint);
  }
  function tick() {
    const ms = Math.max(0, Date.now() - C.t0);
    if (C.phase === 'solving') tpart('timer-digits').textContent = fmt(ms, true);
    if (C.phase === 'look') {
      const left = Math.max(0, LOOK - Math.floor(ms / 1000));
      tpart('timer-digits').textContent = left;
      if (!left && tpart('timer-state').textContent === 'Look') words('Time to start', 'Tap anywhere to start');
    }
  }
  function openTimer() {
    if (!T.scramble || C.phase !== 'off') return;
    C.phase = SET.look() ? 'look' : 'ready';
    C.t0 = C.at = Date.now();
    C.marks = [];
    C.split = SET.splits();
    C.down = null;
    tpart('splits').textContent = '';
    tpart('timer-digits').textContent = C.phase === 'look' ? LOOK : '0.0';
    words(C.phase === 'look' ? 'Look' : 'Ready', 'Tap anywhere to start');
    clearTimeout(C.hide);
    $('llTimer').classList.remove('ll-guard');
    $('llTimer').hidden = false;
    void $('llTimer').offsetWidth; // so it fades in
    $('llTimer').classList.add('ll-on');
    $('pgTest').inert = true;
    tpart('timer-area').focus({ preventScroll: true });
    C.tick = setInterval(tick, 50);
    awake();
  }
  function closeTimer() {
    if (C.phase === 'off') return;
    C.phase = 'off';
    clearInterval(C.tick);
    const guard = Date.now() - C.stopped < GUARD.solve;
    $('llTimer').classList.remove('ll-on');
    $('llTimer').classList.toggle('ll-guard', guard); // faded out, but still catching a second tap
    clearTimeout(C.hide);
    C.hide = setTimeout(() => {
      if (C.phase !== 'off') return;
      $('llTimer').hidden = true;
      $('llTimer').classList.remove('ll-guard');
    }, guard ? GUARD.solve : (MOTION.reduced() ? 100 : 200) * MOTION.speed());
    $('pgTest').inert = false;
    asleep();
    if ($('pgTest').classList.contains('pk-on')) $('pgTest').querySelector(T.done ? '[data-name="done-button"]' : '[data-name="scramble"]').focus({ preventScroll: true });
  }
  // leaving the timer: a cube only looked at is still mixed, so it keeps its scramble; one being solved needs a new one
  function cancel() {
    const solving = C.phase === 'solving';
    closeTimer();
    if (solving) scramble();
  }
  function begin() {
    C.phase = 'solving';
    C.t0 = C.at = Date.now();
    tick();
    words('Solving', C.split ? PARTS[T.level][0].tap : LAST.tap);
  }
  function mark() {
    const now = Date.now();
    if (now - C.at < GUARD.solve) return;
    C.at = now;
    const parts = PARTS[T.level];
    if (C.split && C.marks.length < parts.length - 1) {
      C.marks.push(now - C.t0);
      tpart('splits').innerHTML = C.marks.map((m, i) => '<span>' + parts[i].name + ' ' + fmt(m, true) + '</span>').join('');
      return words('Solving', parts[C.marks.length].tap);
    }
    C.stopped = now;
    record(now - C.t0, C.marks);
    closeTimer();
  }
  const waiting = () => (C.phase === 'look' || C.phase === 'ready') && Date.now() - C.at >= GUARD.open;

  // the screen stays on while the timer is up, where the browser allows it
  let lock = null;
  async function awake() {
    try {
      const l = await navigator.wakeLock.request('screen');
      if (C.phase === 'off' || lock) l.release();
      else {
        lock = l;
        l.addEventListener('release', () => lock === l && (lock = null));
      }
    } catch (e) {}
  }
  function asleep() {
    const l = lock;
    lock = null;
    if (l) l.release().catch(() => {});
  }

  function wireTimer() {
    const area = tpart('timer-area');
    // stops as the finger lands; starts as it lifts
    area.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      if (C.phase === 'solving') return mark();
      if (waiting()) C.down = e.pointerId;
    });
    const up = (e) => {
      if (C.down === null || e.pointerId !== C.down) return;
      C.down = null;
      if (C.phase === 'look' || C.phase === 'ready') begin();
    };
    area.addEventListener('pointerup', up);
    // the phone took the finger (a call, a swipe to Home): that isn't lifting it, so nothing starts (Q12)
    area.addEventListener('pointercancel', () => (C.down = null));
    // no click follows a touch, so stopping can't also press the button that was behind the timer
    area.addEventListener('touchend', (e) => e.cancelable && e.preventDefault(), { passive: false });
    area.addEventListener('keydown', (e) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      if (e.repeat) return;
      if (C.phase === 'solving') mark();
      else if (waiting()) begin();
    });
    tpart('cancel-button').addEventListener('click', cancel);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && C.phase !== 'off') awake();
    });
  }

  const option = (name, label, on) =>
    '<div class="pk-row pk-switch-row" data-name="Row: ' + label + '"><span class="pk-row-text">' + label + '</span>' +
    '<span class="pk-switch' + (on ? ' on' : '') + '" role="switch" tabindex="0" aria-checked="' + on + '" aria-label="' + label + '" data-name="' + name + '"><span class="pk-switch-knob"></span></span></div>';

  function mount() {
    if ($('pgTest')) return;
    // before the guided step, which opens over it from Suggested next
    $('pgStep').insertAdjacentHTML(
      'beforebegin',
      '<section class="pk-push ll-push" id="pgTest">' + SOLVE.bar('pgTest', 'solve-pill') +
        '<div class="ll-pushbody" id="testSetup">' +
        '<div class="ll-prog" data-name="solve-bars">' + '<span class="pk-progress"><i></i></span>'.repeat(SIZE) + '</div>' +
        '<div class="ll-banner ll-last" data-name="last-solve"><span data-name="last-time" aria-live="polite"></span><button class="pk-btn pk-text" data-do="redo" data-name="redo-button">Do it again</button></div>' +
        '<p class="ll-t2" role="heading" aria-level="1">Scramble your cube</p>' +
        '<p class="ll-sub">Start with it solved. Hold white on top and green facing you, then do these moves.</p>' +
        '<div class="ll-answer-box" data-name="scramble" tabindex="-1" aria-live="polite"></div>' +
        '<div class="pk-list" data-name="test-options">' + option('look-switch', LOOK + ' second look', SET.look()) + option('splits-switch', 'Stage splits', SET.splits()) + '</div>' +
        '<p class="ll-foot" data-name="splits-note"></p>' +
        '<div class="ll-spacer"></div>' +
        '<button class="pk-btn pk-cta pk-solid pk-press-solid ll-cta ll-held" data-do="ready" data-name="ready-button">Ready</button>' +
        '</div>' +
        '<div class="ll-pushbody" id="testResults" hidden>' +
        '<p class="ll-t2" role="heading" aria-level="1">Average of ' + SIZE + '</p>' +
        '<p class="ll-bigtime" data-name="average"></p>' +
        '<div class="ll-times" data-name="times"></div>' +
        '<p class="ll-foot ll-flush">The best and worst times are left out of the average.</p>' +
        '<div data-name="compare"></div>' +
        '<div class="ll-head" role="heading" aria-level="2">Suggested next</div>' +
        '<div class="pk-row pk-tap pk-hold ll-wide-widget" role="button" tabindex="0" data-act="suggested" data-name="suggested-widget"></div>' +
        '<button class="pk-btn pk-text" data-do="redo" data-name="redo-last-button">Do the last solve again</button>' +
        '<div class="ll-spacer"></div>' +
        '<button class="pk-btn pk-cta pk-solid pk-press-solid ll-cta ll-held" data-do="done" data-name="done-button">Done</button>' +
        '</div></section>'
    );
    $('pages').insertAdjacentHTML(
      'beforeend',
      '<div class="ll-timer" id="llTimer" data-own-gesture hidden>' +
        '<div class="ll-timer-area ll-nosel" role="button" tabindex="0" data-name="timer-area">' +
        '<span class="ll-head" data-name="timer-state"></span>' +
        '<span class="ll-digits" data-name="timer-digits" aria-hidden="true"></span>' +
        '<div class="ll-splits" data-name="splits"></div>' +
        '<p class="ll-sub" data-name="timer-hint"></p></div>' +
        '<button class="pk-btn pk-circle pk-glass pk-press ll-timer-cancel" data-name="cancel-button" aria-label="Stop without a time">' + icon('close', 20) + '</button></div>'
    );
    const pg = $('pgTest');
    SCR.mark(pg, 'speed-test');
    SCR.mark($('llTimer'), 'timer');
    wireTimer();
    pg.addEventListener('pk:pop', closeTimer);
    pg.addEventListener('pk:change', (e) => {
      const sw = e.target.dataset.name;
      if (sw !== 'look-switch' && sw !== 'splits-switch') return;
      SET.put(sw === 'look-switch' ? 'look' : 'splits', !!e.detail.on);
      drawSetup();
    });
    pg.addEventListener('pk:hold', (e) => {
      const w = e.target.closest('[data-act="suggested"]');
      if (w) explain(w);
    });
    // a second press straight after stopping, by a tap or Space, never reaches a button on the page behind (Q12)
    pg.addEventListener(
      'click',
      (e) => {
        if (Date.now() - C.stopped >= GUARD.solve || Date.now() < C.stopped) return;
        e.preventDefault();
        e.stopPropagation();
      },
      true
    );
    pg.addEventListener('click', (e) => {
      const w = e.target.closest('[data-act="suggested"]');
      if (w) {
        // a hold that just opened the explanation isn't also a tap (as on Home)
        if (w._pkHeld && performance.now() - w._pkHeld < 900) return;
        return void (w._next.set ? PRACTISE.open(w._next.set) : SOLVE.openLesson(w._next.lesson));
      }
      const b = e.target.closest('[data-do]');
      if (!b) return;
      if (b.dataset.do === 'ready') openTimer();
      if (b.dataset.do === 'redo') redo();
      if (b.dataset.do === 'done') Parts.pop(pg);
    });
    pg.addEventListener('keydown', (e) => {
      if ((e.key !== 'Enter' && e.key !== ' ') || !e.target.closest('[data-act="suggested"]')) return;
      e.preventDefault();
      e.target.click();
    });
  }

  // something was marked Seen while Results is showing: suggest again
  const refresh = () => T.done && $('pgTest').classList.contains('pk-on') && drawResults();

  return { mount, open, refresh, widget, homeWidget, result, fmt, dayText, suggest, level, finished, due, ends, TEXT, PARTS, GUARD, T, C };
})();
