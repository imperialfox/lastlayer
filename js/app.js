/* Lastlayer · app.js (0.4.0, Q04; the empty Home of 0.1.0 replaced)
   Draws the app into #app: the Solve tab (LL-001, Home) and the Learn tab (LL-002), the tab bar with the Settings gear
   (D09), widget explanations on hold (LL-006, D11), and pull to refresh. Settings and first open are in settings.js,
   the words and pictures in content.js. Every part is a parts kit part (D07, D20); nothing here writes a timing.
   Screens not built yet keep their buttons and say when they arrive (Q04 default): Enter your cube and Just the last
   layer and the lessons (Q05). The Practise tab arrives with Q06, the warm-up widget with Q08, Your time with Q07.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */

// plain line icons (from prototype 1.3)
const ICON = {
  cube: 'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5',
  book: 'M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4V4zM5 16a4 4 0 0 1 4-4h10',
  gear: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 13.5l1.6 1.2-2 3.4-1.9-.7a7.6 7.6 0 0 1-2 1.2L14.8 21h-4l-.4-2.4a7.6 7.6 0 0 1-2-1.2l-1.9.7-2-3.4 1.6-1.2a7.6 7.6 0 0 1 0-2.6L4.5 9.7l2-3.4 1.9.7a7.6 7.6 0 0 1 2-1.2L10.8 3h4l.4 2.4a7.6 7.6 0 0 1 2 1.2l1.9-.7 2 3.4-1.6 1.2a7.6 7.6 0 0 1 0 2.6z',
};
const icon = (n, s) =>
  '<svg width="' + (s || 24) + '" height="' + (s || 24) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICON[n] + '"/></svg>';

// a small 3 × 3 face picture from 9 colour letters (content.js)
const FACE_COL = { W: 'w', Y: 'y', G: 'g', B: 'b', R: 'r', O: 'o' };
const facePic = (pic) => '<span class="ll-face" aria-hidden="true">' + [...pic].map((k) => '<i class="ll-c-' + (FACE_COL[k] || 'n') + '"></i>').join('') + '</span>';

const TABS = [
  { key: 'home', label: 'Solve', icon: 'cube' },
  { key: 'learn', label: 'Learn', icon: 'book' },
];
const SOON = {
  solve: 'Entering your cube arrives in the next version.',
  last: 'Just the last layer arrives in the next version.',
  lesson: 'Lessons for this stage arrive in the next version.',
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
  const from = level === 'foundation' && st === 'last-layer' ? 3 : 0;
  const seen = seenIds();
  const s = L.stages.slice(from).find((x) => !seen.has(x.id));
  return s ? s.id : null;
}

function widget(L, s, here) {
  const sub = L.soon ? 'Coming in a later version' : seenIds().has(s.id) ? 'Seen' : s.id === here ? 'Start here' : s.count || '–';
  return (
    '<div class="pk-row pk-tap pk-hold ll-widget' + (s.id === here ? ' ll-here' : '') + '" role="button" tabindex="0" data-stage="' + s.id + '" data-name="stage-widget" aria-label="' + esc(s.name + ', ' + sub) + '">' +
    facePic(s.pic) +
    '<span class="ll-wname">' + esc(s.name) + '</span><span class="ll-wsub">' + esc(sub) + '</span></div>'
  );
}
const stageOf = (id) => {
  for (const L of LESSONS.levels) for (const s of L.stages) if (s.id === id) return { L, s };
  return null;
};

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
    '<button class="pk-btn pk-cta pk-solid pk-press-solid ll-cta" data-act="solve" data-name="solve-button">Solve my cube</button>' +
    '<button class="pk-btn pk-cta pk-glass pk-press ll-cta" data-act="last" data-name="last-layer-button">Just the last layer</button>' +
    '<div class="ll-head">Your path</div>' +
    '<div class="ll-grid" data-name="path-widgets">' + L.stages.map((s) => widget(L, s, here)).join('') + '</div>' +
    '<p class="ll-foot" data-name="hold-hint">Touch and hold a stage to see what it does.</p>';
  Parts.refresh();
}

// LL-002 · Learn: every level as a heading with its widgets (D03); Expert only when switched on (D04, D08)
function drawLearn() {
  const el = $('pgLearn');
  if (!el) return;
  el.innerHTML =
    '<h1 class="pk-large-title ll-title" data-name="large-title">Learn</h1>' +
    LESSONS.levels
      .filter((L) => !L.expert || SET.showExpert())
      .map((L) => {
        const here = startHere(L.id);
        return '<div class="ll-head" data-name="level-heading">' + esc(L.name + ' · ' + L.sub) + '</div><div class="ll-grid" data-level="' + L.id + '">' + L.stages.map((s) => widget(L, s, here)).join('') + '</div>';
      })
      .join('');
}

function showTab(key) {
  U.tab = TABS.some((t) => t.key === key) ? key : 'home';
  TABS.forEach((t) => ($(t.key === 'home' ? 'pgHome' : 'pgLearn').hidden = t.key !== U.tab));
  window.scrollTo(0, 0);
  Parts.refresh();
}

// draws everything; safe to call again (after first open, a pull to refresh, or a change in Settings)
function render() {
  const app = $('app');
  if (!$('pgHome')) {
    app.innerHTML = '<section class="ll-page" id="pgHome"></section><section class="ll-page" id="pgLearn" hidden></section>';
    SCR.mark($('pgHome'), 'home');
    SCR.mark($('pgLearn'), 'learn');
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
  }
  drawHome();
  drawLearn();
  document.querySelectorAll('#dock .pk-tab').forEach((b, i) => b.classList.toggle('on', TABS[i].key === U.tab));
  showTab(U.tab);
  if (!SET.start() && !document.querySelector('[data-screen="LL-005"]')) firstOpen(false);
}

// LL-006 · Widget explanation: the kit's popover (44), opened by the kit's hold (46, timing.hold 700 ms, D11)
function explain(el) {
  const f = stageOf(el.dataset.stage);
  if (!f) return null;
  const p = Parts.popover(el, '<p class="ll-explain" data-name="explanation-text">' + esc(f.s.text) + '</p>', { name: 'LL-006 · Widget explanation' });
  if (p && p.el) SCR.mark(p.el, 'explain');
  return p;
}

function wire() {
  const app = $('app');
  app.addEventListener('pk:hold', (ev) => {
    const el = ev.target.closest('.ll-widget');
    if (el) explain(el);
  });
  app.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-act], .ll-widget');
    if (!b) return;
    if (b.dataset.act === 'solve') return Parts.toast(SOON.solve);
    if (b.dataset.act === 'last') return Parts.toast(SOON.last);
    // a hold that just opened the explanation isn't also a tap (as in prototype 1.3)
    if (b._pkHeld && performance.now() - b._pkHeld < 900) return;
    const f = stageOf(b.dataset.stage);
    if (f) Parts.toast(f.L.soon ? SOON.later : SOON.lesson);
  });
  app.addEventListener('keydown', (ev) => {
    const w = ev.target.closest && ev.target.closest('.ll-widget');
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
  });
  const dock = $('dock');
  dock.querySelector('.pk-tabbar').addEventListener('pk:change', (ev) => showTab(TABS[ev.detail.index].key));
  dock.querySelector('.ll-gear').addEventListener('click', openSettings);
  pullToRefresh();
}

/* Pull to refresh (Solve and Learn): pulled down from the top past REACH, it re-reads the saved data and redraws, and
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
