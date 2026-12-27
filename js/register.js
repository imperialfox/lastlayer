/* Lastlayer · register.js (0.1.0, Q01; after Suki's register, itself after Vocal Sessions')
   The screen register: every screen, sheet and overlay the app can show, with a permanent ID (LL-001 onwards), its
   main parts' names, and the main journeys (flows, F-01 onwards). Plain data: nothing here runs.
   - Numbered in the order screens are first built. Append-only: a new screen takes the next number when it's built
     (the Blueprint's planned numbers assume its build order). Nothing is reused or renumbered; a screen that's removed
     stays, with status 'Retired in <version>'. Renaming a screen or moving its code changes only its line here.
   - Each entry: { id, name, key (the code key SCR.mark looks up), area, code (where it lives), aliases, docs (the
     MAINTAINING.md heading that explains it), status ('Live' or 'Retired in x.y'), parts: ['done-button', …] }.
   - A part is written 'LL-001 › solve-button': lower case with hyphens, what it is, never where it sits.
   - Flows: { id: 'F-01', name, steps: ['LL-005', 'answer-not-yet', 'LL-001', …], status }.
   - Public: screen names and code keys only, never personal data.
   Q04 (0.4.0) built the first screens, LL-001 to LL-006; Q05 (0.5.0) LL-007 to LL-009 and flows F-01 and F-02; Q10 (0.6.0) LL-016 to
   LL-018 and flow F-03; Q06 (0.7.0) LL-010, LL-011 and flow F-04; Q08 (0.8.0)
   LL-015 and flow F-05; Q07 (0.9.0) LL-012 to LL-014 and flow F-06; Q11 (0.10.0) LL-019, LL-020 and
   flow F-07. */
