/* Lastlayer · helpers.js (0.1.0, Q01; the first helpers of Suki's helpers.js)
   Small helpers and the on-screen state (U).
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// the on-screen state: which tab is open ('home' = Solve, LL-001, 'learn', LL-002, or 'practise', LL-010)
const U = { tab: 'home' };
