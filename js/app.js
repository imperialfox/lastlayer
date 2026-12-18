/* Lastlayer · app.js (0.1.0, Q01)
   Draws the app into #app. At 0.1.0 that's only an empty Home, so the launch screen, offline support, saved data and
   the tests have something to stand on. Home's real contents (LL-001) arrive with Q04, and it then gets its ID.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
function render() {
  const app = $('app');
  // D01: Home has no date line and no large title, so its heading is for VoiceOver only
  app.innerHTML =
    '<section class="home-empty">' +
    '<h1 class="sr-only">Lastlayer</h1>' +
    '<p class="lede">Lastlayer is being set up.</p>' +
    '<p class="sub">Lessons, your cube and the speed test arrive in the next versions.</p>' +
    '<p class="ver">Version ' + esc(APP_VERSION) + ' · ' + esc(RELEASE_DATE) + '</p>' +
    '</section>';
}
