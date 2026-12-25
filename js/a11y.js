/* Lastlayer · a11y.js (0.10.1, Q12)
   What the pinned kit leaves out for a keyboard and VoiceOver, added beside it (the kit is never edited here):
   - Bars (the tab bar and every segmented picker): the kit changes them on a pointer's press only. A click with no press
     before it, from Enter, Space or a screen reader, now picks that button and sends the same pk:change.
   - Focus: a page, sheet or cover takes the focus when it opens, and gives it back to what opened it when it closes,
     also when that has been drawn again meanwhile. Escape closes the top page, as it already closed sheets.
   - Sheets and covers are named, modal dialogs: everything under the newest one is inert (SOLVE.settleInert).
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
const A11Y = (() => {
  const later = (fn) => setTimeout(() => setTimeout(fn, 0), 0); // after solve.js has settled what's inert

  // ---------- finding an element again after its screen has been redrawn ----------
  const KEYS = ['data-name', 'data-stage', 'data-set', 'data-id', 'data-act', 'data-do', 'data-filter', 'data-mv'];
  function selector(el) {
    if (el.id) return '#' + el.id;
    const host = el.closest('[id]');
    if (!host) return null;
    const bar = el.parentElement.closest(BARS);
    if (bar && bar !== host) return selector(bar) + ' > button:nth-of-type(' + ([...bar.querySelectorAll(':scope > button')].indexOf(el) + 1) + ')';
    const own = KEYS.filter((k) => el.hasAttribute(k)).map((k) => '[' + k + '=' + JSON.stringify(el.getAttribute(k)) + ']').join('');
    return own ? '#' + host.id + ' ' + own : null;
  }
  const remember = (el) => (el && el !== document.body ? { el, sel: selector(el) } : null);
  function giveBack(was) {
    const el = was && (was.el.isConnected ? was.el : was.sel && document.querySelector(was.sel));
    if (el && !el.closest('[inert]')) el.focus({ preventScroll: true });
  }

  // ---------- the kit's bars without a pointer ----------
  const BARS = '.pk-tabbar, .pk-seg';
  let pressed = null; // the bar a pointer has just pressed: the kit deals with that one, so its click is left alone
  document.addEventListener('pointerdown', (e) => (pressed = e.target.closest ? e.target.closest(BARS) : null), true);
  const lifted = () => {
    const was = pressed;
    setTimeout(() => pressed === was && (pressed = null), 500);
  };
  document.addEventListener('pointerup', lifted, true);
  document.addEventListener('pointercancel', lifted, true);

  let clicked = null; // what was last clicked: iPhone doesn't focus a tapped button, so the focus can't say
  document.addEventListener(
    'click',
    (e) => {
      const el = e.target.closest && e.target.closest('button, a, [role="button"]');
      clicked = el ? { was: remember(el), at: performance.now() } : null;
    },
    true
  );
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.pk-tabbar > button, .pk-seg > button');
    if (!b) return;
    const bar = b.parentElement;
    if ((e.detail > 0 && pressed === bar) || b.classList.contains('on')) return;
    const i = [...bar.querySelectorAll(':scope > button')].indexOf(b),
      was = remember(b);
    Parts.select(bar, i);
    bar.dispatchEvent(new CustomEvent('pk:change', { bubbles: true, cancelable: true, detail: { index: i, value: b.textContent.trim() } }));
    if (!b.isConnected) giveBack(was);
  });

  // ---------- pages ----------
  const openers = new WeakMap();
  const opener = () => (clicked && performance.now() - clicked.at < 1000 ? clicked.was : remember(document.activeElement));
  function enter(el, by) {
    openers.set(el, by ? remember(by) : opener());
    el.tabIndex = -1;
    later(() => {
      if (el.isConnected && !el.closest('[inert]') && !el.contains(document.activeElement)) el.focus({ preventScroll: true });
    });
  }
  function leave(el) {
    later(() => {
      const at = document.activeElement;
      if (at && at !== document.body && !el.contains(at)) return; // something else has taken it already
      giveBack(openers.get(el));
    });
  }
  const isPage = (el) => el.classList && el.classList.contains('ll-push');
  document.addEventListener('pk:push', (e) => {
    if (!isPage(e.target)) return;
    const s = REGISTER.screens.find((x) => x.id === e.target.dataset.screen);
    e.target.setAttribute('role', 'region');
    if (s) e.target.setAttribute('aria-label', s.name);
    enter(e.target);
  });
  document.addEventListener('pk:pop', (e) => isPage(e.target) && leave(e.target));
  // in the capture phase, so Parts.open still counts a sheet that this same press is about to close
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Escape' || Parts.open || !$('llTimer') || !$('llTimer').hidden) return;
      const pg = [...document.querySelectorAll('.pk-push.pk-on')].pop();
      if (pg) pg.querySelector('[data-pop]').click();
    },
    true
  );

  // ---------- sheets, covers and the explanation ----------
  const dialogs = () => [...document.querySelectorAll('#layer [role="dialog"][aria-modal="true"]:not(.pk-leaving)')];
  function settle() {
    SOLVE.settleInert();
    dialogs().forEach((d, i, all) => (d.inert = i < all.length - 1));
  }
  document.addEventListener('pk:open', (e) => {
    const el = e.target;
    if (!el.matches || !el.matches('[role="dialog"]')) return;
    const t = el.querySelector('.pk-sheet-title, h1');
    el.setAttribute('aria-modal', 'true');
    if (t) el.setAttribute('aria-label', t.textContent);
    enter(el);
    settle();
  });
  document.addEventListener('pk:close', (e) => {
    if (!e.target.matches || !e.target.matches('[role="dialog"]')) return;
    settle();
    leave(e.target);
  });
  // the kit's popover says nothing when it closes, so its close is wrapped
  function popover(p, label, anchor) {
    p.el.setAttribute('role', 'dialog');
    p.el.setAttribute('aria-label', label);
    enter(p.el, anchor);
    const close = p.close;
    p.close = () => {
      close();
      leave(p.el);
    };
  }

  return { modal: () => dialogs().length > 0, popover };
})();
