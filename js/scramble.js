/* Lastlayer · scramble.js (0.2.0, Q02)
   Scrambles for the speed test (Q07) and anything else that needs a mixed-up cube.
   Plain script (not a module): files share one global scope and load in the order listed in index.html.

   - SCRAMBLE.get() answers at once with { moves, from }. from is 'cubejs' for a random-state scramble made by the
     worker (every position equally likely, as in competitions), or 'random' for the stand-in below.
   - The worker (js/scramble.worker.js) starts when SCRAMBLE.start is called, gets cubejs ready (a second or two of work),
     and keeps a few scrambles waiting so get() never waits. Nothing starts it at launch (0.6.1): only the speed test (Q07)
     needs fair scrambles, so its page starts it (SPEED, speed.js). Lessons use random() for their sample cubes.
   - Until it's ready, or if it can't start, get() gives 25 random moves with no face turned twice running and no move
     cancelled by the one after next (R L R' can't happen). That needs nothing loaded, so it works offline from the start. */
const SCRAMBLE = (() => {
  const KEEP = 3;
  const pool = [];
  let worker = null,
    state = 'idle', // idle → starting → ready, or failed
    asked = 0,
    waiters = [];

  function start() {
    if (worker || state === 'failed') return;
    if (typeof Worker === 'undefined') return (state = 'failed');
    try {
      worker = new Worker('js/scramble.worker.js?v=' + APP_VERSION);
    } catch (e) {
      return (state = 'failed');
    }
    state = 'starting';
    worker.onmessage = (e) => {
      const d = e.data || {};
      if (d.type === 'ready') {
        state = 'ready';
        top();
      } else if (d.type === 'scramble') {
        asked--;
        if (typeof d.moves === 'string' && d.moves.trim()) pool.push(d.moves.trim());
        const w = waiters;
        waiters = [];
        w.forEach((r) => r());
        top();
      } else if (d.type === 'failed') stop();
    };
    worker.onerror = (e) => {
      if (e && e.preventDefault) e.preventDefault(); // the stand-in takes over, so it isn't an error on the page
      stop();
    };
  }
  function stop() {
    state = 'failed';
    if (worker) worker.terminate();
    worker = null;
    const w = waiters;
    waiters = [];
    w.forEach((r) => r());
  }
  // keep KEEP scrambles waiting
  function top() {
    while (state === 'ready' && pool.length + asked < KEEP) {
      asked++;
      worker.postMessage({ type: 'scramble' });
    }
  }

  // 25 random face turns, never the same face twice running, and never a third turn on an axis the last two shared
  function random(len) {
    const faces = 'URFDLB',
      axis = { U: 0, D: 0, R: 1, L: 1, F: 2, B: 2 },
      out = [];
    while (out.length < (len || 25)) {
      const f = faces[(Math.random() * 6) | 0];
      const a = out[out.length - 1],
        b = out[out.length - 2];
      if (a && a[0] === f) continue;
      if (a && b && axis[a[0]] === axis[f] && axis[b[0]] === axis[f]) continue;
      out.push(f + ['', "'", '2'][(Math.random() * 3) | 0]);
    }
    return out.join(' ');
  }

  function get() {
    const moves = pool.shift();
    top();
    return moves ? { moves, from: 'cubejs' } : { moves: random(), from: 'random' };
  }
  // waits (up to ms) for a cubejs scramble, for screens that would rather wait a moment than use the stand-in
  function next(ms) {
    if (pool.length || state === 'failed' || state === 'idle') return Promise.resolve(get());
    return new Promise((res) => {
      const t = setTimeout(done, ms == null ? 3000 : ms);
      function done() {
        clearTimeout(t);
        waiters = waiters.filter((w) => w !== done);
        res(get());
      }
      waiters.push(done);
    });
  }

  return { start, get, next, random, state: () => state, waiting: () => pool.length };
})();
