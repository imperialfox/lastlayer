/* Lastlayer · scramble.worker.js (0.2.0, Q02)
   Makes random-state scrambles away from the page, so the few seconds cubejs needs to get ready never hold up a tap.
   js/scramble.js starts it after the app has opened. It loads the pinned cubejs 1.3.2 (vendor/cubejs, never edited)
   with the same ?v= as this file, so the offline copy holds the matching pair. */
const V = self.location.search;
try {
  importScripts('../vendor/cubejs/cube.js' + V, '../vendor/cubejs/solve.js' + V);
  Cube.initSolver();
  self.postMessage({ type: 'ready' });
} catch (e) {
  self.postMessage({ type: 'failed', why: String((e && e.message) || e) });
}
self.onmessage = (e) => {
  if (e.data && e.data.type === 'scramble') {
    try {
      self.postMessage({ type: 'scramble', moves: Cube.scramble() });
    } catch (err) {
      self.postMessage({ type: 'failed', why: String((err && err.message) || err) });
    }
  }
};