const REGISTER = {
  prefix: 'LL',
  screens: [
    { id: 'LL-001', name: 'Solve', key: 'home', area: 'Solve tab', code: 'js/app.js › drawHome', aliases: ['Home', 'A · Solve'], docs: 'MAINTAINING.md#home-learn-and-settings-q04', status: 'Live',
      parts: ['level-picker', 'warm-up-widget', 'solve-button', 'last-layer-button', 'hands-card', 'hands-card-open', 'hands-card-close', 'path-widgets', 'stage-widget', 'hold-hint', 'time-widget'] },
    { id: 'LL-002', name: 'Learn', key: 'learn', area: 'Learn tab', code: 'js/app.js › drawLearn', aliases: ['E · Learn'], docs: 'MAINTAINING.md#home-learn-and-settings-q04', status: 'Live',
      parts: ['large-title', 'level-heading', 'stage-widget'] },
    { id: 'LL-003', name: 'Settings', key: 'settings', area: 'Settings sheet', code: 'js/settings.js › openSettings', aliases: ['Settings sheet'], docs: 'MAINTAINING.md#home-learn-and-settings-q04', status: 'Live',
      parts: ['start-row', 'levels-row', 'finger-labels-switch', 'colour-letters-switch', 'screen-ids-switch', 'version-line'] },
    { id: 'LL-004', name: 'Levels', key: 'levels', area: 'Settings', code: 'js/settings.js › openLevels', aliases: [], docs: 'MAINTAINING.md#home-learn-and-settings-q04', status: 'Live',
      parts: ['expert-switch'] },
    { id: 'LL-005', name: 'First open', key: 'first-open', area: 'Full-screen cover', code: 'js/settings.js › firstOpen', aliases: ['G · First open'], docs: 'MAINTAINING.md#home-learn-and-settings-q04', status: 'Live',
      parts: ['answer-not-yet', 'answer-last-layer', 'answer-yes'] },
    { id: 'LL-006', name: 'Widget explanation', key: 'explain', area: 'Popover', code: 'js/app.js › explain', aliases: [], docs: 'MAINTAINING.md#home-learn-and-settings-q04', status: 'Live',
      parts: ['explanation-text'] },
    { id: 'LL-007', name: 'Enter your cube', key: 'enter', area: 'Pushed page from Solve', code: 'js/solve.js › drawEnter', aliases: ['B · Enter your cube'], docs: 'MAINTAINING.md#enter-cube-and-guided-step-q05', status: 'Live',
      parts: ['back-button', 'face-pill', 'face-instruction', 'face-hint', 'check-message', 'face-squares', 'edge-cue', 'faces-entered', 'colour-palette', 'next-button'] },
    { id: 'LL-008', name: 'Just the last layer', key: 'last-layer', area: 'Pushed page from Solve', code: 'js/solve.js › drawLast', aliases: ['C · Just the last layer'], docs: 'MAINTAINING.md#enter-cube-and-guided-step-q05', status: 'Live',
      parts: ['back-button', 'square-count-pill', 'check-message', 'last-layer-squares', 'colour-palette', 'check-button'] },
    { id: 'LL-009', name: 'Guided step', key: 'step', area: 'Pushed page', code: 'js/solve.js › drawStep', aliases: ['D · Guided step'], docs: 'MAINTAINING.md#enter-cube-and-guided-step-q05', status: 'Live',
      parts: ['back-button', 'stage-pill', 'tap-zones', 'move-bars', 'skipped-banner', 'start-again-button', 'stage-title', 'cube-area', 'cube-3d', 'moves', 'move-words', 'explanation', 'next-move-button', 'back-tile', 'play-tile', 'speed-button', 'speed-picker', 'swipe-back-edge'] },
    { id: 'LL-010', name: 'Practise', key: 'practise', area: 'Practise tab', code: 'js/practise.js › draw', aliases: [], docs: 'MAINTAINING.md#practise-q06', status: 'Live',
      parts: ['large-title', 'time-widget', 'warm-up-widget', 'practise-sets', 'learning-set', 'set-widget', 'hold-hint'] },
    { id: 'LL-011', name: 'Practise a case', key: 'case', area: 'Pushed page from Practise', code: 'js/practise.js › drawCase', aliases: ['F · Practise a case'], docs: 'MAINTAINING.md#practise-q06', status: 'Live',
      parts: ['back-button', 'set-pill', 'case-name', 'case-hint', 'case-picture', 'case-solid', 'answer', 'moves', 'case-text', 'show-button', 'case-foot', 'next-case-button'] },
    { id: 'LL-012', name: 'Speed test', key: 'speed-test', area: 'Pushed page from Practise or Solve', code: 'js/speed.js › drawSetup', aliases: ['H · Speed test'], docs: 'MAINTAINING.md#speed-test-q07', status: 'Live',
      parts: ['back-button', 'solve-pill', 'solve-bars', 'last-solve', 'last-time', 'redo-button', 'scramble', 'moves', 'test-options', 'look-switch', 'splits-switch', 'splits-note', 'ready-button'] },
    { id: 'LL-013', name: 'Timer', key: 'timer', area: 'Full screen, over the speed test', code: 'js/speed.js › openTimer', aliases: ['I · Timer'], docs: 'MAINTAINING.md#speed-test-q07', status: 'Live',
      parts: ['timer-area', 'timer-state', 'timer-digits', 'splits', 'timer-hint', 'cancel-button'] },
    { id: 'LL-014', name: 'Results', key: 'results', area: 'The speed test, once all five solves are in', code: 'js/speed.js › drawResults', aliases: ['J · Results'], docs: 'MAINTAINING.md#speed-test-q07', status: 'Live',
      parts: ['back-button', 'solve-pill', 'average', 'times', 'compare', 'starting-note', 'start-tile', 'now-tile', 'suggested-widget', 'redo-last-button', 'done-button'] },
    { id: 'LL-015', name: 'Daily warm-up', key: 'warm-up', area: 'Pushed page from Solve or Practise', code: 'js/warmup.js › drawCase', aliases: ['K · Daily warm-up'], docs: 'MAINTAINING.md#daily-warm-up-q08', status: 'Live',
      parts: ['back-button', 'case-pill', 'tap-zones', 'case-bars', 'case-picture', 'cube-area', 'cube-3d', 'case-name', 'moves', 'case-text', 'case-foot', 'show-button', 'done-button', 'swipe-back-edge'] },
    { id: 'LL-016', name: 'Hands and moves', key: 'hands', area: 'Pushed page from Solve, Learn or Algorithms', code: 'js/hands.js › drawHands', aliases: [], docs: 'MAINTAINING.md#hands-and-moves-q10', status: 'Live',
      parts: ['back-button', 'title-pill', 'home-grip', 'mirror-button', 'mirror', 'demo-cube', 'cube-3d', 'move-caption', 'finger-table', 'cube-note', 'video-link', 'notation-door', 'drills-door', 'done-button'] },
    { id: 'LL-017', name: 'Notation', key: 'notation', area: 'Pushed page from Hands and moves or Algorithms', code: 'js/hands.js › drawNotation', aliases: [], docs: 'MAINTAINING.md#hands-and-moves-q10', status: 'Live',
      parts: ['back-button', 'title-pill', 'demo-cube', 'cube-3d', 'move-caption', 'triggers'] },
    { id: 'LL-018', name: 'Move drills', key: 'drills', area: 'Pushed page from Hands and moves', code: 'js/hands.js › drawDrills', aliases: ['Name the move', 'Read and turn'], docs: 'MAINTAINING.md#hands-and-moves-q10', status: 'Live',
      parts: ['back-button', 'title-pill', 'drill-picker', 'drill', 'round-count', 'cube-area', 'cube-3d', 'result', 'choices', 'show-button', 'line', 'beat-row', 'beat-dot', 'beat-switch', 'beat-speed', 'line-button'] },
    { id: 'LL-019', name: 'Algorithms', key: 'algs', area: 'Algorithms tab', code: 'js/library.js › draw', aliases: [], docs: 'MAINTAINING.md#algorithms-tab-q11', status: 'Live',
      parts: ['large-title', 'notation-door', 'hands-door', 'set-picker', 'filter-chips', 'sort-picker', 'group-heading', 'case-list', 'case-row', 'empty-note'] },
    { id: 'LL-020', name: 'Case', key: 'algorithm', area: 'Pushed page from Algorithms', code: 'js/library.js › drawCase', aliases: [], docs: 'MAINTAINING.md#algorithms-tab-q11', status: 'Live',
      parts: ['back-button', 'set-pill', 'case-head', 'case-name', 'case-odds', 'cube-area', 'cube-3d', 'moves', 'step-words', 'grip', 'reset-tile', 'step-tile', 'play-tile', 'speed-button', 'speed-picker', 'details', 'spot', 'mark-picker', 'setup', 'alternative', 'related'] },
  ],
  // the tab bar and the gear circle are on every tab; they are named parts of LL-001, LL-002, LL-010 and LL-019 in the code
  // (tab-bar, settings-button)
  flows: [
    { id: 'F-01', name: 'First solve help', steps: ['LL-005', 'answer-not-yet', 'LL-001', 'solve-button', 'LL-007', 'next-button', 'LL-009', 'next-move-button'], status: 'Live' },
    { id: 'F-02', name: 'Stuck on the last layer', steps: ['LL-005', 'answer-last-layer', 'LL-001', 'last-layer-button', 'LL-008', 'check-button', 'LL-009', 'next-move-button'], status: 'Live' },
    { id: 'F-03', name: 'Hands first', steps: ['LL-005', 'answer-not-yet', 'LL-001', 'stage-widget', 'LL-016', 'notation-door', 'LL-017', 'back-button', 'LL-016', 'drills-door', 'LL-018', 'back-button', 'LL-016', 'done-button'], status: 'Live' },
    { id: 'F-04', name: 'Practise a case', steps: ['LL-010', 'set-widget', 'LL-011', 'show-button', 'next-case-button'], status: 'Live' },
    { id: 'F-05', name: 'Daily warm-up', steps: ['LL-001', 'warm-up-widget', 'LL-015', 'show-button', 'LL-009', 'back-button', 'LL-015', 'done-button', 'LL-001'], status: 'Live' },
    { id: 'F-06', name: 'Speed test', steps: ['LL-010', 'time-widget', 'LL-012', 'ready-button', 'LL-013', 'timer-area', 'LL-014', 'suggested-widget', 'LL-009'], status: 'Live' },
    { id: 'F-07', name: 'Look up a case', steps: ['LL-019', 'set-picker', 'case-row', 'LL-020', 'play-tile', 'mark-picker', 'back-button', 'LL-019'], status: 'Live' },
  ],
};

