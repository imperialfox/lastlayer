/* Lastlayer · app.js (0.4.0, Q04; the empty Home of 0.1.0 replaced; Solve my cube, Just the last layer and the
   lessons opened from 0.5.0, Q05)
   Draws the app into #app: the Solve tab (LL-001, Home) and the Learn tab (LL-002), the tab bar with the Settings gear
   (D09), widget explanations on hold (LL-006, D11), and pull to refresh. Settings and first open are in settings.js,
   the words and pictures in content.js. Every part is a parts kit part (D07, D20); nothing here writes a timing.
   Solve my cube, Just the last layer and the Foundation and Intermediate widgets open solve.js's pages (Q05). The
   Practise tab (LL-010, Q06) is practise.js's. The warm-up widget and page (LL-015, Q08) are warmup.js's, and Your time and the speed test
   (LL-012 to LL-014, Q07) are speed.js's.
   The Algorithms tab (LL-019, Q11) is library.js's.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */

// plain line icons (from prototype 1.3)
const ICON = {
  cube: 'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5',
  book: 'M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4V4zM5 16a4 4 0 0 1 4-4h10',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  gear: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 13.5l1.6 1.2-2 3.4-1.9-.7a7.6 7.6 0 0 1-2 1.2L14.8 21h-4l-.4-2.4a7.6 7.6 0 0 1-2-1.2l-1.9.7-2-3.4 1.6-1.2a7.6 7.6 0 0 1 0-2.6L4.5 9.7l2-3.4 1.9.7a7.6 7.6 0 0 1 2-1.2L10.8 3h4l.4 2.4a7.6 7.6 0 0 1 2 1.2l1.9-.7 2 3.4-1.6 1.2a7.6 7.6 0 0 1 0 2.6z',
};
// Q10: the Hands and moves stage and its doors
Object.assign(ICON, {
  hand: 'M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-.5A5.5 5.5 0 0 1 5 14.5V12a1.5 1.5 0 0 1 3 0',
  letters: 'M4 18l4-12 4 12M5.5 14h5M16 6h2.5a2.5 2.5 0 0 1 0 5H16V6zM16 11h3a3.5 3.5 0 0 1 0 7h-3v-7z',
  repeat: 'M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5',
  camera: 'M4 8h3l2-2h6l2 2h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  close: 'M6 6l12 12M18 6L6 18',
  flame: 'M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.5 2 1.5 3 2.5 3 0-3-1-5.5.5-8.5z', // Q08, the warm-up
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', // Q11, the Algorithms tab and a case's tiles
  reset: 'M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4',
  step: 'M6 5v14M10 5l9 7-9 7z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', // Q07, the speed test
});
const icon = (n, s) =>
  '<svg width="' + (s || 24) + '" height="' + (s || 24) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICON[n] + '"/></svg>';

// a small 3 × 3 face picture from 9 colour letters (content.js)
const FACE_COL = { W: 'w', Y: 'y', G: 'g', B: 'b', R: 'r', O: 'o' };
const facePic = (pic) => '<span class="ll-face" aria-hidden="true">' + [...pic].map((k) => '<i class="ll-c-' + (FACE_COL[k] || 'n') + '"></i>').join('') + '</span>';

// the arrow on a row that opens something (Q13). The kit's .pk-chev is an empty box: the app draws the arrow in it
const chev = () => '<span class="pk-chev" aria-hidden="true">' + SOLVE.svg('chevR', 18) + '</span>';

const TABS = [
  { key: 'home', label: 'Solve', icon: 'cube', page: 'pgHome' },
  { key: 'learn', label: 'Learn', icon: 'book', page: 'pgLearn' },
  { key: 'practise', label: 'Practise', icon: 'target', page: 'pgPractise' }, // Q06
  { key: 'algs', label: 'Algorithms', icon: 'grid', page: 'pgAlgs' }, // Q11
];
const SOON = {
  later: 'Coming in a later version.',
};

const seenIds = () => new Set(D.seen.map((r) => r.id));
// the stage Home marks "Start here": the first unseen stage of the picked level, from where the first open answer
// starts (Foundation's last layer for "I get stuck on the last layer"; none on Foundation for "Yes")
function startHere(level) {
  const L = LESSONS.levels.find((x) => x.id === level);
  if (!L || L.soon) return null;
  const st = SET.start();
  if (level === 'foundation' && st === 'solver') return null;
  const from = level === 'foundation' && st === 'last-layer' ? L.stages.findIndex((x) => x.id === 'foundation.lastLayer') : 0;
  const seen = seenIds();
  const s = L.stages.slice(from).find((x) => !seen.has(x.id));
  return s ? s.id : null;
}

