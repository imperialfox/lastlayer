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
   Q04 (0.4.0) built the first screens, LL-001 to LL-006. */
const REGISTER = {
  prefix: 'LL',
  screens: [
    { id: 'LL-001', name: 'Solve', key: 'home', area: 'Solve tab', code: 'js/app.js › drawHome', aliases: ['Home', 'A · Solve'], docs: 'MAINTAINING.md#home-learn-and-settings-q04', status: 'Live',
      parts: ['level-picker', 'solve-button', 'last-layer-button', 'path-widgets', 'stage-widget', 'hold-hint'] },
    { id: 'LL-002', name: 'Learn', key: 'learn', area: 'Learn tab', code: 'js/app.js › drawLearn', aliases: ['E · Learn'], docs: 'MAINTAINING.md#home-learn-and-settings-q04', status: 'Live',
      parts: ['large-title', 'level-heading', 'stage-widget'] },
    { id: 'LL-003', name: 'Settings', key: 'settings', area: 'Settings sheet', code: 'js/settings.js › openSettings', aliases: ['Settings sheet'], docs: 'MAINTAINING.md#home-learn-and-settings-q04', status: 'Live',
      parts: ['start-row', 'levels-row', 'version-line'] },
    { id: 'LL-004', name: 'Levels', key: 'levels', area: 'Settings', code: 'js/settings.js › openLevels', aliases: [], docs: 'MAINTAINING.md#home-learn-and-settings-q04', status: 'Live',
      parts: ['expert-switch'] },
    { id: 'LL-005', name: 'First open', key: 'first-open', area: 'Full-screen cover', code: 'js/settings.js › firstOpen', aliases: ['G · First open'], docs: 'MAINTAINING.md#home-learn-and-settings-q04', status: 'Live',
      parts: ['answer-not-yet', 'answer-last-layer', 'answer-yes'] },
    { id: 'LL-006', name: 'Widget explanation', key: 'explain', area: 'Popover', code: 'js/app.js › explain', aliases: [], docs: 'MAINTAINING.md#home-learn-and-settings-q04', status: 'Live',
      parts: ['explanation-text'] },
  ],
  // the tab bar and the gear circle are on every tab; they are named parts of LL-001 and LL-002 in the code
  // (tab-bar, settings-button). Flows F-01 onwards take their IDs with Q05, when their steps exist
  flows: [],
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
};
