# Handing off work

How Lastlayer work moves between chats and AI models, the same way as Vocal Sessions and Suki.
- [MAINTAINING.md](MAINTAINING.md) covers how the app is built.
- [RENDER_QUEUE.md](RENDER_QUEUE.md) lists the work that's queued.
- This file holds the version 1 plan, each build's handoff and Debrief, and the template.

## How it works

- **The repository is the source of truth.** If a handoff and the code disagree about what's built, the code wins. If they disagree about what Ivan decided, ask him.
- **Name work by its queue ID:** `Q[##] · [Subsystem]: [Feature Name]`. Files are `q##_[subsystem]_[feature]_[type].[ext]`. The CHANGELOG headline ends with the queue ID.
- **Call signs:** Recon investigates, Blueprint plans, **Render** approves the exact named scope (it changes no code), **Build** implements only that scope after Ivan separately says Build, and Debrief says what happened. Mentioning a call sign is not an instruction.
- **One builder per change**, and every build starts in a fresh chat from its handoff.
- **Keep it clean:** no secrets and no private data. This repo is public.

## Choosing checks

- **Documentation only:** check the links and review the diff. No app tests, no version.
- **App work, while building:** `python tests/run.py quick`, or just the files for what you're changing.
- **Before pushing app changes:** the full suite, once. Everything must pass.
- **Saved data changes:** also `test_data.py`, and the rules in [MAINTAINING › Saved data](MAINTAINING.md#saved-data).
- **Releases:** follow [MAINTAINING › Releasing](MAINTAINING.md#releasing).
- **Things only Ivan's phone can tell** (feel, taps with a cube in hand, real timing): list them for him to check.

## Version 1 Blueprint

Agreed 18 Dec 2026 ([the Blueprint doc](https://claude.ai/artifact/AYQVT42jJfAZYx8tPuySLN), private to Ivan). Ivan: "go with the defaults for all".

- **Goal:** an offline Home Screen app that teaches a person to solve the cube themselves, from the stage they're stuck on, up to 2-look CFOP, building the screens agreed in wireframes rounds 1 to 9 and the flow round (D01 to D32), as clicked through in prototype 1.3.
- **In:** first open (D25); Home; Enter your cube and Just the last layer with a square check; the guided step; Learn; Practise (last layer cases); the speed test; the daily warm-up; Settings with backups; offline, light and dark, iPhone, iPad and Mac.
- **Out:** camera scanning, Bluetooth cubes, search, the computer solve, reminders and streaks, lessons beyond 2-look, other methods.
- **Decisions (all defaults):** 1a Foundation and Intermediate in full; 2a Lastlayer's own teaching solver, cubejs only for scrambles; 3 suggestion by share of the solve (cross about 15%, F2L 50%, OLL 15%, PLL 20%) with splits, else the first unseen stage of the level; 4a the grown file layout; 5 parts kit 1.4.0 pinned; 6 the README purpose line.
- **Planned screen IDs**, in build order: LL-001 Solve (Home), LL-002 Learn, LL-003 Settings, LL-004 Levels, LL-005 First open, LL-006 Widget explanation (Q04); LL-007 Enter your cube, LL-008 Just the last layer, LL-009 Guided step (Q05); LL-010 Practise, LL-011 Practise a case (Q06); LL-012 Speed test, LL-013 Timer, LL-014 Results (Q07); LL-015 Daily warm-up (Q08).
- **Planned flows:** F-01 First solve help, F-02 Stuck on the last layer, F-03 Speed test, F-04 Daily warm-up, F-05 Practise a case.
- **Done when (version 1):** a new person can open the app offline, answer the first question, tap in a real cube and be walked to a solved cube; a "stuck on the last layer" person reaches the guided step in two taps; a speed test gives an average of 5 and a suggestion; the warm-up runs three cases; and every check passes on GitHub.

## Q01 · Setup: Repo and docs

> **Render:** 18 Dec 2026, 14:32 · Ivan: "redner q1" · scope: the repo setup as listed in the Blueprint (skeleton, docs, empty register, tests runner and GitHub run, Pages-ready offline shell, parts kit 1.4.0 and cubejs 1.3.2 pinned), built by copying Suki's foundations (Ivan chose "Copy from Suki now" on 18 Dec 2026). No features.
> **Build:** 18 Dec 2026, 15:13 · Ivan: "build q1 and okay for first coomit to main" · shipped as 0.1.0.

**Builder:** Claude · **Repo:** imperialfox/lastlayer, empty before this · **Needs:** nothing · **Effort guessed:** Light to medium

**Done when:** the app opens to its launch screen and an empty Home, works offline after one visit, keeps its saved data by the rules in MAINTAINING, and the test suite passes on GitHub in Chromium and WebKit.

### Debrief

- **How it was built:** one commit straight to `main` with only the README and licence (Ivan's OK), so the rest could go in as a pull request. Copied from Suki 2.42: the head tags and launch screen, `sw.js`, `motion.js` (without Smart add's fold), the boot order, the storage rules (on one localStorage key instead of Suki's IndexedDB, per the Blueprint), the test harness and runner, the GitHub run, `tools/release.py` and `tools/splash.py`. From Vocal Sessions: the handoff template and the Render approval skill.
- **Within scope:** the register lives in `js/register.js`, as in Suki and Vocal Sessions, rather than the `screens.json` the Blueprint named, so the app can stamp IDs without loading a file. The icon is a placeholder: a 3 × 3 face with a yellow top row.
- **Screens changed:** none (the empty Home has no ID; LL-001 arrives with Q04).
- **Tests:** release, parts, screens, data, offline and layout, in Chromium and WebKit on GitHub.
- **For your iPhone:** once Pages is on, open the site in Safari, add it to the Home Screen, check the icon and launch screen in light and dark, then open it in flight mode.
- **Left for later:** Settings shows the version from Q04; pull to refresh arrives with Q04's gestures; backups with Q09.

## Q02 · Cube: Model and check

> **Render:** 18 Dec 2026, 15:44 · Ivan: "render q2" · scope: exactly as below, from the version 1 Blueprint. No screens.
> **Build:** 18 Dec 2026, 15:47 · Ivan: "build q2" · shipped as 0.2.0.

**Builder:** Claude · **Repo:** imperialfox/lastlayer, `main` at 0.1.0 · **Needs:** Q01 (shipped as 0.1.0) · **Effort guessed:** Medium · **Version:** 0.2.0

**Goal:** a cube the app can trust, so the solver (Q03) and every screen after it stand on tested ground.

**Agreed:**
1. `js/cube.js`: a 54-sticker cube model with standard notation: face turns (R, U', F2 …), wide moves (r, Rw), slices (M, E, S) and rotations (x, y, z); parsing and printing move strings; applying, inverting and simplifying a sequence; solved-state and per-stage goal checks for the stages the solver needs.
2. `js/check.js`: checks a tapped-in cube (54 squares, and the 21-square last layer view): 9 of each colour, every edge and corner a real piece, twists, flips and swaps possible. When it isn't, it names the square that looks wrong, in words a person can act on.
3. Scrambles: `vendor/cubejs` loaded in a web worker after the first open, giving `Cube.scramble()` random-state scrambles; until it's ready, a 25-move random scramble with no repeated or cancelling faces.

**Out of scope:** any screen or change to Home; the solver (Q03); saving anything.

**Done when:** every move and its inverse returns to solved; 1,000 random sequences match cubejs's own model; every impossible-cube case (wrong colour count, flipped edge, twisted corner, swapped pair, a piece that can't exist) names a square; scrambles arrive from the worker and the fallback works offline.

**Checks:** quick tests while building, a new `tests/test_cube.py`, the full suite once before pushing.

### Debrief

- **How it was built:** `js/cube.js` (`CUBE`) works every move out from where each square sits in space, so the 18 move letters share one rule and can't disagree; it matches cubejs on 1,000 random sequences in the tests. `js/check.js` is `CUBE_CHECK`, because `storage.js` already uses the name `CHECK`. `js/scramble.js` and `js/scramble.worker.js` run cubejs in a worker started 1.5 s after opening (it takes about 2 s to get ready) and keep three scrambles waiting.
- **Within scope:** the check names the square by trying single changes and swaps and keeping the one that leaves the most pieces in place, so a nearly solved cube points at the square really at fault. Flips, twists and swaps on a scrambled cube can't be pinned to one piece, so it names the likeliest and says to check that piece. The 21-square view takes the front centre's colour (green unless the screen says otherwise). To keep the worker and cubejs offline, `index.html` lists them as `prefetch` links, and `sw.js` and `tools/release.py` now include `vendor/` files.
- **Screens changed:** none.
- **Tests:** new `test_cube.py`; `test_offline.py` also checks scrambles come from the worker with no connection. Full suite in Chromium locally; WebKit on GitHub.
- **For your iPhone:** nothing to see yet. Once Pages is on, open the app once online, then in flight mode, to make sure it still opens.
- **Left for later:** Q03 builds the teaching solver on `CUBE.goals`; Q05 shows the check's square on the cube.

## Q03 · Solver: Teaching solver

> **Render:** 19 Dec 2026, 19:27 · Ivan: "Render q3" · scope: exactly as below, from the version 1 Blueprint (decision 2a). No screens.
> **Build:** 19 Dec 2026, 19:28 · Ivan: "Build q3 when done" · shipped as 0.3.0.

**Builder:** Claude · **Repo:** imperialfox/lastlayer, `main` at 0.2.0 · **Needs:** Q02 (shipped as 0.2.0) · **Effort guessed:** Heavy · **Version:** 0.3.0

**Goal:** a solver that solves the way a person is taught, so every guided step the app shows is one a person can follow and is never wrong.

**Agreed:**
1. `js/solver.js`: works stage by stage on a copy of the cube and returns each stage with its moves and a one-line explanation in formal, Apple-style wording with no "Why" label (D12). It spots stages already solved and starts at the first unsolved one (`CUBE.firstUnsolved`).
   - **Foundation:** white cross, white corners, middle layer edges, then the last layer in four parts: yellow cross, line up edges, place corners, twist corners.
   - **Intermediate:** cross by a short search (at most 8 moves), F2L pairs from a case table, 2-look OLL (9 cases), 2-look PLL (6 cases).
2. `js/algs.js`: Lastlayer's own algorithm list, written by us, not copied from a site (recon risk 4), with each case's name and the algorithm the lessons teach.
3. cubejs stays for scrambles only.

**Out of scope:** any screen or change to Home; the fewest-moves "computer solve"; Full OLL and Full PLL; saving anything.

**Done when:** 2,000 random cubes are solved by both levels; every stage ends in its goal state (`CUBE.goals`) and every move is legal; every algorithm in `js/algs.js` solves its case.

**Checks:** quick tests while building, a new `tests/test_solver.py`, the full suite once before pushing.

### Debrief

- **How it was built:** `js/solver.js` (`SOLVER`) runs each level's stages in `CUBE.STAGES` order on a copy of the cube, one procedure per stage, and checks each stage's goal before returning it. The crosses use distance tables over the four white edges; F2L uses a case table; the last layer tries each algorithm from each turn of the top and keeps the shortest that works, so recognition can't be wrong. `js/algs.js` (`ALGS`) holds every sequence.
- **Within scope:** the F2L table's 41 algorithms were worked out by `tools/f2l.js`, a search in R, U and F that prefers moves that are easy to do, so the list is our own. Steps that repeat a sequence say which and how often (`alg`, `times`), and steps from the list carry their case id, for the guided step and Practise. The solver refuses impossible cubes with the square check's answer. Whole-cube turns are y only, after one x or z to put white underneath.
- **Screens changed:** none.
- **Tests:** new `test_solver.py` (2,000 random cubes at each level, about 160 moves for Foundation and 80 for Intermediate, the planned cross never over 8). Full suite in Chromium locally; WebKit on GitHub.
- **For your iPhone:** nothing to see yet.
- **Left for later:** Q05 shows the steps on the 3D cube; Q06 and Q08 draw their cases from `ALGS.oll` and `ALGS.pll`. Algorithm choices are worth a look by a person who solves: any can be swapped for a favourite without touching the solver.

## Q04 · Screens: Home, Learn, Settings

> **Render:** 19 Dec 2026, 19:56 · Ivan: "Render q4 and once rendered , build" · scope: exactly as below, from the version 1 Blueprint and prototype 1.3 (screens A, E, G and the Settings sheet).
> **Build:** 19 Dec 2026, 19:56 · Ivan, same message · shipped as 0.4.0.

**Builder:** Claude · **Repo:** imperialfox/lastlayer, `main` at 0.3.0 · **Needs:** Q01 (shipped as 0.1.0) · **Effort guessed:** Medium · **Version:** 0.4.0

**Goal:** the app's first real screens, so a new person can open it, say where they are, and find their path.

**Agreed:**
1. **LL-001 · Solve (Home)**, in the order of D31: the level picker (D13: Foundation, Intermediate, Advanced, saved), Solve my cube (solid, boxy, D23), Just the last layer (glass), the "Your path" widgets for the picked level, two per row (D02), each with its goal picture, name and "Seen", a case count or a dash, and the hold hint. No date line or large title (D01).
2. **LL-002 · Learn**: the large title, then Foundation · Beginner method, Intermediate · CFOP, 2-look and Advanced · Full CFOP, each a 2 × 2 grid of widgets (D03, D05); Expert · Full mastery only when Show Expert is on (D04, D08). Advanced and Expert widgets say "Coming in a later version" (Blueprint 1a).
3. **LL-003 · Settings**: a sheet from the gear circle to the right of the tab bar (D09), with Where you start (the first open answer, changeable, D25), Levels, and the version and date at the bottom.
4. **LL-004 · Levels**: Settings › Levels, with "Show Expert level", off by default (D04).
5. **LL-005 · First open**: the kit's full-screen cover, "Can you solve a cube?", with Not yet, I get stuck on the last layer and Yes, each with a small cube picture (D25). Shown until answered; the answer is saved and sets the level and where the path starts.
6. **LL-006 · Widget explanation**: holding any stage widget for the kit's 700 ms shows its explanation in the kit's popover, formal and with no "Why" label (D11, D12), using the agreed explanation texts.
7. **The tab bar** (kit part 4, never folding) with the gear circle 8 pt beside it, and pull to refresh on Solve and Learn (re-reads data; loads a newer version if one is waiting).
8. **Saved settings** in `lastlayer › settings`: `start`, `level`, `showExpert`, each checked on load, kept with unknown fields.
9. **Default if unanswered:** controls for screens not built yet stay visible and say when they arrive in a toast: Solve my cube and Just the last layer (Q05), a Foundation or Intermediate widget's lesson (Q05). The Practise tab joins the tab bar with Q06; the warm-up widget with Q08; Your time with Q07. "Yes" on first open sets Intermediate until the speed test (Q07) can follow it.

**Out of scope:** Enter your cube, the guided step and lessons (Q05); Practise (Q06); the speed test and Your time (Q07); the warm-up (Q08); backups and reset (Q09).

**Where to look:** prototype 1.3 (screens A, E, G, the Settings sheet), MAINTAINING › Decisions, Saved data and Screen IDs.

**Risks:** the cover blocking the tests' launch wait; the tab bar and gear at 375 px; old data with odd settings.

**Done when:** a fresh start shows LL-005 and each answer lands on LL-001 with the right level and starting widget; the level picker, Learn and Show Expert are saved through a reload; holding a widget shows its explanation; every screen carries its ID; the full suite passes on GitHub.

**Checks:** quick tests while building, new `tests/test_home.py`, `test_data.py` for the settings, the full suite once before pushing.

### Debrief

- **How it was built:** `js/content.js` (`LESSONS`) holds every level's stages with a permanent id (`foundation.cross` …), goal picture, count and explanation; `js/settings.js` holds the saved settings (`SET`), LL-003, LL-004 and LL-005; `js/app.js` draws LL-001 and LL-002, the tab bar and gear, LL-006 and pull to refresh. Every part is a kit part: segmented control (23), tiles as list rows (35) with the hold (46) and popover (44), sheets (41), the cover (43), switch (21), toast (49), the tab bar (4) and a glass circle (12) for the gear.
- **Within scope:** Settings › Levels is a second sheet over Settings. Where you start opens LL-005 again, closable this time. "Start here" marks the first unseen stage of the picked level from where the answer starts (none on Foundation for "Yes"). The gear is a plain glass circle, not the kit's search circle, which would open the search field. Closing LL-005 without answering on first open asks again next time. Flows F-01 and F-02 take their IDs with Q05, when their steps exist.
- **Screens changed:** LL-001, LL-002, LL-003, LL-004, LL-005, LL-006 (all new).
- **Tests:** new `test_home.py`; `test_layout.py` now checks the main button, tab bar and gear on screen at every size and Learn too. Full suite in Chromium locally; WebKit on GitHub.
- **For your iPhone:** pull down on Solve to update; answer the first question; hold a stage widget (does 0.7 s feel right?); check the tab bar and gear sit well above the home indicator; try Settings › Levels.
- **Left for later:** Q05 makes Solve my cube, Just the last layer and the lessons work, and marks stages Seen.

## Q05 · Solve: Enter cube and guided step

> **Render:** 19 Dec 2026, 20:43 · Ivan: "Render q5" · scope: exactly as below, from the version 1 Blueprint and prototype 1.3 (screens B, C and D).
> **Build:** 19 Dec 2026, 20:43 · Ivan: "Then build q5" · shipped as 0.5.0.

**Builder:** Claude · **Repo:** imperialfox/lastlayer, `main` at 0.4.0 · **Needs:** Q03 (shipped as 0.3.0) and Q04 (shipped as 0.4.0) · **Effort guessed:** Heavy · **Version:** 0.5.0

**Goal:** the heart of the app: tap in your own cube, or just its last layer, and be walked through solving it one step at a time on a 3D cube, the way the lessons teach.

**Purpose check:** this is the "walked to a solved cube" and "guided step in two taps" of the Blueprint's Done when, so it is what gets a person solving on their own.

**Agreed:**
1. **LL-007 · Enter your cube** (prototype B): a pushed page from Solve my cube. One face at a time, in the prototype's order and words (yellow on top and green facing you, then green, orange, blue, red, white), with the "Face 1 of 6" pill, the face's nine large squares (the centre fixed), the six-colour palette (pick a colour, then tap squares), the small unfolded cube showing the faces entered, and Next face; on the last face, Check my cube.
2. **The check** (`CUBE_CHECK.cube`): when the cube can't be right it says why in the check's own words, goes to that face and marks the square (Q02's "Left for later"). When it's right, the teaching solver (Q03) solves it at Home's level and LL-009 opens.
3. **LL-008 · Just the last layer** (prototype C): a pushed page from Just the last layer, 21 squares (the top face and the top row of each side, the yellow centre fixed), the palette and Check my cube (`CUBE_CHECK.lastLayer`, green facing you), then LL-009 from the last layer.
4. **LL-009 · Guided step** (prototype D): a pushed page with the stage pill, one progress bar per move (D22), the 3D cube turning each layer on the kit's `gentle` spring (D20), the moves with the current one picked out, the move in words, the step's one-line explanation (D12), Back and Play as widget tiles (D24), and Next move as the big main button (D06, D16, D17). Tap zones on the whole screen: right half next, left half back, with the kit-only highlight, chevron and nudge (D18, D19, D21). Stages already solved are skipped with the prototype's banner. It walks every step of every stage to a solved cube.
5. **Lessons:** tapping a Foundation or Intermediate widget opens LL-009 on a sample cube for that stage (the stages before it solved), so you watch it first (flow step 2).
6. **Seen:** a stage played through to its end, on your cube or in a lesson, is marked Seen in `lastlayer › seen` with its stage id, so its widget says Seen and "Start here" moves on.
7. **The tab bar** steps aside while a pushed page is open, as in the prototype (the kit's fade).
8. **Register:** LL-007 to LL-009 and flows F-01 First solve help and F-02 Stuck on the last layer.
9. **Default if unanswered:** with Advanced picked on Home, solving uses Intermediate (Advanced isn't taught in version 1). The colours tapped in stay while the app is open but aren't saved.

**Out of scope:** Practise (Q06); the speed test (Q07); the warm-up and its "Show me on the 3D cube" (Q08); camera scanning; turning the 3D cube with a finger; backups (Q09).

**Where to look:** prototype 1.3 (screens B, C, D), MAINTAINING › Cube model and check, Teaching solver, Home, Learn and Settings, Decisions.

**Risks:** a wrong move shown on the 3D cube (the cube must follow `CUBE` exactly, rotations and slices included); tap zones fighting swipe back and the buttons; layout at 375 px with the cube, moves and buttons; old saved `seen` records.

**Done when:** a scrambled cube tapped in face by face is walked to solved at both levels; an impossible cube names and marks its square; a last layer reaches LL-009 in two taps; each stage played to the end is marked Seen and survives a reload; tap zones, Back, Play and Next move agree with the moves on the 3D cube; every screen carries its ID; the full suite passes on GitHub.

**Checks:** quick tests while building, a new `tests/test_solve.py`, `test_data.py` for `seen`, the full suite once before pushing. For Ivan's phone: tapping in a real cube, tap zones with a cube in hand, the speed of the cube's turn.

### Debrief

- **How it was built:** `js/solve.js` (`SOLVE`) holds LL-007, LL-008 and LL-009, the lessons and Seen marks; `js/cube3d.js` (`CUBE3D`) is the 3D cube. The pages are the kit's pushed pages in a fixed `#pages` layer. The 3D cube keeps no model of its own: each turn animates the layer as a group, then repaints from `CUBE.apply`, so it can't show a move CUBE doesn't make. `CUBE.turnOf` (new) gives each move's axis and layers.
- **Within scope:** the small unfolded cube's faces are buttons, so a face already reached can be opened again to fix it. The check's message shows as a banner on the page, with the square ringed. The guided step shows one solver step at a time; at a step's end Next says Next step, Next stage or Done, and Back crosses back into the step before. The pill names the lesson stage and its part (Last layer · 2 of 4), with the solver's stage and step above the cube. A lesson is a random scramble solved up to the stage before it. Seen is marked when a lesson stage's last part ends, on your cube or in a lesson, never for a lesson left part way. Restored the missing Offline heading in MAINTAINING.
- **Screens changed:** LL-001 and LL-002 (buttons and widgets now open pages), LL-007, LL-008, LL-009 (new). Flows F-01 and F-02 registered.
- **Tests:** new `test_solve.py`; `test_home.py` opens the pages instead of the old toasts; `test_layout.py` checks Enter your cube and the guided step at every size. Full suite in Chromium locally; WebKit on GitHub.
- **For your iPhone:** tap in a real scrambled cube (are the hold instructions clear, especially the white face?); follow the guided step with the cube in your hands, using the screen halves; does the turn speed feel right, and is Play's pace comfortable; swipe back from each page; on its side the guided step needs scrolling.
- **Left for later:** Practise (Q06) and the warm-up's "Show me on the 3D cube" (Q08) can open LL-009 with `SOLVE`'s `begin`. Long steps (white corners repeated five times) wrap their moves onto two lines.

## Q06 · Practise: Last layer cases

> **Render:** 23 Dec 2026, 00:20 · Ivan: "lets act on those already planned. im happy with the build order", answering an offer to render and build Practise first · scope: exactly as below, from the version 1 Blueprint and prototype 1.3 (the Practise tab and screen F), with the documented defaults for open details.
> **Build:** 23 Dec 2026, 00:20 · given in the same message · shipped as 0.7.0.

**Builder:** Claude · **Repo:** imperialfox/lastlayer, `main` at 0.6.2 · **Needs:** Q05 (shipped as 0.5.0) · **Effort guessed:** Medium · **Version:** 0.7.0

**Goal:** drill the last layer cases, one at a time, until you know them without help.

**Purpose check:** naming a case and doing its moves from memory is what takes you off the app, so it serves "without looking anything up" directly.

**Agreed:**
1. **LL-010 · Practise**, a third tab after Learn (prototype 1.3): the large title and three set widgets, Beginner last layer (4 parts), 2-look OLL (9 cases) and 2-look PLL (6 cases). Holding one explains it (LL-006). Last layer only (D15).
2. **LL-011 · Practise a case** (screen F), a pushed page: the set's name in the pill, "Which case is this?", the case from above, Show the moves (its name and moves), and Next case as the big main button (D06, D17, D23).
3. **Side stickers**: the picture has the top row of each side round it, so PLL cases can be told apart. Squares that don't matter to the case are grey.
4. **Finger labels** under the moves (D41).
5. **Seen**: a case is marked Seen in `lastlayer › seen` by its permanent id, and the set's widget counts them. No grading.
6. **Defaults used for open details:** the cases of a set come in a mixed order, each once before any repeats, unseen ones first; a case counts as Seen once its moves are shown or you go on to the next; each is drawn as you hold it for its moves.
7. **Register:** LL-010, LL-011 and the flow Practise a case.

**Out of scope:** the warm-up widget and case picking (Q08); times at the top of Practise (Q07); the Algorithms tab (Q11); a mode that asks you to name the case and checks it, "I got lost" and camera scanning; Full OLL and Full PLL.

**Where to look:** prototype 1.3 (the Practise tab, screen F), `js/algs.js`, MAINTAINING › Home, Learn and Settings, Hands and moves, Saved data.

**Risks:** a picture that doesn't match its moves; H and Pi look the same from the top alone; the longest PLL with finger labels on a small iPhone; three tabs and the gear at 375 px.

**Done when:** every case in all three sets shows a picture its moves really solve, and no two in a set look alike; a set runs through every case before repeating; Seen counts survive a reload; both screens carry their IDs; the full suite passes on GitHub.

**Checks:** quick tests while building, a new `tests/test_practise.py`, the full suite once before pushing. For Ivan's phone: reading the pictures with a cube in hand, and the size of the buttons.

### Debrief

- **How it was built:** `js/practise.js` (`PRACTISE`) holds the sets, LL-010 and LL-011. Each picture is worked out from the case's own moves (a solved cube with them undone), so it can't disagree with them, on the same 21-square grid as Just the last layer. Cases come from `ALGS`; the beginner method's four sequences get permanent ids of their own (`beginner-cross` …).
- **Within scope:** side stickers show on every set, not only PLL, because H and Pi look the same from the top alone. The question turns into the case's name when the moves show, so the longest case (17 moves) fits a small iPhone. Next case stays in view, as Next move does (D45). The flow is F-04, because Hands first took F-03; the speed test and warm-up flows take the next numbers. No new decisions.
- **Screens changed:** LL-010 and LL-011 (new), LL-006 (explains sets too), LL-001 and LL-002 (the third tab).
- **Tests:** new `test_practise.py`; `test_layout.py` covers both screens at every size. Full suite in Chromium locally; WebKit on GitHub.
- **For your iPhone:** match a few pictures to a real cube; press Show the moves and Next case with the cube in your hands; hold a set for its explanation; check the three tabs feel easy to hit.
- **Left for later:** set-up moves, to put a case on a solved cube before doing it; the warm-up picks from the cases marked Seen (Q08).

## Q07 · Speed test: Test, timer, results

> **Render:** 23 Dec 2026, 00:20 · Ivan: "lets act on those already planned. im happy with the build order", answering a list whose third item was "Speed test: an average of five solves, so you can see if you're improving" · scope: exactly as below, from the agreed speed test design (22 Nov 2026, D26 to D29; 5 Dec 2026, D31), Blueprint decision 3 and prototype 1.3 (screens H to J and the time widget), with the documented defaults for open details.
> **Build:** 23 Dec 2026, 00:20 · given in the same message · shipped as 0.9.0.

**Builder:** Claude · **Repo:** imperialfox/lastlayer, `main` at 0.8.0 · **Needs:** Q02 and Q04 (shipped as 0.2.0 and 0.4.0) · **Effort guessed:** Medium · **Version:** 0.9.0

**Goal:** find out how fast you are now, then see whether you're improving.

**Purpose check:** Ivan's words: "there should be like a test for how fast you are just now and then you could use that as a base to see if you've improved or not." It's the only part of the app that shows "a little faster each week".

**Agreed:**
1. **LL-012 · Speed test** (screen H), a pushed page: "Solve 1 of 5", a progress bar per solve, a fair scramble in large type, switches for 15 second look (on) and Stage splits (off, D27), and a big Ready.
2. **LL-013 · Timer** (screen I), full screen: the look counts down first, then tap anywhere to start and anywhere to stop (D26). Big digits that don't animate.
3. **LL-014 · Results** (screen J): the average of five with the best and worst left out, all five times with those two in brackets, Start and Now, Suggested next, and Done. Plain numbers, no grades, no celebration.
4. **Your time** widget: at the top of Practise (LL-010) from the start, and at the bottom of Home (LL-001) once there's a starting time (D29, D31). Holding it explains it (LL-006).
5. **Suggested next** (Blueprint decision 3): with splits, the stage furthest above its usual share of a solve (cross 15%, first two layers 50%, OLL 15%, PLL 20%); without, the first unseen stage of your level.
6. **A retest is suggested** on the widget after finishing a level, with no reminders (D28).
7. **"Yes" at first open** goes to the speed test (flow step 4).
8. **Fair scrambles** from the worker (`SCRAMBLE.start()`, which nothing calls at launch since 0.6.1), offline too.
9. **Defaults used for open details:** the first finished test is the starting time; an unfinished test is kept for the rest of the day; the look has no penalties.
10. **Register:** LL-012 to LL-014 and the flow Speed test.

**Out of scope:** a history or chart of tests; resetting the starting time (Q09); penalties and inspection rules from competitions; the Algorithms tab (Q11); "I got lost".

**Where to look:** prototype 1.3 (screens H to J, the time widget), `js/scramble.js`, `js/warmup.js`, MAINTAINING › Saved data.

**Risks:** one tap counting twice, or landing on the button behind the timer; the phone's screen locking mid-solve; losing four solves to a phone call; a long scramble with finger labels on a small iPhone.

**Done when:** five solves give the right average, saved through a reload; a second test shows Start and Now; each suggestion rule picks what it should; the timer can't be started or stopped twice by one tap; scrambles come from the worker; the full suite passes on GitHub.

**Checks:** quick tests while building, a new `tests/test_speed.py`, the full suite once before pushing. For Ivan's phone: a real solve on the timer.

### Debrief

- **How it was built:** `js/speed.js` (`SPEED`) holds the widget, LL-012 to LL-014 and the suggestion rule. The timer starts as the finger lifts and stops as it lands, ignores a second tap straight after another, and never presses the button behind it.
- **Within scope:** Do it again takes back the last time, for a tap by mistake; ✕ leaves the timer without a time. An unfinished test is kept for the day. With splits, Intermediate has a fourth stage (the yellow top), because the agreed rule compares OLL and PLL separately; Foundation has three. "Not yet mastered" in the Blueprint's rule was read as above its usual share, since nothing in the app grades mastery. With every stage seen and no splits, it suggests a last layer set on Practise. Scramble moves have their finger labels too (D41). No new decisions.
- **Screens changed:** LL-012 to LL-014 (new), LL-001 and LL-010 (the widget), LL-005 ("Yes" goes to the speed test), LL-006 (explains both); new flow F-06.
- **Tests:** new `test_speed.py`; `test_layout.py` covers the three screens at every size. Full suite in Chromium locally; WebKit on GitHub.
- **For your iPhone:** time one real solve and check start and stop feel right; check the screen stays on through a long solve; do a scramble with the cube in your hands; leave partway and come back; try Stage splits once.
- **Left for later:** resetting the starting time (with Q09's resets).

## Q08 · Warm-up: Daily warm-up

> **Render:** 23 Dec 2026, 00:20 · Ivan: "lets act on those already planned. im happy with the build order", answering a list whose second item was "Daily warm-up: three cases, about two minutes, never timed" · scope: exactly as below, from the agreed warm-up design (22 Nov 2026, D30; 5 Dec 2026, D31 and D32) and prototype 1.3 (screen K and its widget), with the documented defaults for open details.
> **Build:** 23 Dec 2026, 00:20 · given in the same message · shipped as 0.8.0.

**Builder:** Claude · **Repo:** imperialfox/lastlayer, `main` at 0.7.0 · **Needs:** Q06 (shipped as 0.7.0) · **Effort guessed:** Medium · **Version:** 0.8.0

**Goal:** a short reason to come back each day, so the moves become second nature.

**Purpose check:** Ivan's words: "Like a grease the groove idea. Slowly chipping away at something so that it becomes second nature." Moves you don't have to think about are what makes you faster without looking anything up.

**Agreed:**
1. **Today's warm-up widget**, full width, above Solve my cube on Home (LL-001, D31) and at the top of Practise (LL-010): "3 cases · about 2 min" or "Done today", and the weekly count ("4 days this week"). Holding it explains it (LL-006).
2. **LL-015 · Daily warm-up** (screen K), a pushed page: "Case 2 of 3", a progress bar per case, a large picture, the case's name and moves, "slowly, twice, no timer", Show me on the 3D cube, and a big Done.
3. **Show me on the 3D cube** opens the guided step (LL-009) for that case, and Back or Done returns to the warm-up.
4. **Tap zones** as on the guided step: right half next, left half back (D32). Done stays.
5. **The app picks the set** from stages and cases you've seen, newer ones more often. No rating question. Before Foundation is finished, it's the moves of the stage you're on.
6. **Never timed, no reminders, no daily streak** (D30). The day is saved in `lastlayer › warmups`, once.
7. **Finger labels** under the moves (D41).
8. **Defaults used for open details:** the same three cases all day; the week starts on Monday; a stage with fewer than three sequences is topped up from the stages before it.
9. **Register:** LL-015 and the flow Daily warm-up.

**Out of scope:** the speed test and Your time (Q07); the Algorithms tab (Q11); set-up moves to put a case on a solved cube; finger reps; reminders.

**Where to look:** prototype 1.3 (screen K, the widget), `js/practise.js`, `js/solve.js` (the tap zones and the guided step), MAINTAINING › Practise, Saved data.

**Risks:** the guided step marking a stage Seen from a warm-up case; "Done today" still showing the next morning if the app was left open; the longest case with its two buttons on a small iPhone.

**Done when:** each kind of person (new, partway through Foundation, finished, able to solve) gets three sensible cases; a finished warm-up counts its day once and survives a reload; Show me plays the case and comes back; the full suite passes on GitHub.

**Checks:** quick tests while building, a new `tests/test_warmup.py`, the full suite once before pushing. For Ivan's phone: doing one with a cube in hand.

### Debrief

- **How it was built:** `js/warmup.js` (`WARMUP`) holds the widget, the picking and LL-015. Last layer cases come from Practise with their pictures. The Foundation stages before it had no cases, so it has 11 short sequences of its own (Hands and moves' three triggers, three for the cross, three for corners, two for middle edges), shown on a small 3D cube with the pieces that don't matter in grey. Tests check each one against its picture and its words.
- **Shared, not copied:** the guided step's tap zones (`SOLVE.tapZones`) and a single-case run of it (`SOLVE.showCase`), which marks nothing Seen.
- **Within scope:** "the stage you're on" is the one after the last you've seen, not Home's Start here, so skipping Hands and moves doesn't hold the warm-up there. For "Yes" with nothing seen, it uses the beginner last layer. Today's three are saved (`settings.warmup`), so they stay the same all day. The widget resets when the app comes back on a new day. The prototype's "Do it twice" became "Go through it twice", because some sequences already say to do them twice or three times. No new decisions.
- **Screens changed:** LL-015 (new), LL-001 and LL-010 (the widget), LL-006 (explains it), LL-009 (shows a single case); new flow F-05.
- **Tests:** new `test_warmup.py`; `test_layout.py` covers LL-015 at every size. Full suite in Chromium locally; WebKit on GitHub.
- **For your iPhone:** do one warm-up with a cube in your hands; tap the right and left halves; try Show me on the 3D cube and come back; check the widget says Done today, then is ready again tomorrow.
- **Left for later:** F2L pairs and Better cross have no fixed sequences, so they never come up.

## Q10 · Learn: Hands and moves

> **Render:** 22 Dec 2026, 21:37 · Ivan: "Render and build with the defaults" · scope: exactly as below, from the plan doc *Lastlayer plan: Algorithms, notation and hands* (20 Dec 2026) and its prototype, with the plan's defaults for every open decision.
> **Build:** 22 Dec 2026, 21:37 · given in the same message · shipped as 0.6.0.

**Builder:** Claude · **Repo:** imperialfox/lastlayer, `main` at 0.5.3 · **Needs:** Q05 (shipped as 0.5.0) · **Effort guessed:** Medium to heavy · **Version:** 0.6.0

**Goal:** before any algorithm, teach how the best solvers hold the cube, which finger or wrist turns each move, and how to read the moves, so good habits go into muscle memory from the first solve.

**Purpose check:** Ivan's words: "drill that in from the get go without making the mistake of ingraining the wrong technique". Turning with the right fingers is what makes later practice faster.

**Agreed:**
1. **Hands and moves is the first Foundation stage** (stage id `foundation.hands`, plan decision 2a). It is "Start here" for "Not yet". For "I get stuck on the last layer" and "Yes", Home shows a one-time card pointing to it, which closes for good when opened or dismissed. Nothing is locked.
2. **LL-016 · Hands and moves**, a pushed page: the home grip as a drawing of the cube with dots for thumbs and index fingers, and five numbered steps; the finger table (R, R′, L, L′, U, U′, U2, F, F′, D, D′, M′, x), each row with its finger, how it moves and one line to avoid (addition 4); tapping a row plays the move on a 3D cube that stays pinned in view while the list scrolls (Ivan, 21 Dec 2026); "Check my grip in a mirror", the front camera shown mirrored, nothing recorded or saved (addition 5); a short note on the cube itself (addition 11); one plain link to an online finger-tricks video page, for when there is signal (plan decision 5a); doors to Notation and Move drills; Done marks the stage Seen.
3. **LL-017 · Notation**, a pushed page: faces, wide moves, slices and rotations, each playable on the pinned 3D cube; for B, L and D the cube first turns to show that side (addition 15); the three triggers (sexy move, sledgehammer, Sune) to read as one move.
4. **LL-018 · Move drills**, a pushed page: *Name the move* (the cube makes one turn, you pick from four, ten a round) and *Read and turn* (a line to do on your own cube with triggers boxed, from single moves up to a whole algorithm, untimed), with an optional steady beat at 40, 60 or 80 a minute, off by default (addition 9).
5. **Finger labels** under every move the app shows, including the guided step (LL-009), from one shared table; on by default, with **Settings › Show finger labels** to hide them (plan decision 3a). A test fails if any move shown has no label (addition 12).
6. **One standard grip** for everyone (plan decision 7a).
7. **Register:** LL-016 to LL-018, keeping LL-010 to LL-015 for Q06 to Q08 as planned.

**Out of scope:** the Algorithms tab and case pages (Q11 in the plan, not rendered); per-case starting grip and regrip marks; recognition drills; finger reps in the warm-up (Q08); a left-handed mirror set.

**Where to look:** the prototype's `js/proto.js` (project files, `lastlayer/proto-algs-notation-hands/`), MAINTAINING › Enter cube and guided step, Home, Learn and Settings, Decisions.

**Risks:** the camera on an iPhone Home Screen app (permission prompt, no camera); finger labels crowding long steps on the guided step at 375 px; the pinned cube on short screens and on its side; the beat needing a tap before sound can play.

**Done when:** a new "Not yet" learner sees Hands and moves as Start here and can mark it Seen; the other two answers see the one-time card; every row and key plays its move; both drills run a full round; labels show under every move and hide from Settings through a reload; every screen carries its ID; the full suite passes on GitHub.

**Checks:** quick tests while building, a new `tests/test_hands.py`, `test_data.py` for the new settings, the full suite once before pushing. For Ivan's phone: the mirror, the beat, labels while holding a cube.

### Debrief

- **How it was built:** `js/fingers.js` (`FINGERS`) is the one finger table; `js/hands.js` (`HANDS`) holds LL-016 to LL-018 as pushed pages beside solve.js's. `SOLVE.drawStep` puts the labels on LL-009. Decisions D39 to D44.
- **Changed from the prototype:** the words for U and U' said the finger pushes the back edge the wrong way; they now say the back corner comes towards you, and a test checks every direction against `CUBE`. Name the move can show the same move again, and always offers its opposite. The "Already solved" and "sample cube" banners leave Hands and moves out.
- **Within scope:** B moves can turn up in a cross, so B has ring finger labels; E and S, only on Notation, have the builder's choice of finger. The video link is J Perm's finger tricks page.
- **Screens changed:** LL-001, LL-002, LL-003, LL-009; new LL-016, LL-017, LL-018 and flow F-03.
- **Tests:** new `test_hands.py`; `test_data.py`, `test_home.py`, `test_solve.py` and `test_layout.py` extended. Full suite in Chromium locally; WebKit on GitHub.
- **For your iPhone:** the mirror opens and asks for the camera; the beat sounds with silent mode off; the finger labels are readable with a cube in your hands; the finger table matches how your hands really move; the lesson pages on their side.
- **Left for later:** a very long step on a small iPhone (375 × 667) needs a scroll to reach Next move; tapping the right half still works (fixed in 0.6.2, D45). Per-case fingers and regrips come with the Algorithms tab (Q11, not rendered).

## Q11 · Learn: Algorithms tab

> **Render:** 23 Dec 2026, 00:20 · Ivan: "lets act on those already planned. im happy with the build order", answering a list whose fourth item was "Algorithms tab: every case in one place, as in the prototype" · scope: exactly as below, from the plan *Algorithms, notation and hands* (20 Dec 2026) and its prototype, with the plan's defaults for open details.
> **Build:** 23 Dec 2026, 00:20 · given in the same message · shipped as 0.10.0.

**Builder:** Claude · **Repo:** imperialfox/lastlayer, `main` at 0.9.0 · **Needs:** Q06 and Q10 (shipped as 0.7.0 and 0.6.0) · **Effort guessed:** Heavy (the plan's own guess) · **Version:** 0.10.0

**Goal:** every algorithm Lastlayer knows in one place, to look up, learn and mark.

**Purpose check:** the step after 2-look is knowing more cases by sight. Having them here, with the finger for each move, replaces looking them up on a website.

**Agreed:**
1. **LL-019 · Algorithms**, a fourth tab after Practise (plan decision 1a): doors to Notation and Hands and moves, then a picker for five sets: Foundation, 2-look (15), F2L (41), OLL (57) and PLL (21), each in groups.
2. **Each case is a row:** a picture the app draws, its usual name and its moves. OLL and PLL rows say how often the case comes up.
3. **Filter chips** with counts: All, Not started, Learning, Know it. No search (D10). OLL and PLL sort by shape, learning order or number.
4. **LL-020 · Case**, a pushed page: the picture, the 3D cube with Reset, Step and Play, the moves with their fingers (D41), the starting grip and any regrip, how to spot it, moves that set it up on a solved cube, an alternative where a good one exists (at most one, decision 6a), and its reverse and mirror cases.
5. **Your mark** on each case, Learning or Know it, set only by you. Practise and the daily warm-up draw from the marks.
6. **Lastlayer's own list** in `js/algs.js`, from the standard community algorithms. Nothing is copied from SolveTheCube but the way cases are grouped. Every line, alternatives included, is tested.
7. **Prototype problems to put right:** different cases with the same "How to spot it" words, starting grips on two cases only, and the reversed U and U' words (already right in `js/fingers.js`).
8. **Register:** LL-019, LL-020 and the flow Look up a case.

**Out of scope:** a timed recognition drill or a mode that checks your answer; Full OLL and Full PLL as lessons; "I got lost"; set-up moves inside Practise; backups of the marks (Q09); a left-handed set.

**Replaces** the unscheduled "Full OLL (57) and Full PLL (21) as Practise case lists", as the plan says.

**Where to look:** the [prototype](https://claude.ai/artifact/CkKh8ixcWKJ5xib9bz7HjJ), `js/algs.js`, `js/practise.js`, `js/warmup.js`, MAINTAINING › Hands and moves, Practise, Daily warm-up, Saved data.

**Risks:** a case filed under the wrong name; the same case with two sets of moves in two places; four tabs and the gear at 375 px; the longest PLL with its fingers on a small iPhone.

**Done when:** all 119 F2L, OLL and PLL cases and the Foundation and 2-look sets are listed, grouped and sortable; every algorithm passes the solve test; each case plays on the 3D cube; marks survive a reload; the full suite passes on GitHub.

**Checks:** quick tests while building, a new `tests/test_algs.py`, the full suite once before pushing. For Ivan's phone: the four tabs, and learning one case with a cube in hand.

### Debrief

- **How it was built:** `js/cases.js` (`CASES`) is the catalogue and `js/library.js` (`LIBRARY`) the two screens. Only names, groups and moves are typed in (`ALGS.ollFull`, `ALGS.pllFull`); pictures, how to spot it, set-up moves, odds and related cases are worked out from the moves, so they can't disagree with them.
- **Within scope:** cases that are exactly the same share one id and one mark (Sune is OLL 27), and use the moves already taught. F2L cases use the lessons' moves, turned so the corner is at the front right. Foundation lists 12 sequences, the warm-up's and Practise's own, instead of the plan's 7. Your mark sits above the set-up moves, not last. Decisions D47 to D50.
- **Prototype problems put right:** every OLL, PLL and F2L case has its own "How to spot it" words; every case has a starting grip; the finger words are the app's.
- **The starting grips come from a rule** about how far a wrist turns (D49), not from a published list for each case. Some solvers will hold a case differently.
- **Marks:** a Learning set appears on Practise once something is marked, and the warm-up starts with a Learning case.
- **Screens changed:** LL-019 and LL-020 (new), LL-001, LL-002 and LL-010 (the fourth tab), LL-010 and LL-011 (the Learning set, F2L pictures), LL-015 (marked cases); new flow F-07.
- **Tests:** new `test_algs.py`; `test_layout.py` covers both screens at every size. Full suite in Chromium locally; WebKit on GitHub.
- **For your iPhone:** check the four tabs are easy to hit; open the T perm and follow Play with a cube in hand; set a case up on a solved cube; try one starting grip that isn't the home grip; mark a case Learning and find it in Practise.
- **Left for later:** marks in backups (Q09).

## Q12 · App: Fixes from the 0.10.0 fault hunt

> **Render:** 25 Dec 2026, 17:57 · Ivan: "go ahead and implement it , render and build if needed", answering a list of 57 numbered faults whose recommended choice was 1 to 25 · scope: exactly as below.
> **Build:** 25 Dec 2026, 17:57 · given in the same message.

**Builder:** Claude · **Repo:** imperialfox/lastlayer, `main` at 0.10.0 · **Needs:** Q11 (shipped as 0.10.0) · **Effort guessed:** Heavy · **Version:** 0.10.1

**Goal:** put right everything found in 0.10.0 that misleads a learner, loses something or blocks a screen.

**Agreed:** faults 1 to 25 of [Lastlayer 0.10.0 faults](https://claude.ai/artifact/FeXX3uGJ9GDsXQnGsSQCVK) (private to Ivan), by its numbers:
1. **Serious:** explanations, Settings and messages opening off the screen (1, 2); the L shape's holding words (3); a double tap on the timer pressing what's behind it (4); the tab bar and pickers from a keyboard (5).
2. **Cube, solving and lessons:** case pages playing every repeat (6); carrying on a solve you left (7); unfinished lower layers on Just the last layer (8); the words for a flipped edge, twisted corner or swap (9); Line up edges (10); the current move in view on a small iPhone (11); lessons with every part (12); interrupted touches (13).
3. **Warm-up, camera, data and offline:** a warm-up left open overnight (14); Know it on a case already Seen (15); the mirror's camera (16); two open tabs (17); other apps' offline copies (18); only Lastlayer's own page saved as the app (19).
4. **Screens and accessibility:** Settings on its side (20); demonstrations with Reduce Motion (21); Enter your cube on a small iPhone and on its side (22); focus, headings and names (23); colour letters (24); zoom (25).

**Out of scope:** faults 26 to 57; Suki's half of 18 (its own repo); any edit to the pinned parts kit (5 is fixed beside it).

**Done when:** each fault has a test that fails on 0.10.0 where a test can show it, and the full suite passes on GitHub.

### Debrief

- **How it was built:** the fixes sit in the files that had the faults. One new file, `js/a11y.js`, does the keyboard and VoiceOver work the pinned kit leaves out. Decision D51 (colour letters).
- **Carrying on (7)** keeps one unfinished solve of your own cube until the app is closed. Check the same colours at the same level and it opens at the same move, with Start again beside it.
- **Unfinished lower layers (8)** are recognised by counting colours. A few can still get through and be reported as a square that looks wrong, so the page also says at the top what it needs.
- **Flipped, twisted or swapped (9):** the colours can't show which piece it is. The message says it could be any of them, and names one only as a place to start.
- **Interrupted touches (13):** a swipe that starts within 40 px of the bottom, goes further than a sloppy tap, or uses two fingers no longer moves the cube on.
- **Screens changed:** LL-002, LL-003, LL-006 to LL-009, LL-011, LL-012, LL-013, LL-015 to LL-020; the tab bar and headings everywhere.
- **Tests:** new `test_faults.py`, two more checks in `test_offline.py`. Full suite in Chromium locally; WebKit on GitHub.
- **For your iPhone:** hold a stage far down the page and read its explanation; open Settings with the phone on its side; double tap to stop the timer; leave a solve of your own cube and go back to it; swipe up to Home on a guided step and see the move hasn't changed; switch tabs with VoiceOver; turn on Show colour letters.
- **Left for later:** faults 26 to 57. Suki's `sw.js` still deletes Lastlayer's offline copy when it updates, and needs the same fix in its own repo.

## Q13 · App: Cube look, arrows and full sets

> **Render:** 27 Dec 2026, 13:37 · Ivan: "okay render and build them, dont wait for me", read as the seven fixes the look review recommended · scope: exactly as below.
> **Build:** 27 Dec 2026, 13:37 · given in the same message.

**Builder:** Claude · **Repo:** imperialfox/lastlayer, `main` at 0.10.1 · **Needs:** Q12 (shipped as 0.10.1) · **Effort guessed:** Medium · **Version:** 0.11.0

**Goal:** a 3D cube that looks solid and is easy to read in light and dark, and two places that no longer mislead.

**Agreed:** by the numbers of [Lastlayer look review](https://claude.ai/artifact/5MNrhhxk4B1KdzZEB1YUL7) (private to Ivan), which carry on from the 57 faults:
1. **The 3D cube, everywhere it shows:** centred and never cut off, with the case page's card as tall as the others (68); pieces that touch, so nothing shows through (69); soft light from above and a slight shine, kept light so yellow, orange and red stay apart (70, D34); plastic that stands out from the card in dark mode (71); a soft shadow (72). The light eases through a turn.
2. **Arrows** on the rows that open something: Where you start, Levels and the finger tricks link (58).
3. **Full OLL and Full PLL** no longer say they're coming later, and open their sets on Algorithms (59).

**Out of scope:** findings 60 to 67 and 73; faults 26 to 57; a new 3D engine; any edit to the pinned parts kit.

**Done when:** each has a test where a test can show it, and the full suite passes on GitHub.

### Debrief

- **How it was built:** the 3D cube is still CSS, in `js/cube3d.js` and `css/app.css`. Decisions D52 (the cube's look) and D53 (Full OLL and Full PLL).
- **Case page height (68):** as tall as the other cards on most iPhones. On a small iPhone or on its side it stays at 220 with a slightly smaller cube, so the cube and Play still fit on the screen together.
- **Light (70)** darkens a square by 11% at most. During a turn only opacity changes, which is the lightest thing for an iPhone to animate.
- **Full OLL and Full PLL (59)** open the Algorithms tab with every case showing. They aren't lessons, so they're never marked Seen. Faster F2L and Look ahead still say they come later.
- **Screens changed:** LL-001, LL-002, LL-003, LL-009, LL-015 to LL-020.
- **Tests:** new `test_look.py`. Full suite in Chromium locally; WebKit on GitHub.
- **For your iPhone:** press Play on a guided step at Fast and see that it stays smooth; look at the cube in dark mode; check yellow, orange and red are easy to tell apart in your usual light; tap Full OLL on Learn.
- **Left for later:** findings 60 to 67 and 73, and faults 26 to 57.

## Q14 · App: Consistency fixes

> **Render:** 27 Dec 2026, 18:54 · Ivan: "okay build all of them", then "render", after reviewing 48 numbered fixes · scope: exactly as below.
> **Build:** 27 Dec 2026, 18:54 · given in the same message.

**Builder:** Claude · **Repo:** imperialfox/lastlayer, `main` at 0.11.0 · **Needs:** Q13 (shipped as 0.11.0) · **Effort guessed:** Heavy · **Version:** 0.12.0

**Goal:** the same thing is named, drawn, worded and behaves the same way everywhere in the app.

**Agreed:** all 48 fixes on [Lastlayer inconsistencies](https://claude.ai/artifact/DDUBTb7fRsU2degLvexoaH) (private to Ivan), by its numbers, which carry on from the look review:
1. **Worth fixing first:** 31, 74 to 80.
2. **How things behave:** 26, 28, 33, 49, 81 to 84, 102.
3. **What it says:** 32, 37, 57, 85 to 96, 103, 104, 107. 93 also covers fault 35.
4. **How it looks:** 60, 61, 63, 65, 67, 73 (the grip picture's plastic only), 97 to 101, 105, 106.

**Out of scope:** 62, 64 and 66, left as they are; faults 27, 29, 30, 34, 36 and 38 to 48 and 50 to 56; any edit to the pinned parts kit.

**Done when:** the behaviour fixes each have a test, and the full suite passes on GitHub.

### Debrief

- **How it was built:** each fix changes the side that was out of step, in the file that had it. Nothing new is saved. Decisions D54 to D59.
- **OLL 57 (37)** is called Mummy, one of the names the Speedsolving wiki lists for it. OLL 28 keeps Stealth.
- **Foundation "finished" (81):** when a level counts as finished is unchanged. Only the words differ while earlier lessons are left.
- **Left-aligned words (100):** the warm-up changed, not the other two pages, because long centred text is harder to read.
- **Screens changed:** all of them, LL-001 to LL-020.
- **Tests:** new `test_same.py`; words changed in `test_algs.py`, `test_home.py`, `test_solve.py` and `test_speed.py`. Full suite in Chromium locally; WebKit on GitHub.
- **For your iPhone:** press Play on a guided step, go to the Home Screen and come back; finish a speed test, do the suggested lesson and press Done; change Play speed on an algorithm; look at Practise's grey squares in dark mode; turn the phone on its side in Move drills.
- **Left for later:** 62, 64 and 66, and faults 27, 29, 30, 34, 36, 38 to 48 and 50 to 56.

## Template

Copy this into the new chat. Fill in what applies and delete what doesn't.
- Aim for one screen.
- Keep **Agreed** for settled decisions. Put guesses under **Assumptions**.
- Link to longer notes rather than pasting them.

```markdown
# Handoff · Q## · <Subsystem>: <Feature Name> · <date>

> **Render:** <Awaiting | Approved by Ivan on <date/time> for <exact scope>>
> **Build:** <Awaiting Ivan's instruction | Given by Ivan for this approved scope>
> Render approves scope only. Do not implement, edit the repo, commit, push or deploy until Ivan separately says Build.

**For:** <model> · **Job:** <explore / challenge the scope / review / build>
**Builder for this change:** <one model>
**Repo:** imperialfox/lastlayer, `main` at <version or commit>
**Queue item:** <Q## from RENDER_QUEUE.md, or none>

**Goal:** <what this work is for, in a line or two>
**Purpose check:** <how it gets you solving on your own, faster ([README › What it's for](README.md#what-its-for))>
**Current task:** <the part this chat does>

**Status:** <what's agreed, prototyped, built or pushed so far>

**Agreed:**
- <settled decision, and who made it>

**Out of scope:**
- <what not to change or add>

**Where to look:** <files, functions or MAINTAINING.md sections>

**Constraints:** MAINTAINING.md for tests, data, changelog, releases and style. Also: <anything specific to this task>

**Open questions:**
- <needs Ivan's answer>

**Assumptions:**
- <taken as true for now, and to confirm>

**Risks:**
- <what could break, e.g. old saved data, a wrong move taught, layout at 375 px>

**Next action:** <the one thing to do first, and where to stop>

**Done when:** <acceptance criteria>
**Checks:** <from "Choosing checks": e.g. quick tests while building; full suite before pushing; backup tests if saved data changes; what Ivan checks on his iPhone>
```
