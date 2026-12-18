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
   Empty at 0.1.0: Q01 builds no screens. Home (LL-001) arrives with Q04. */
const REGISTER = {
  prefix: 'LL',
  screens: [],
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