// SCR: looks a screen up by its code key and stamps its ID on the page, so tests and notes read it straight off.
const SCR = {
  find: (key) => REGISTER.screens.find((s) => s.key === key) || null,
  // stamp data-screen on el for the screen with this code key; an unregistered key gets LL-??? and a warning
  mark(el, key) {
    if (!el) return null;
    const s = SCR.find(key);
    if (!s) console.warn('Lastlayer: no register entry for ' + key);
    el.setAttribute('data-screen', s ? s.id : REGISTER.prefix + '-???');
    el.setAttribute('data-screen-key', key);
    return s;
  },
  /* Show screen IDs (Settings, LL-003; 0.5.1, as in Vocal Sessions' Settings › Appearance): every screen showing, by
     ID, in a small grey label in the top corner just below the bar (#scrid), bottom to top: the tab, then any pushed
     pages, then a sheet, cover or popover over them ("LL-001 · LL-007 · LL-009"). Off unless switched on. It follows
     the page by itself (one watcher on the document), so no screen has to remember to update it. */
  shown() {
    const vis = (el) => el && !el.hidden && !el.classList.contains('pk-leaving');
    const out = [];
    const tab = ['pgHome', 'pgLearn', 'pgPractise', 'pgAlgs'].map((id) => document.getElementById(id)).find(vis);
    if (tab && tab.dataset.screen) out.push(tab.dataset.screen);
    document.querySelectorAll('#pages .pk-push.pk-on[data-screen]').forEach((el) => out.push(el.dataset.screen));
    const timer = document.querySelector('#pages .ll-timer.ll-on'); // Q07
    if (timer) out.push(timer.dataset.screen);
    const layer = document.getElementById('layer');
    if (layer) layer.querySelectorAll('[data-screen]').forEach((el) => vis(el) && out.push(el.dataset.screen));
    return out;
  },
  watcher: null,
  label() {
    let el = document.getElementById('scrid');
    const on = typeof SET !== 'undefined' && SET.showIds();
    if (!on) {
      if (el) el.remove();
      if (SCR.watcher) SCR.watcher.disconnect();
      SCR.watcher = null;
      return;
    }
    if (!el) {
      el = document.createElement('div');
      el.id = 'scrid';
      el.setAttribute('aria-hidden', 'true');
      document.body.appendChild(el);
    }
    const text = SCR.shown().join(' · ');
    if (el.textContent !== text) el.textContent = text;
    if (!SCR.watcher) {
      let queued = false;
      SCR.watcher = new MutationObserver(() => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          SCR.label();
        });
      });
      SCR.watcher.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden', 'data-screen'] });
    }
  },
};
