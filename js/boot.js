/* Lastlayer · boot.js (0.1.0, Q01; after Suki's boot.js)
   Starts the app: loads saved data behind the launch screen, draws Home, then lets the launch screen go.
   Always the last file.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */

// the launch screen goes as soon as the data is in, with no minimum time, and fades over the kit's --dur-fade (200 ms,
// 100 ms with Reduce Motion). It never stays longer than CAP.
const BOOT = { t0: performance.now(), CAP: 2500 };
let SW_STATE = 'Checking…';
async function boot() {
  const loading = loadData().catch(() => {});
  await Promise.race([loading, new Promise((r) => setTimeout(r, BOOT.CAP))]);
  render();
  SCR.label(); // Show screen IDs, if it's on
  const s = $('splash'),
    k = MOTION.speed();
  if (s && k === 0) s.remove();
  else if (s) {
    s.classList.add('out');
    setTimeout(() => s.remove(), ((MOTION.reduced() ? 100 : 200) + 20) * k);
  }
  registerSW();
  // Q02: the scramble worker gets cubejs ready a moment after opening, so it never competes with the launch
  setTimeout(SCRAMBLE.start, 1500);
}

function registerSW() {
  const show = (t) => (SW_STATE = t);
  const local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (!('serviceWorker' in navigator) || !(location.protocol === 'https:' || local)) return show('Not available here');
  navigator.serviceWorker
    .register('sw.js')
    .then((reg) => {
      show(navigator.serviceWorker.controller || reg.active ? 'Ready' : 'Getting ready…');
      navigator.serviceWorker.ready.then(() => show('Ready'));
    })
    .catch(() => show('Not available right now'));
}
boot();