// still to come: a stage of a later level, unless its cases are already a set on Algorithms (D53)
const isSoon = (L, s) => !!L.soon && !s.set;

function widget(L, s, here) {
  const sub = isSoon(L, s) ? 'Coming in a later version' : seenIds().has(s.id) ? 'Seen' : s.id === here ? 'Start here' : s.count || '–';
  return (
    '<div class="pk-row pk-tap pk-hold ll-widget' + (s.id === here ? ' ll-here' : '') + '" role="button" tabindex="0" data-stage="' + s.id + '" data-name="stage-widget" aria-label="' + esc(s.name + (sub === '–' ? '' : ', ' + sub)) + '">' +
    (s.icon ? '<span class="ll-wicon">' + icon(s.icon, 40) + '</span>' : facePic(s.pic)) +
    '<span class="ll-wname">' + esc(s.name) + '</span><span class="ll-wsub">' + esc(sub) + '</span></div>'
  );
}
const stageOf = (id) => {
  for (const L of LESSONS.levels) for (const s of L.stages) if (s.id === id) return { L, s };
  return null;
};

// Q10 (D40): people who don't start at the beginning get one card pointing to Hands and moves. Opening the lesson or
// closing the card puts it away for good
const handsCard = () =>
  SET.showHandsCard()
    ? '<div class="ll-handscard" data-name="hands-card"><button class="pk-row pk-tap" data-act="hands" data-name="hands-card-open"><span class="ll-wicon">' + icon('hand', 30) + '</span><span class="pk-row-text"><b>Hands and moves</b><small>How to hold the cube, and which finger turns each move.</small></span></button>' +
      '<button class="pk-btn ll-cardclose" data-act="hands-close" data-name="hands-card-close" aria-label="Close">' + icon('close', 18) + '</button></div>'
    : '';

// LL-001 · Solve (Home), in the order of D31. No date line and no large title (D01)
function drawHome() {
  const el = $('pgHome');
  if (!el) return;
  const level = SET.level();
  const L = LESSONS.levels.find((x) => x.id === level);
  const here = startHere(level);
  const i = LESSONS.picker.indexOf(level);
  el.innerHTML =
    '<h1 class="sr-only">Lastlayer</h1>' +
    '<div class="pk-seg ll-levels" data-name="level-picker" aria-label="Level"><span class="pk-seg-ind"></span>' +
    LESSONS.picker.map((id, j) => '<button class="' + (j === i ? 'on' : '') + '" aria-pressed="' + (j === i) + '">' + esc(LESSONS.levels.find((x) => x.id === id).name) + '</button>').join('') +
    '</div>' +
    WARMUP.widget() + // Q08
    '<button class="pk-btn pk-cta pk-solid pk-press-solid ll-cta" data-act="solve" data-name="solve-button">Solve my cube</button>' +
    '<button class="pk-btn pk-cta pk-glass pk-press ll-cta" data-act="last" data-name="last-layer-button">Just the last layer</button>' +
    handsCard() +
    '<div class="ll-head" role="heading" aria-level="2">Your path</div>' +
    '<div class="ll-grid" data-name="path-widgets">' + L.stages.map((s) => widget(L, s, here)).join('') + '</div>' +
    '<p class="ll-foot" data-name="hold-hint">Touch and hold a stage to see what it does.</p>' +
    SPEED.homeWidget(); // Q07, once there's a starting time (D29, D31)
  Parts.refresh();
}

// LL-002 · Learn: every level as a heading with its widgets (D03); Expert only when switched on (D04, D08)
function drawLearn() {
  const el = $('pgLearn');
  if (!el) return;
  // one Start here on the page: at the level picked on Home, or the next one once that's all seen
  const from = Math.max(0, LESSONS.levels.findIndex((x) => x.id === SET.level()));
  const start = LESSONS.levels.slice(from).map((x) => startHere(x.id)).find(Boolean);
  el.innerHTML =
    '<h1 class="pk-large-title ll-title" data-name="large-title">Learn</h1>' +
    LESSONS.levels
      .filter((L) => !L.expert || SET.showExpert())
      .map((L) => {
        return '<div class="ll-head" role="heading" aria-level="2" data-name="level-heading">' + esc(L.name + ' · ' + L.sub) + '</div><div class="ll-grid" data-level="' + L.id + '">' + L.stages.map((s) => widget(L, s, start)).join('') + '</div>';
      })
      .join('') +
    '<p class="ll-foot" data-name="hold-hint">Touch and hold a stage to see what it does.</p>';
}

