/* Lastlayer · storage.js (0.1.0, Q01; the same rules as Suki's storage.js, on localStorage)
   Saved data: loading, checking and saving it. Everything stays on this device.
   - One localStorage key, 'lastlayer', that never changes name. A new data format is a migration in MIGRATE, never a
     new key. MAINTAINING.md › Saved data lists every key and record type.
   - Device-only keys beside it, never in backups: 'lastlayer:motion' and 'lastlayer:reduceMotion' (motion.js), and
     'lastlayer:unreadable' (a copy of data that couldn't be read, kept before anything saves over it).
   - Every record is checked on load, one by one: a bad record is dropped, never the whole set. Unknown fields are kept
     through every load and save, so a newer version's data survives in an older one.
   Record types (filled by later queue items; empty at 0.1.0):
     settings  {…}: starting point, level, Show Expert, look and splits defaults (Q04, Q07)
     seen      [{ id, date }]: stages and cases marked Seen (Q05, Q06)
     tests     [{ id, date, level, finished, solves: [{ ms, scramble, splits? }] }]: speed tests (Q07, speed.js)
     warmups   [{ date }]: days a warm-up was done, one each (Q08); today's set is settings.warmup
     marks     [{ id, mark, date }]: a case marked 'learning' or 'know' on its page (Q11, cases.js); no record = not started
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
const STORE = { KEY: 'lastlayer', UNREADABLE: 'lastlayer:unreadable', FORMAT: 1 };

// the checks for each record type: a function that says whether one record is good
const CHECK = {
  seen: (r) => !!r && typeof r === 'object' && typeof r.id === 'string' && r.id !== '' && typeof r.date === 'string',
  tests: (r) => !!r && typeof r === 'object' && typeof r.id === 'string' && typeof r.date === 'string' && Array.isArray(r.solves),
  marks: (r) => !!r && typeof r === 'object' && typeof r.id === 'string' && r.id !== '' && (r.mark === 'learning' || r.mark === 'know'),
  warmups: (r) => !!r && typeof r === 'object' && typeof r.date === 'string',
};
// older formats, oldest first: MIGRATE[n] turns format n into n + 1. None yet
const MIGRATE = {};

const blank = () => ({ format: STORE.FORMAT, settings: {}, seen: [], tests: [], warmups: [], marks: [] });
let D = blank(); // the data in use
let READY = false; // true once loaded: nothing saves before that, so a slow load can never be saved over
let RAW = null; // the saved text this tab last read or wrote (Q12)
let DROPPED = 0; // records dropped on the last load, mentioned at the foot of Settings (LL-003, Q04)

function readRaw() {
  try {
    return localStorage.getItem(STORE.KEY);
  } catch (e) {
    return null;
  }
}

// copy data that couldn't be read somewhere safe, before anything can save over it
function keepUnreadable(raw, why) {
  try {
    localStorage.setItem(STORE.UNREADABLE, JSON.stringify({ at: new Date().toISOString(), version: APP_VERSION, why, raw }));
  } catch (e) {}
}

// check loaded data record by record; returns the cleaned data and how many records were dropped
function clean(o) {
  const out = Object.assign(blank(), o && typeof o === 'object' && !Array.isArray(o) ? o : {});
  let dropped = 0;
  if (!out.settings || typeof out.settings !== 'object' || Array.isArray(out.settings)) {
    out.settings = {};
    dropped++;
  }
  Object.keys(CHECK).forEach((k) => {
    if (!Array.isArray(out[k])) {
      if (o && o[k] !== undefined) dropped++;
      out[k] = [];
      return;
    }
    const good = out[k].filter(CHECK[k]);
    dropped += out[k].length - good.length;
    out[k] = good;
  });
  return { data: out, dropped };
}

function loadData() {
  const raw = readRaw();
  RAW = raw;
  if (raw) {
    let o = null;
    try {
      o = JSON.parse(raw);
    } catch (e) {
      keepUnreadable(raw, 'not JSON');
    }
    if (o && typeof o === 'object' && !Array.isArray(o)) {
      let f = +o.format || 1;
      if (f > STORE.FORMAT) keepUnreadable(raw, 'newer format ' + f); // kept as it is; unknown fields survive below
      while (f < STORE.FORMAT && MIGRATE[f]) o = MIGRATE[f++](o);
      const c = clean(o);
      D = c.data;
      D.format = Math.max(STORE.FORMAT, +o.format || 1);
      DROPPED = c.dropped;
    } else if (o !== null) keepUnreadable(raw, 'not an object');
  }
  READY = true;
  return Promise.resolve(D);
}

// save everything; returns true when saved. Never before loading has finished
function save() {
  if (!READY) return false;
  try {
    const raw = JSON.stringify(D);
    localStorage.setItem(STORE.KEY, raw);
    RAW = raw;
    return true;
  } catch (e) {
    return false; // a full or blocked storage: the caller warns (from Q04, with the kit's toast)
  }
}

// another tab has saved since this one last read or wrote: read it again, so the next save here can't undo it (Q12).
// Returns true when there was something new
function syncData() {
  const raw = READY ? readRaw() : null;
  if (raw === null || raw === RAW) return false;
  loadData();
  return true;
}
