/* Lastlayer · settings.js (0.4.0, Q04)
   The saved settings (lastlayer › settings), the Settings sheet (LL-003), Settings › Levels (LL-004) and the first open
   question (LL-005).
   - showIds (true | false, 0.5.1): Show screen IDs, the label in the corner (SCR.label, register.js). playSpeed
     ('slow' | 'steady' | 'normal' | 'fast', 0.5.1): Play's speed on the guided step (SOLVE.SPEEDS).
   - showFingers (true | false, 0.6.0): the finger labels under every move, on unless switched off. handsCard ('closed',
     0.6.0): the one-time Hands and moves card on Home has been opened or closed.
   - showLetters (true | false, 0.10.1): each colour's first letter on the cube's squares, off unless switched on (D51).
   - warmup ({ date, cases }, 0.8.0): the three cases picked for that day's warm-up (WARMUP.today, warmup.js).
   - look, splits (true | false, 0.9.0): the speed test's two switches. speedTest ({ date, level, scramble, solves }, 0.9.0):
     a speed test not finished yet, kept for that day (SPEED, speed.js).
   - Settings saved: start ('new' | 'last-layer' | 'solver', the first open answer, D25), level ('foundation' |
     'intermediate' | 'advanced', Home's level picker, D13) and showExpert (true | false, D04). A value this version
     doesn't know reads as unset, but stays saved as it is; unknown settings are kept (MAINTAINING › Saved data).
   - Every change saves at once; a save that fails says so in a toast, and the change still shows until the next launch.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
const SET = {
  START: ['new', 'last-layer', 'solver'],
  LEVEL: ['foundation', 'intermediate', 'advanced'],
  start: () => (SET.START.includes(D.settings.start) ? D.settings.start : null),
  level() {
    if (SET.LEVEL.includes(D.settings.level)) return D.settings.level;
    const s = LESSONS.starts.find((x) => x.id === SET.start());
    return s ? s.level : 'foundation';
  },
  showExpert: () => D.settings.showExpert === true,
  showIds: () => D.settings.showIds === true, // 0.5.1, off unless switched on
  showFingers: () => D.settings.showFingers !== false, // Q10 (D41), on unless switched off
  look: () => D.settings.look !== false, // Q07 (D26), the speed test's 15 second look, on unless switched off
  splits: () => D.settings.splits === true, // Q07 (D27), its stage splits, off unless switched on
  // one class on <html> hides or shows every finger label at once, on pages already drawn too
  applyFingers: () => document.documentElement.classList.toggle('ll-nofingers', !SET.showFingers()),
  showLetters: () => D.settings.showLetters === true, // Q12 (D51), off unless switched on
  // each colour's first letter on every square big enough to hold it, by one class on <html>
  applyLetters: () => document.documentElement.classList.toggle('ll-letters', SET.showLetters()),
  // Q10 (D40): the one-time Hands and moves card on Home, for the two answers that don't start with it
  showHandsCard: () => (SET.start() === 'last-layer' || SET.start() === 'solver') && D.settings.handsCard !== 'closed' && !D.seen.some((r) => r.id === 'foundation.hands'),
  closeHandsCard() {
    if (!SET.showHandsCard()) return;
    SET.put('handsCard', 'closed');
    drawHome();
  },
  // change one setting and save it
  put(k, v) {
    D.settings[k] = v;
    if (!save()) Parts.toast("Lastlayer couldn't save this change on this device.", { name: 'Save failed toast' });
  },
};

// LL-003 · Settings: a sheet from the gear circle (D09). It says if any saved records were dropped on loading
function openSettings() {
  const st = LESSONS.starts.find((x) => x.id === SET.start());
  const s = Parts.sheet({
    key: 'settings',
    title: 'Settings',
    name: 'LL-003 · Settings',
    html:
      '<div class="ll-settings">' +
      '<div class="pk-section-head" role="heading" aria-level="2">Your path</div>' +
      '<div class="pk-list">' +
      '<button class="pk-row" data-name="start-row" data-act="start"><span class="pk-row-text">Where you start</span><span class="pk-row-value">' +
      esc(st ? st.short : 'Not chosen') +
      '</span>' + chev() + '</button>' +
      '<button class="pk-row" data-name="levels-row" data-act="levels"><span class="pk-row-text">Levels</span>' + chev() + '</button>' +
      '</div>' +
      '<div class="pk-section-foot">Where you start is your answer to "Can you solve a cube?"</div>' +
      '<div class="pk-section-head" role="heading" aria-level="2">Moves</div>' +
      '<div class="pk-list"><div class="pk-row pk-switch-row" data-name="Row: Show finger labels"><span class="pk-row-text">Show finger labels</span>' +
      '<span class="pk-switch' + (SET.showFingers() ? ' on' : '') + '" role="switch" tabindex="0" aria-checked="' + SET.showFingers() + '" aria-label="Show finger labels" data-name="finger-labels-switch"><span class="pk-switch-knob"></span></span></div></div>' +
      '<div class="pk-section-foot">Shows the finger or wrist that turns each move, under the move.</div>' +
      '<div class="pk-section-head" role="heading" aria-level="2">Appearance</div>' +
      '<div class="pk-list"><div class="pk-row pk-switch-row" data-name="Row: Show colour letters"><span class="pk-row-text">Show colour letters</span>' +
      '<span class="pk-switch' + (SET.showLetters() ? ' on' : '') + '" role="switch" tabindex="0" aria-checked="' + SET.showLetters() + '" aria-label="Show colour letters" data-name="colour-letters-switch"><span class="pk-switch-knob"></span></span></div></div>' +
      '<div class="pk-section-foot">Puts the first letter of each colour on the cube, if the colours are hard to tell apart.</div>' +
      '<div class="pk-list"><div class="pk-row pk-switch-row" data-name="Row: Show screen IDs"><span class="pk-row-text">Show screen IDs</span>' +
      '<span class="pk-switch' + (SET.showIds() ? ' on' : '') + '" role="switch" tabindex="0" aria-checked="' + SET.showIds() + '" aria-label="Show screen IDs" data-name="screen-ids-switch"><span class="pk-switch-knob"></span></span></div></div>' +
      '<div class="pk-section-foot">Shows each screen\'s ID, such as LL-001, in a small label in the corner, so you can point to a screen in a note.</div>' +
      '<p class="ll-version" data-name="version-line">Lastlayer ' + esc(APP_VERSION) + ' · ' + esc(RELEASE_DATE) + '</p>' +
      '</div>',
  });
  SCR.mark(s.el, 'settings');
  s.body.querySelector('[data-name="screen-ids-switch"]').addEventListener('pk:change', (e) => {
    SET.put('showIds', !!e.detail.on);
    e.target.setAttribute('aria-checked', String(!!e.detail.on));
    SCR.label();
  });
  s.body.querySelector('[data-name="colour-letters-switch"]').addEventListener('pk:change', (e) => {
    SET.put('showLetters', !!e.detail.on);
    SET.applyLetters();
  });
  s.body.querySelector('[data-name="finger-labels-switch"]').addEventListener('pk:change', (e) => {
    SET.put('showFingers', !!e.detail.on);
    SET.applyFingers();
  });
  s.body.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-act]');
    if (!b) return;
    if (b.dataset.act === 'start') {
      s.close();
      firstOpen(true);
    }
    if (b.dataset.act === 'levels') openLevels();
  });
  return s;
}

// LL-004 · Levels: Show Expert level, off by default (D04); Expert is mentioned nowhere else (D08)
function openLevels() {
  const s = Parts.sheet({
    key: 'levels',
    title: 'Levels',
    name: 'LL-004 · Levels',
    html:
      '<div class="pk-list"><div class="pk-row pk-switch-row" data-name="Row: Show Expert level"><span class="pk-row-text">Show Expert level</span>' +
      '<span class="pk-switch' + (SET.showExpert() ? ' on' : '') + '" role="switch" tabindex="0" aria-checked="' + SET.showExpert() + '" aria-label="Show Expert level" data-name="expert-switch"><span class="pk-switch-knob"></span></span></div></div>' +
      '<div class="pk-section-foot">Shows the Expert stages on Learn: blindfolded solving, the larger last layer sets and fewest moves. All are coming in a later version.</div>',
  });
  SCR.mark(s.el, 'levels');
  s.body.querySelector('.pk-switch').addEventListener('pk:change', (e) => {
    SET.put('showExpert', !!e.detail.on);
    e.target.setAttribute('aria-checked', String(!!e.detail.on));
    drawLearn();
  });
  return s;
}

// LL-005 · First open (D25): the kit's full-screen cover with three answers. Shown until answered; from Settings it
// can be changed (again = true), and then it can also be closed without answering
function firstOpen(again) {
  const c = Parts.cover({
    title: 'Can you solve a cube?',
    name: 'LL-005 · First open',
    onClose: () => again || SET.start() || firstOpen(false), // Escape: not until it's answered
    html:
      '<p class="pk-section-foot ll-cover-lede">Your answer sets where your path starts.</p>' +
      '<div class="ll-answers">' +
      LESSONS.starts
        .map(
          (a) =>
            '<button class="pk-row ll-answer' + (again && a.id === SET.start() ? ' ll-picked' : '') + '" data-start="' + a.id + '" data-name="answer-' + (a.id === 'solver' ? 'yes' : a.id === 'new' ? 'not-yet' : a.id) + '">' +
            facePic(a.pic) +
            '<span class="ll-col"><span class="ll-wname">' + esc(a.name) + '</span><span class="ll-wsub">' + esc(a.id === 'solver' && SPEED.ends() ? 'Start at Intermediate' : a.sub) + '</span></span></button>'
        )
        .join('') +
      '</div>' +
      (again ? '' : '<p class="pk-section-foot">You can change this later in Settings.</p>'),
  });
  SCR.mark(c.el, 'first-open');
  if (!again) c.el.querySelector('.pk-sheet-close').remove(); // shown until answered (D25)
  c.body.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-start]');
    if (!b) return;
    const a = LESSONS.starts.find((x) => x.id === b.dataset.start);
    D.settings.level = a.level;
    SET.put('start', a.id);
    U.tab = 'home';
    render();
    c.close();
    if (a.id === 'solver' && !SPEED.ends()) SPEED.open(); // Q07: someone who can solve starts by finding out how fast
  });
  return c;
}