function showTab(key) {
  U.tab = TABS.some((t) => t.key === key) ? key : 'home';
  TABS.forEach((t) => ($(t.page).hidden = t.key !== U.tab));
  document.querySelectorAll('#dock .pk-tab').forEach((b, i) => {
    const on = TABS[i].key === U.tab;
    b.classList.toggle('on', on); // the kit has done this for a tapped tab; not for one opened from a page (openSet)
    if (on) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
  Parts.refresh();
}

// Full OLL and Full PLL (D53): the Algorithms tab at that set, with the focus on its title for a keyboard or VoiceOver
function openSet(id) {
  LIBRARY.showSet(id);
  showTab('algs');
  const h = $('pgAlgs').querySelector('h1');
  h.tabIndex = -1;
  h.focus({ preventScroll: true });
}

// every tab again from the saved data, leaving the tab, its scroll and any open page as they are
function redraw() {
  SET.applyFingers();
  SET.applyLetters();
  drawHome();
  drawLearn();
  PRACTISE.draw();
  LIBRARY.draw();
}

// draws everything; safe to call again (after first open, a pull to refresh, or a change in Settings)
function render() {
  const app = $('app');
  if (!$('pgHome')) {
    app.innerHTML = '<section class="ll-page" id="pgHome"></section><section class="ll-page" id="pgLearn" hidden></section><section class="ll-page" id="pgPractise" hidden></section><section class="ll-page" id="pgAlgs" hidden></section>';
    SCR.mark($('pgHome'), 'home');
    SCR.mark($('pgLearn'), 'learn');
    SCR.mark($('pgPractise'), 'practise');
    SCR.mark($('pgAlgs'), 'algs');
    app.insertAdjacentHTML('afterend', '<div id="ptr" class="ll-ptr" aria-hidden="true">' + Parts.html.spinner() + '</div>');
    document.body.insertAdjacentHTML(
      'beforeend',
      '<div class="pk-dock ll-dock" id="dock" data-name="tab-bar-dock">' +
        '<nav class="pk-tabbar pk-glass" data-name="tab-bar" aria-label="Tabs"><span class="pk-tab-ind"></span>' +
        TABS.map((t) => '<button class="pk-tab" data-tab="' + t.key + '">' + icon(t.icon) + '<span>' + t.label + '</span></button>').join('') +
        '</nav>' +
        '<button class="pk-btn pk-glass pk-press ll-gear" data-name="settings-button" aria-label="Settings">' + icon('gear', 26) + '</button>' +
        '</div>'
    );
    wire();
    SOLVE.mount();
    HANDS.mount();
    PRACTISE.mount();
    WARMUP.mount();
    SPEED.mount();
    LIBRARY.mount();
  }
  redraw();
  showTab(U.tab);
  if (!SET.start() && !document.querySelector('[data-screen="LL-005"]')) firstOpen(false);
}

// LL-006 · Widget explanation: the kit's popover (44), opened by the kit's hold (46, timing.hold 700 ms, D11)
function explain(el) {
  const f = el.dataset.act === 'warm' ? { s: { text: WARMUP.TEXT } } : el.dataset.act === 'test' ? { s: { text: SPEED.TEXT } } : el._next ? { s: el._next } : el.dataset.set ? { s: PRACTISE.setOf(el.dataset.set) } : stageOf(el.dataset.stage);
  if (!f || !f.s) return null;
  const p = Parts.popover(el, '<p class="ll-explain" data-name="explanation-text">' + esc(f.s.text) + '</p>', { name: 'LL-006 · Widget explanation' });
  if (p && p.el) {
    SCR.mark(p.el, 'explain');
    A11Y.popover(p, 'What it does', el);
  }
  return p;
}

function wire() {
  const app = $('app');
  app.addEventListener('pk:hold', (ev) => {
    const el = ev.target.closest('.ll-widget, .ll-wide-widget');
    if (el) explain(el);
  });
  app.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-act], .ll-widget');
    if (!b) return;
    if (b.dataset.act === 'solve') return SOLVE.openEnter();
    if (b.dataset.act === 'last') return SOLVE.openLast();
    if (b.dataset.act === 'hands') return HANDS.open();
    if (b.dataset.act === 'hands-close') return SET.closeHandsCard();
    // a hold that just opened the explanation isn't also a tap (as in prototype 1.3)
    if (b._pkHeld && performance.now() - b._pkHeld < 900) return;
    if (b.dataset.act === 'warm') return WARMUP.open();
    if (b.dataset.act === 'test') return SPEED.open();
    if (b.dataset.set) return PRACTISE.open(b.dataset.set);
    const f = stageOf(b.dataset.stage);
    if (!f) return;
    if (f.s.set) openSet(f.s.set);
    else if (isSoon(f.L, f.s)) Parts.toast(SOON.later);
    else SOLVE.openLesson(f.s.id);
  });
  app.addEventListener('keydown', (ev) => {
    const w = ev.target.closest && ev.target.closest('.ll-widget, .ll-wide-widget');
    if (w && (ev.key === 'Enter' || ev.key === ' ')) {
      ev.preventDefault();
      w.click();
    }
  });
  // D13 the level picker: saved, and Your path follows it
  app.addEventListener('pk:change', (ev) => {
    if (!ev.target.closest('.ll-levels')) return;
    SET.put('level', LESSONS.picker[ev.detail.index]);
    drawHome();
    LIBRARY.draw();
  });
  const dock = $('dock');
  dock.querySelector('.pk-tabbar').addEventListener('pk:change', (ev) => showTab(TABS[ev.detail.index].key));
  dock.querySelector('.ll-gear').addEventListener('click', openSettings);
  pullToRefresh();
  // left open overnight, the warm-up widget would still say Done today: redraw it when the app comes back on a new day
  let day = dayOf();
  const sync = () => {
    if (!syncData()) return;
    redraw();
    SCR.label();
  };
  // another tab saved something (Q12). A tab that was asleep can miss the event, so it looks again when it's shown
  window.addEventListener('storage', (e) => e.key === STORE.KEY && sync());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    sync();
    if (day === dayOf()) return;
    day = dayOf();
    drawHome();
    PRACTISE.draw();
    WARMUP.newDay();
  });
}

/* Pull to refresh (every tab): pulled down from the top past REACH, it re-reads the saved data and redraws, and
   opens a newer version if one is waiting (the offline helper saves it first, sw.js). The spinner follows the finger
   at once (rubber band: MOTION.rubber) and its spokes fill in as it's pulled. Not while an overlay is open. */
const PTR = { REACH: 70, MAX: 110 };
function pullToRefresh() {
  const ptr = $('ptr');
  let y0 = null,
    pull = 0;
  const set = (d) => {
    pull = d;
    ptr.style.setProperty('--ll-pull', d.toFixed(1) + 'px');
    ptr.style.setProperty('--ll-fill', Math.min(1, d / PTR.REACH).toFixed(2));
    ptr.classList.toggle('ll-ready', d >= PTR.REACH);
  };
  document.addEventListener(
    'touchstart',
    (e) => {
      y0 = e.touches.length === 1 && window.scrollY <= 0 && !Parts.open && e.target.closest('#app') ? e.touches[0].clientY : null;
    },
    { passive: true }
  );
  document.addEventListener(
    'touchmove',
    (e) => {
      if (y0 === null) return;
      const dy = e.touches[0].clientY - y0;
      if (dy <= 0 || window.scrollY > 0) return set(0);
      set(MOTION.rubber(dy, PTR.MAX));
    },
    { passive: true }
  );
  // iOS took the finger (a call, a system gesture): let the spinner go, and don't refresh
  document.addEventListener('touchcancel', () => {
    if (y0 === null) return;
    y0 = null;
    set(0);
  });
  document.addEventListener('touchend', () => {
    if (y0 === null) return;
    y0 = null;
    const go = pull >= PTR.REACH;
    set(0);
    if (go) refresh();
  });
}
// re-read the saved data, redraw, and open a newer version if there is one
async function refresh() {
  await loadData();
  render();
  try {
    const r = await fetch('./?check=' + Date.now(), { cache: 'no-store' });
    const m = /APP_VERSION='([\d.]+)'/.exec(await r.text());
    if (m && newer(m[1], APP_VERSION)) location.reload();
  } catch (e) {}
}
// is version a newer than b (major.minor.patch)?
function newer(a, b) {
  const x = a.split('.').map(Number),
    y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}
