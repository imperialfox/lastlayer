# Maintaining Lastlayer

How the app is built, for whoever works on it next. Facts about this app live here; how Ivan likes to work lives in his workflow notes. Each feature gets its own section, with its queue ID, as it's built.

## The short version

- Vanilla HTML, CSS and JavaScript. No frameworks, no build step, no CDNs. Hosted on GitHub Pages from `main`, root.
- Scripts are classic scripts sharing one global scope, loaded in the order `index.html` lists them, so the tests can reach the app's globals.
- Every file `index.html` loads carries `?v=<version>`. `tools/release.py` sets them.
- Look and motion come from the pinned parts kit. The app writes no timing, curve or corner of its own.
- The foundations were copied from Suki 2.42 (which took them from Vocal Sessions); each copied file says so in its first lines.

## Files

| File | What it does |
|---|---|
| `index.html` | Head tags (safe areas, Home Screen app, launch images), the launch screen, `#app`, `#layer`, the version, and the scripts in load order |
| `css/parts-kit.css`, `js/parts-kit.js` | The parts kit 1.4.0, pinned and never edited ([Parts kit](#parts-kit)) |
| `css/app.css` | Lastlayer's styles: the page, safe areas, the launch screen, the screens (Q04) |
| `js/register.js` | The screen register and `SCR.mark` ([Screen IDs](#screen-ids)) |
| `js/parts.settings.js` | The kit's settings, one line per decision with its ID ([Decisions](#decisions)) |
| `js/motion.js` | `MOTION`: the app's helpers on the kit's springs, speed and Reduce Motion |
| `js/storage.js` | Loading, checking and saving data ([Saved data](#saved-data)) |
| `js/helpers.js` | `$`, `esc` and the on-screen state `U` |
| `js/cube.js` | `CUBE`: the 54-square model, moves and notation, the stage goals ([Cube model and check](#cube-model-and-check-q02)) |
| `js/check.js` | `CUBE_CHECK`: checks a tapped-in cube or last layer and names the square that looks wrong |
| `js/algs.js` | `ALGS`: Lastlayer's own algorithm list, with permanent case IDs ([Teaching solver](#teaching-solver-q03)) |
| `js/solver.js` | `SOLVER`: solves a cube stage by stage the way the lessons teach, with a line of explanation per step |
| `js/scramble.js`, `js/scramble.worker.js` | `SCRAMBLE`: scrambles from cubejs in a web worker, with a stand-in until it's ready |
| `js/cube3d.js` | `CUBE3D`: the 3D cube on the guided step, painted from a CUBE string and turned one move at a time ([Enter cube and guided step](#enter-cube-and-guided-step-q05)) |
| `js/fingers.js` | `FINGERS`: which finger or wrist turns each move, and the label under every move ([Hands and moves](#hands-and-moves-q10)) |
| `js/hands.js` | `HANDS`: Hands and moves (LL-016), Notation (LL-017), Move drills (LL-018), the mirror and the beat |
| `js/content.js` | `LESSONS`: every level's stages, their permanent ids, pictures and explanations, and the first open answers ([Home, Learn and Settings](#home-learn-and-settings-q04)) |
| `js/settings.js` | `SET` (the saved settings), Settings (LL-003), Levels (LL-004) and First open (LL-005) |
| `js/solve.js` | `SOLVE`: Enter your cube (LL-007), Just the last layer (LL-008), the guided step (LL-009), lessons and Seen marks |
| `js/practise.js` | `PRACTISE`: the last layer sets and their pictures, Practise (LL-010) and Practise a case (LL-011) ([Practise](#practise-q06)) |
| `js/warmup.js` | `WARMUP`: the daily warm-up's widget, which three cases, and Daily warm-up (LL-015) ([Daily warm-up](#daily-warm-up-q08)) |
| `js/cases.js` | `CASES`: every case in five sets, with everything worked out from its moves: pictures, how to spot it, grips, odds, related cases, and the marks ([Algorithms tab](#algorithms-tab-q11)) |
| `js/library.js` | `LIBRARY`: Algorithms (LL-019) and Case (LL-020) |
| `js/a11y.js` | `A11Y`: the keyboard and VoiceOver work the pinned kit leaves out ([Keyboard and VoiceOver](#keyboard-and-voiceover-q12)) |
| `js/speed.js` | `SPEED`: the speed test (LL-012), the timer (LL-013), results (LL-014), what's suggested next and the Your time widget ([Speed test](#speed-test-q07)) |
| `js/app.js` | `render()`: Solve (LL-001) and Learn (LL-002), the tab bar and gear, widget explanations (LL-006), pull to refresh |
| `js/boot.js` | Starts the app: loads data behind the launch screen, draws, fades the launch screen, registers `sw.js`. Always last |
| `sw.js` | Offline support ([Offline](#offline)) |
| `vendor/cubejs/` | cubejs 1.3.2, pinned, loaded only by the scramble worker |
| `tools/release.py` | Sets or checks the version everywhere ([Releasing](#releasing)) |
| `tools/f2l.js` | Works out the F2L case table in `js/algs.js` (`node tools/f2l.js`) |
| `tools/splash.py` | Makes `splash/*.png` from `icon-512.png` and prints their `<link>` tags |
| `tests/` | The test suite ([Tests](#tests)) |

### Load order

`register.js` → `parts-kit.js` → `parts.settings.js` → `motion.js` → `storage.js` → `helpers.js` → `cube.js` → `check.js` → `algs.js` → `solver.js` → `scramble.js` → `cube3d.js` → `content.js` → `settings.js` → `fingers.js` → `solve.js` → `a11y.js` → `hands.js` → `practise.js` → `warmup.js` → `cases.js` → `speed.js` → `library.js` → `app.js` → `boot.js`. The worker and the cubejs files are listed in `index.html` as `prefetch` links with their `?v=`, so the offline copy saves them with each version. New feature files go before `boot.js`.

## Saved data

Everything stays on the device. `js/storage.js` loads it, checks it and saves it.

| Key or record | What it holds | Since | In backups | Retired |
|---|---|---|---|---|
| `lastlayer` | All app data as one JSON object: `format` (1), `settings`, `seen`, `tests`, `warmups`, `marks` | 0.1.0 | yes (from Q09) | |
| `lastlayer` › `settings` | The settings, one field each | 0.1.0 | yes | |
| `lastlayer` › `settings` › `start` | The first open answer: `new`, `last-layer` or `solver` (unset until answered) | 0.4.0 | yes | |
| `lastlayer` › `settings` › `level` | Home's level picker: `foundation`, `intermediate` or `advanced` | 0.4.0 | yes | |
| `lastlayer` › `settings` › `showExpert` | Settings › Levels › Show Expert level: `true` or `false` (absent = off) | 0.4.0 | yes | |
| `lastlayer` › `settings` › `showIds` | Settings › Show screen IDs: `true` or `false` (absent = off) | 0.5.3 | yes | |
| `lastlayer` › `settings` › `showLetters` | Settings › Show colour letters: `true` or `false` (absent = off) | 0.10.1 | yes | |
| `lastlayer` › `settings` › `playSpeed` | Play's speed on the guided step: `slow`, `steady`, `normal` or `fast` (absent = normal) | 0.5.3 | yes | |
| `lastlayer` › `settings` › `showFingers` | Settings › Show finger labels: `true` or `false` (absent = on) | 0.6.0 | yes | |
| `lastlayer` › `settings` › `handsCard` | `closed` once Home's Hands and moves card has been opened or closed (absent = not yet) | 0.6.0 | yes | |
| `lastlayer` › `settings` › `warmup` | `{ date, cases }`: the day and the three `WARMUP` case ids picked for it | 0.8.0 | yes | |
| `lastlayer` › `settings` › `look` | The speed test's 15 second look: `true` or `false` (absent = on) | 0.9.0 | yes | |
| `lastlayer` › `settings` › `splits` | The speed test's Stage splits: `true` or `false` (absent = off) | 0.9.0 | yes | |
| `lastlayer` › `settings` › `speedTest` | `{ date, level, scramble, solves }`: a speed test not finished yet, kept for that day. Gone once it's finished | 0.9.0 | yes | |
| `lastlayer` › `seen` | `[{ id, date }]`: stages (a `LESSONS` stage id, from 0.5.0) and Practise cases (a `PRACTISE` case id, from 0.7.0) marked Seen; date is `YYYY-MM-DD`, local | 0.1.0 | yes | |
| `lastlayer` › `tests` | `[{ id, date, level, finished, solves: [{ ms, scramble, splits? }] }]`: finished speed tests, oldest first; the first is the starting time (written from 0.9.0). `finished` is the levels finished by then; `splits` is the time from the start to the end of each stage but the last | 0.1.0 | yes | |
| `lastlayer` › `warmups` | `[{ date }]`: days a warm-up was done, one each, for the weekly count (written from 0.8.0) | 0.1.0 | yes | |
| `lastlayer` › `marks` | `[{ id, mark, date }]`: a case marked `learning` or `know` on LL-020, by its `CASES` id. Not started has no record | 0.10.0 | yes | |
| `lastlayer:unreadable` | A copy of data that couldn't be read (not JSON, not an object, or a newer format), with when, the version and why | 0.1.0 | no | |
| `lastlayer:motion` | Motion speed on this device: 1, 4 (slow motion) or 0 (off, the tests) | 0.1.0 | no | |
| `lastlayer:reduceMotion` | `on`, `off`, or absent for Match iPhone | 0.1.0 | no | |

### Rules that keep data working

- The key `lastlayer` never changes name. A new format is a step in `MIGRATE` (format n to n + 1), and `STORE.FORMAT` goes up.
- Every record is checked on load by its type's line in `CHECK`. A bad record is dropped on its own, never the whole list; `DROPPED` counts them.
- Unknown fields are kept through every load and save, so a newer version's data survives in an older one. Data in a newer format is copied to `lastlayer:unreadable` first, then loaded as far as this version understands it.
- Data that isn't JSON is copied aside before anything can save over it, and the original stays untouched until something new is saved.
- Nothing saves before loading has finished (`READY`).

## Screen IDs

Every screen, sheet and overlay has a permanent ID, `LL-001` onwards, in `js/register.js`; its main parts have names (`LL-001 › solve-button`) and the main journeys have flow IDs (`F-01`). Q04 built LL-001 to LL-006 and Q05 LL-007 to LL-009 with flows F-01 and F-02; Q10 LL-016 to LL-018 with F-03; Q06 LL-010 and LL-011 with F-04; Q08 LL-015 with F-05; Q07 LL-012 to LL-014 with F-06; Q11 LL-019 and LL-020 with F-07; later screens take the next numbers in the order planned in [HANDOFF › Version 1 Blueprint](HANDOFF.md#version-1-blueprint).

- Each screen's root element gets `data-screen` from `SCR.mark(el, key)`; a key missing from the register shows `LL-???` and a console warning.
- Each entry: `id`, `name`, `key`, `area`, `code`, `aliases`, `docs` (a heading in this file or the README), `status` (`Live` or `Retired in x.y`) and `parts`.
- IDs are never reused or renumbered. Anything removed stays, marked Retired. Renaming or moving a screen changes only its line.
- Part names are lower case with hyphens and say what the part is, not where it sits (`done-button`, not `bottom-right-button`).
- Every version's CHANGELOG section has a `Screens:` line listing the screens it changed, or `none`.
- **Show screen IDs** (Settings, `settings.showIds`, D33): `SCR.label()` keeps `#scrid`, a small grey label in the top corner just below the bar, listing the screens showing bottom to top (`LL-001 · LL-007 · LL-009`). One watcher on the document keeps it up to date, so screens don't have to. Taps go through it.

## Parts kit

`css/parts-kit.css` and `js/parts-kit.js` are imperialfox/parts-kit 1.4.0 (`b4f7b78`), copied unedited. Its `README.md`, `CHANGELOG.md`, `LICENSE.txt` and `SHA256SUMS.txt` sit in `tools/parts-kit/`, and `tests/test_parts.py` checks the copy against the checksums.

- **Never edit the kit here.** Change it in its own repo, release it, and copy the release in as its own queue item.
- The kit runs all motion (D07, D20): its springs, speed and Reduce Motion. `Parts.differences()` must stay empty; a difference would need its own decision and its own line in `js/parts.settings.js`.
- The kit's named values (colours, glass, corners, press, easings, durations) are in the defaults block of `css/parts-kit.css`. `css/app.css` uses the names, never raw values, and sets a value of the same name only to differ on purpose.

## Decisions

The decisions from the wireframes, flow and Blueprint (16 Nov to 18 Dec 2026). Those that are kit settings have their line in `js/parts.settings.js`.

| ID | Decision |
|---|---|
| D01 | Home has no date line and no large title |
| D02 | Home's "Your path" stages are widgets, two per row |
| D03 | Learn is grouped into Foundation, Intermediate, Advanced and Expert |
| D04 | Expert is hidden by default, shown by a switch in Settings |
| D05 | Visual widgets are favoured across the app |
| D06 | The most-pressed buttons are bigger |
| D07 | All parts take their tuning from the parts kit |
| D08 | Expert isn't mentioned anywhere but Settings |
| D09 | Settings is a gear circle to the right of the tab bar |
| D10 | No search in version 1 |
| D11 | Holding a stage widget shows its explanation |
| D12 | Explanations have no "Why" label and are worded formally, as Apple would |
| D13 | Home's switch is a level picker: Foundation, Intermediate, Advanced |
| D14 | Superseded by D24 |
| D15 | Practise is in version 1, last layer cases only |
| D16 | The guided step waits for Next, with Play for autoplay |
| D17 | Controls used mid-solve are big, so a hand holding a cube can't miss them |
| D18 | Guided step tap zones: right half next move, left half back, with a subtle highlight (the cube's nudge was taken out in 0.5.3: Ivan found it distracting) |
| D19 | Tap zone motion uses only the kit's curves and durations |
| D20 | Every part takes its motion from the kit, with no differences; the cube turn uses the `gentle` spring |
| D21 | Tap zones cover the whole guided step. From 0.5.3 a tap that drags still counts, on the half it went down on, unless the page scrolled; swipe back starts only from the left edge or the back button |
| D22 | Move progress bars at the top of the guided step, one per move |
| D23 | Main buttons are boxy, with `--r-medium` corners |
| D24 | Back and Play on the guided step are widget tiles |
| D25 | First open asks "Can you solve a cube?" with three answers |
| D26 | Speed test: app scramble, optional 15 s look, tap anywhere, average of 5, plain results |
| D27 | Stage splits are off by default |
| D28 | A retest is suggested after each level, with no reminders |
| D29 | Times show at the top of Practise and on one Home widget once a starting time exists |
| D30 | Daily warm-up: 3 untimed cases, a weekly count, no streak, no reminders |
| D31 | Home order: level picker, warm-up, Solve my cube, Just the last layer, Your path, Your time |
| D32 | The warm-up has the guided step's tap zones |
| D33 | Settings › Show screen IDs (off by default) puts the IDs of the screens showing in a small grey label in the corner, as in Vocal Sessions (0.5.3) |
| D34 | The cube's yellow is #ffe100 and its orange #ff7a00, so the two are easy to tell apart (0.5.3) |
| D35 | On the guided step, the move to make has a grey pulsing dot above it and is plain; a move lights up only once Next has been pressed for it (0.5.3) |
| D36 | Next move sits above Back and Play; the move text can't be selected (0.5.3) |
| D37 | Play has four speeds (Slow, Steady, Normal, Fast), saved, folded into one small button under Back and Play that opens when tapped (0.5.3) |
| D38 | Each face on Enter your cube has thin bars in the colours of the centres next to it, so it can only be read one way round (0.5.3) |
| D39 | Hands and moves is the first Foundation stage and Start here for "Not yet"; nothing is locked (0.6.0) |
| D40 | For the other two first open answers, Home shows one card pointing to Hands and moves, until it's opened or closed (0.6.0) |
| D41 | Every move the app shows has its finger under it, from one table, on by default, with a switch in Settings (0.6.0) |
| D42 | One standard grip for everyone, no left-handed set (0.6.0) |
| D43 | The demonstration cube stays pinned in view while its list scrolls (Ivan, 21 Dec 2026; 0.6.0) |
| D44 | On Notation, the cube turns to show the back, left or bottom before playing a move there (0.6.0) |
| D45 | Next move is always in view on the guided step: in its place above Back and Play when that fits, else held at the bottom; on its side, the cube stays on the left with the moves and Next move beside it (Ivan, 22 Dec 2026; 0.6.2) |
| D46 | Foundation teaches the backwards version where it's shorter: U R U' R' once instead of five sexy moves (white facing the front), and D' R' D R twice instead of four R' D' R D (yellow facing the front). About 28 moves fewer in an average solve (Ivan, 22 Dec 2026; 0.6.2) |
| D47 | Algorithms is a fourth tab, after Practise (0.10.0) |
| D48 | A case has one id, one set of moves and one mark wherever it's shown; at most one other way is listed (0.10.0) |
| D49 | Starting grips and regrips come from one rule: from the home grip a wrist reaches one quarter turn each way. The start with the fewest regrips wins, and the home grip when it's as good (0.10.0) |
| D50 | Learning and Know it are set only by the person. Learning cases are a set on Practise, and the warm-up starts with one (0.10.0) |
| D51 | Show colour letters is off unless switched on. It puts each colour's first letter, in black, on every square big enough to hold it: Enter your cube, Just the last layer, the palette, the 3D cube and the large picture on Practise (0.10.1) |
| D52 | The 3D cube looks solid: the pieces touch, a soft light from above darkens a square by 11% at most (so D34's colours stay apart), each square has a slight shine, and a soft shadow sits underneath. In the dark the plastic is blacker than the card and the card is lighter behind the cube (0.11.0) |
| D53 | Full OLL and Full PLL on Learn, and on Home at Advanced, show their number of cases and open their set on the Algorithms tab. The other Advanced and Expert stages still say "Coming in a later version" (0.11.0) |
| D54 | A lesson's Done goes back to the page it was opened from, as Back does. Done on your own cube closes everything (0.12.0) |
| D55 | Play at the end of a guided step plays that step again, and Play stops when the app goes to the background, both as on a case (0.12.0) |
| D56 | Play speed is on LL-020 too: one saved speed, one button drawn by `SOLVE.speedBox` (0.12.0) |
| D57 | The first question has no Close until it's answered; from Settings it has (0.12.0) |
| D58 | The Foundation set of cases is called Beginner. Foundation is only the level on Home and Learn (0.12.0) |
| D59 | A grey square means "doesn't matter" (`--fg3`), and a pale one means "not filled in yet" (`--fill`) (0.12.0) |

## Cube model and check (Q02)

No screens; Q03's solver and every screen from Q05 stand on these.

- **A cube is a 54-letter string** of colours (`W Y G B R O`) in the order U R F D L B, each face read row by row as you look at it (top face with the back edge at the top, bottom face with the front edge at the top). That is cubejs's order, so the tests compare the two square for square. `CUBE.SOLVED` is held as the lessons hold it: yellow top, white bottom, green front, orange right, red left, blue back.
- **Moves are worked out from geometry**: every square has a position and a direction (`CUBE.POS`, `CUBE.NRM`), and a move turns the squares in its layers a quarter turn. All 18 letters (U R F D L B, M E S, x y z, u r f d l b) come from one table of which face each turns like and which layers it takes. M follows L, E follows D, S follows F, as in cubejs and WCA notation.
- **Notation:** `CUBE.parse` reads `R`, `R'`, `R2`, `Rw`/`r`, `X` as `x`, `’` and `′` as `'`, brackets with repeats (`(R U R' U')3`), spaces optional, and throws an error with a plain message and its position (`e.at`). `print` writes `r` for wide moves. `simplify` merges same-letter moves across moves on the same axis (all moves on one axis commute).
- **Stage goals** (`CUBE.goals`) each include the stages before them and work however the cube is held: the base is the face with the white centre. Foundation: cross, corners, twoLayers, topCross, topEdges, cornersPlaced, solved. Intermediate: cross, twoLayers, topCross, topFace, cornersMatched (allows a turn of the top), solved. `CUBE.firstUnsolved(s, level)` gives the first unfinished one.
- **The check** (`CUBE_CHECK.cube`, `CUBE_CHECK.lastLayer`) answers `{ ok }` or `{ ok: false, code, square, text }`, codes in check order: `empty`, `centres`, `count`, `piece`, `duplicate`, `flip`, `twist`, `swap`. The square named is found by trying single changes or swaps and keeping the one that leaves the cube valid with the most pieces in place, so on a nearly solved cube it's the square really at fault; on a scrambled one it's a reasonable guess. The 21-square view is the top face then the top rows of front, right, back and left (`CUBE_CHECK.LL_SQUARES`), with the first two layers taken as solved and `front` the front centre's colour (green when not given). It only ever names one of its 21 squares.
- **Scrambles:** `SCRAMBLE.start()` starts `js/scramble.worker.js`, which loads cubejs, spends about 2 s getting ready, and keeps three scrambles waiting. `SCRAMBLE.get()` never waits: `{ moves, from: 'cubejs' }`, or `from: 'random'` (25 moves, no face twice running, no three on one axis) before then or if the worker can't start. `SCRAMBLE.next(ms)` waits up to `ms` for a cubejs one. Nothing starts the worker at launch (0.6.1: it cost up to 2 s of work every time the app opened, and only lessons used it, which are fine with `random`). **Q07's speed test must call `SCRAMBLE.start()` when its first screen opens.**
- The colour words and square names in the check's messages ("the top-left square on the front face") are the ones the screens use too. Enter your cube names faces by colour, so it changes the face word in the message (`byColour`). Just the last layer's top face uses back and front instead of top and bottom.

## Teaching solver (Q03)

No screens; the guided step (Q05), Practise (Q06) and the warm-up (Q08) stand on it. It follows the lessons and never searches for the shortest answer, because a step a person can't follow teaches nothing.

- **`SOLVER.solve(s, level)`** (`'foundation'` or `'intermediate'`) checks the cube with `CUBE_CHECK.cube` first and returns its answer if it's impossible. Otherwise `{ ok, level, stages, moves, count }`: each stage is `{ id, name, text, moves, steps }`, ids being `CUBE.STAGES` goals, and each step `{ moves, text }` plus `alg` and `times` when it repeats a short sequence, or `case` (an `ALGS` id) when it comes from the list. Finished stages are left out, so the first stage is where the person is. `SOLVER.next(s, level)` is that first stage, or null when solved. Names (`SOLVER.NAMES`) and texts are the lessons' words; texts are formal, with no "Why" label (D12).
- **Holding the cube:** the first step turns the whole cube white side down if it isn't (x or z). After that the only whole-cube turns are y, so white stays underneath.
- **Foundation:** the cross one edge at a time (each the shortest way to add that edge to the ones in place, from small distance tables built the first time); corners by turning the cube so the slot is at the front right, the top until the corner is above it, then R U R' U' until it's in, or U R U' R' once when its white square faces the front (D46); middle edges by U R U' R' U' F' U F or its mirror; then the four last-layer parts with one sequence each (`ALGS.foundation`), twisting also backwards when yellow faces the front (D46). Twisting corners turns only the top between corners, so the lower layers come back at the end.
- **Intermediate:** the cross from a full distance table (331,776 entries, built the first time on edge numbers rather than squares, about 0.03 s; at most 8 moves); F2L by turning the cube so the slot is at the front right and looking the pair up in `ALGS.f2l`, cheapest pair first, lifting a piece out of a wrong slot (R U R' or its mirror) when no pair can go straight in; OLL and PLL by trying each look's algorithms from each turn of the top and keeping the shortest that finishes the goal, so recognition can't disagree with the cube.
- **Safety:** every stage is checked against its goal before it's returned; if one failed, the answer is `{ ok: false, code: 'solver' }` and nothing is taught.
- **The algorithm list** (`ALGS`): every algorithm is for white underneath, case at the front and right. Case ids (`f2l-01`…`f2l-41`, `oll-sune`, `pll-ua`…) are permanent: seen marks and practice times will refer to them, so never reuse or renumber one; a better algorithm for the same case replaces the `alg`. The F2L table comes from `tools/f2l.js` (shortest in R, U and F that keeps the cross and other slots, then the easiest to do among those up to two moves longer); rerun it and paste over `ALGS.f2l` if `cube.js`'s square numbers ever change.

## Home, Learn and Settings (Q04)

The first screens, from prototype 1.3. Every part is a parts kit part; nothing here writes a timing (D07, D20).

| ID | Screen | How it opens |
|---|---|---|
| LL-001 | Solve (Home): level picker, Today's warm-up (Q08), Solve my cube, Just the last layer, Your path, the hold hint, and Your time once there's a starting time (D31) | The Solve tab |
| LL-002 | Learn: a heading and four widgets per level; Expert only with Show Expert on (D03, D04, D08) | The Learn tab |
| LL-003 | Settings: Where you start, Levels, the switches for finger labels, colour letters and screen IDs, the version | The gear beside the tab bar (D09), a sheet |
| LL-004 | Levels: Show Expert level | Settings › Levels, a second sheet |
| LL-005 | First open: "Can you solve a cube?" (D25) | At launch while `settings.start` is unset, or Settings › Where you start; the kit's cover |
| LL-006 | Widget explanation (D11, D12) | Holding a stage widget for the kit's 700 ms; the kit's popover |

- **Widgets** are kit list rows laid out as tiles, `.ll-widget` with `data-stage` (a `LESSONS` stage id). The line under the name: `Seen` when `seen` holds the stage's id (marked from Q05), `Start here` on the first unseen stage of that level from where the first open answer starts (Foundation's Last layer for "I get stuck on the last layer"; nothing on Foundation for "Yes"), else its count or a dash (the label VoiceOver reads leaves the dash out). Learn marks one stage only, at the level picked on Home or the next one once that's all seen. Advanced and Expert say "Coming in a later version" (Blueprint 1a), except a stage with a `set`, which shows its count and opens that set on Algorithms (`openSet`, D53). Such a stage is never marked Seen.
- **Stage ids** (`foundation.cross` … `expert.fmc`) are permanent, like case ids: seen marks refer to them.
- **First open answers** set `start` and `level`: Not yet and Last layer → Foundation, Yes → Intermediate, and opens the speed test when there's no starting time yet (Q07).
- **The gear** is a glass circle (12), 64 pt like the tab bar, 8 pt to its right. Not the kit's `.pk-search-circle`: that opens the search field.
- **Pull to refresh** (`pullToRefresh`, `refresh`): pulled 70 pt from the top of Solve or Learn (rubber band to 110 pt), it re-reads the data, redraws, and fetches the page; if it says a newer `APP_VERSION`, it reloads into it (the offline helper has already saved it). Not while an overlay is open.


## Enter cube and guided step (Q05)

From prototype 1.3's screens B, C and D. Every part is a parts kit part; the only motion of the app's own is the cube's layer turn, on the kit's `gentle` spring (D20).

| ID | Screen | How it opens |
|---|---|---|
| LL-007 | Enter your cube: one face at a time, 72 pt squares, the palette, the small unfolded cube, Next face / Check my cube | Solve my cube (LL-001) |
| LL-008 | Just the last layer: 21 squares (top face and the top row of each side), the palette, Check my cube | Just the last layer (LL-001) |
| LL-009 | Guided step: stage pill, move bars (D22), the 3D cube, moves, the move in words, the step's explanation (D12), Back and Play tiles (D24), Next move (D16), whole-screen tap zones (D18, D19, D21) | A good cube from LL-007 or LL-008, a Foundation or Intermediate widget (a lesson), Suggested next on LL-014, or Show me on LL-015 |

- **Pages:** the kit's pushed pages (10) in `#pages`, a fixed layer above the app; each is pushed over the page below it (the app's `.wrap`, or LL-007 / LL-008 under LL-009), so Back from the guided step returns to the colours you tapped in. The tab bar fades aside (`ll-away`) while one is open, and everything under the top page is `inert`, so VoiceOver and a keyboard can't reach it (0.6.1). Done pops them all and clears the colours.
- **Entering:** each face has edge bars in its neighbours' colours (`FACES[].edges`, top, right, bottom, left; D38, checked against CUBE by the tests). Faces are asked for as the prototype does: yellow on top and green facing you, then green, orange, blue and red turning the cube left, then white tipped towards you (green at the top), which is CUBE's own reading order for each face. The centre is fixed. Colours stay while the app is open and aren't saved (Q05 default).
- **The check:** `CUBE_CHECK.cube` (or `.lastLayer` with green in front). Its answer's text shows in a banner on the page, and its square is marked (`ll-wrong`) on the face it's on, which opens. Changing a square clears both. The squares are updated in place (`redraw`), so a tapped one keeps the focus.
- **Solving:** `SOLVER.solve` at Home's level; Advanced uses Intermediate (Q05 default). A solved cube says so in a toast. The banner names the lesson stages already solved ("Already solved: Cross, Corners and Middle layer. Starting at Last layer.").
- **The guided step** (`SOLVE.G`) holds every step of the run (`steps`), the step showing (`k`) and how many of its moves are done (`j`). Next does the next move; at a step's end it moves on (Next step, Next stage, then Done). Back undoes a move, or goes to the end of the step before. Play plays the rest of the step and stops, or at its end plays the step again (D16, D55), at the saved speed (`SOLVE.SPEEDS`, D37): each sets how long a turn takes, as a share of the gentle spring, and the pause after it; each Play has its own number, so one paused mid-wait ends there (0.6.1). The moves show done (lit), now (plain, with the pulsing dot) and still to come (dimmer) (D35). The pill names the lesson stage and its part (Last layer · 2 of 4); the line above the cube names the solver stage and step.
- **Lesson stages:** `SOLVE.LESSON_OF` maps each solver stage (`CUBE.STAGES`) to its `LESSONS` stage: Foundation's last layer has four parts, Intermediate's OLL and PLL two each. A lesson is a random scramble solved up to the stage before, showing only that stage's parts; it ends "Now try it on your own cube."
- **Seen:** when the last part of a lesson stage in the run is played to its end, its id goes into `seen` once (with the local date), and Home and Learn redraw.
- **The 3D cube** (`CUBE3D`): 26 pieces of six faces each, 46 px apart, held tipped to show the top, front and right (`rotateX(-27deg) rotateY(-36deg)`, as the prototype). Each sticker is the face for one CUBE square (`CUBE.POS`, `CUBE.NRM`). A turn moves the pieces in the move's layers (`CUBE.turnOf`) into a group, turns it with `MOTION.animate`, then puts them back and repaints from `CUBE.apply`, so the picture can never drift from the model. A tap during a turn finishes it at once. CSS has y pointing down, so a turn about (x, y, z) is written `rotate3d(x, −y, z, 90° × n)`; `test_solve.py` checks every move against CUBE.
- **The cube's look** (D52): a square's colour, shine and edges are `.ll-sticker::after`; the light is `.ll-shade`, a black layer whose opacity comes from `CUBE3D.shade` and is animated by `CUBE3D.shades` through a turn. The light belongs to the cube, so it turns with it on Hands and moves (`LOOK`). `.ll-cube` sits 9 px up so it looks centred; `perspective-origin` moves with it. The plastic is `--ll-plastic`; `--ll-core` is only for the flat pictures and the colour letters, which have to stay near black. Cards behind a cube use `--ll-stage-bg`.
- **Tap zones:** pointer down on the page (not a control) lights its half; letting go anywhere is next or back for that half, unless the page scrolled (D21). The body is `data-own-gesture`, so the kit's swipe back starts only from the `.ll-backedge` strip on the left edge. Next move, Back and Play count on pointer up within 24 pt of the button, even after a drag, and ignore the click that follows; a keyboard's click still counts.
- **Words for moves** (`SOLVE.say`): the standard name, then which way it goes, for all 18 letters and half turns ("R · Right face clockwise, so the right side turns up.").

## Hands and moves (Q10)

The first Foundation stage, from the prototype *Algorithms, notation and hands*. Every part is a parts kit part; the only motion is the kit's `gentle` spring (the cube) and `ripple` (the beat's dot).

| ID | Screen | How it opens |
|---|---|---|
| LL-016 | Hands and moves: the grip picture and steps, the mirror, the finger table with its pinned cube, a note on the cube, the video link, doors to the other two, Done | The Hands and moves widget (LL-001, LL-002), Home's one-time card (D40) or LL-019 › hands-door |
| LL-017 | Notation: all 18 letters in four groups and three triggers, each played on the pinned cube | LL-016 or LL-019 › notation-door |
| LL-018 | Move drills: Name the move, and Read and turn with its beat | LL-016 › drills-door |

- **The stage** has `page: 'hands'` in `LESSONS`, so `SOLVE.openLesson` hands it to `HANDS.open`. It solves nothing: leave `page` stages out of anything that lists solved stages (the skipped banner does). Only Done marks it Seen (`SOLVE.markStage`).
- **Finger labels:** `FINGERS.tag(label)` goes under every move, wherever moves are drawn; a new screen that shows moves must use it. `html.ll-nofingers` (`SET.applyFingers`) hides them all. Moves named inside a sentence have none. `FINGERS.of` gives the full entry. `test_hands.py` checks all 54 moves have one, and that each finger pulls the way `CUBE` turns that layer. The prototype's words for U and U' had the direction reversed; these are corrected.
- **B, E and S** aren't in the plan's table. B uses the ring fingers ("if one has it, a ring finger on the back"). E and S are the builder's choice (middle and index fingers) and appear only on Notation.
- **The pinned cube** (`.ll-pin`) is sticky inside `.ll-demo`, so it lets go when its list ends. `ll-pinned` adds a plain strip behind the top bar. On a phone on its side it pins beside the list.
- **Playing a move** (`HANDS.play`): each tap raises `v.run`, so a newer tap ends the older one, and always starts from a solved cube.
- **The mirror** asks for the camera only when tapped, video only, and stops it on close, on leaving the page, in the background, and if it answers after closing.
- **Name the move** always offers the move's opposite among the four. **Read and turn**'s lines are `HANDS.LINES`; `chunks` boxes the triggers. Neither is saved.
- **The beat** is made with Web Audio at the switch's tap (iOS needs one) and stops on leaving, changing drill or going to the background. The iPhone's silent switch mutes it; the dot still blinks.

## Practise (Q06)

The last layer cases to drill (D15), from prototype 1.3's Practise tab and screen F. Every part is a parts kit part; nothing here moves on its own.

| ID | Screen | How it opens |
|---|---|---|
| LL-010 | Practise: the speed test or Your time (Q07), Today's warm-up (Q08) and three set widgets, each with its case count, or how many are Seen | The Practise tab |
| LL-011 | Practise a case: the picture, Show the moves, Next case | A set widget |

- **The sets** (`PRACTISE.SETS`) are the beginner method's four sequences and `ALGS.oll` and `ALGS.pll`. Case ids are permanent, like stage ids: `seen` holds both, so they must never clash.
- **Pictures** (`PRACTISE.picture`) are never typed in. Each is a solved cube with the case's moves undone (`from`, when the picture needs other moves than the ones shown), so a better algorithm in `algs.js` redraws its picture as it needs to be held. `KINDS` says which of the 21 squares matter; the rest are grey. The order is `CUBE_CHECK.LL_SQUARES`, placed by `SOLVE.LL_AT`.
- **H and Pi** look the same from the top alone, so every set shows its side squares.
- **A round** (`deal`) is every case once, unseen ones first, each part mixed, never starting with the case just done.
- **Seen:** `SOLVE.markStage`, when the moves are shown or on Next case. The warm-up (Q08) picks from these ids.
- **Next case** has `.ll-held`, the same rule that keeps Next move in view (D45); on a phone on its side the picture is on the left.

## Daily warm-up (Q08)

Three short sequences a day (D30), from prototype 1.3's screen K. Every part is a parts kit part.

| ID | Screen | How it opens |
|---|---|---|
| LL-015 | Daily warm-up: a bar per case, the picture, name and moves, Show me on the 3D cube, Next case, then Done | Today's warm-up on LL-001 or LL-010 |

- **Which cases:** `WARMUP.STAGES` lists the sequences each lesson stage teaches. The last layer, OLL and PLL ones are `PRACTISE.SETS`; `WARMUP.OWN` has the earlier Foundation stages'. Better cross and F2L pairs have none. Ids are permanent and shared with `seen`, so they must never clash.
- **Picking** (`pick`): the Foundation stage you're on, then cases behind a Seen mark (weight 1 today, a half after a week, a third after two), then the Foundation stages before, nearest first. Never the same moves twice. `stageOn` is the stage after the last one seen, unlike Home's Start here, so a skipped stage doesn't hold it back.
- **The same three all day:** `settings.warmup`, picked when first opened that day. An id this version doesn't know means a new pick.
- **Pictures:** a case with `show` is drawn on a small 3D cube, with the pieces `show` leaves out in grey (`masked`); the rest use `PRACTISE.drawPicture`.
- **Tap zones** (D32) are `SOLVE.tapZones(page, buttons, { act, go })`, the same as the guided step's, with `SOLVE.zones()` for their markup.
- **Show me** is `SOLVE.showCase`: the guided step on one case (`G.one` is set), which marks nothing Seen and goes back to the page under it. LL-015 sits before LL-009 in `#pages`, so LL-009 opens over it.
- **The count:** Done on the last case adds today to `warmups` once. The week is Monday to Sunday by the device's clock (`dayOf`). The widget redraws when the app comes back on a new day.

## Speed test (Q07)

An average of five solves (D26 to D29), from prototype 1.3's screens H to J. Every part is a parts kit part except the timer, a plain layer that fades on `--dur-fade`.

| ID | Screen | How it opens |
|---|---|---|
| LL-012 | Speed test: a bar per solve, the last time with Do it again, the scramble, the two switches, Ready | The time widget on LL-010 or LL-001, or "Yes" on LL-005 |
| LL-013 | Timer: the look, then the running time; the whole screen is the button | Ready |
| LL-014 | Results: the average, five times, Start and Now, Suggested next, Done | The fifth solve |

- **One page:** LL-012 and LL-014 are both `#pgTest`, whose `data-screen` changes. LL-013 is `#llTimer`, after the pages in `#pages`, `hidden` while it's off.
- **Scrambles:** opening the page calls `SCRAMBLE.start()`, the only place that does. Ready waits for one, up to 10 seconds, then uses the stand-in. The scramble is held white on top and green in front, the usual way, not as the lessons hold it.
- **Taps:** it starts as the finger lifts and stops as it lands. `GUARD` ignores a tap within 0.4 s of the timer opening or 1 s of the last tap. `touchend` is cancelled so no click reaches the button behind.
- **Time** is `Date.now()`, because Safari's `performance.now()` stands still while the phone sleeps. The screen is asked to stay on (`navigator.wakeLock`).
- **Average:** `result()`, the middle three. Times are cut, never rounded up. The first test in `tests` with five good times is the starting time.
- **Level:** `level()` is Home's, but not Foundation once its last stage is Seen. It decides which stages a split test times: three for Foundation, four for Intermediate (`PARTS`).
- **Suggested next** (`suggest`): with splits, the stage furthest above its usual share (`PARTS` › `share`); without, `startHere` for the level; with every stage seen, a last layer set on Practise.
- **Retest** (D28): `due()` compares the levels finished now with those in the last test's `finished`.
- **Leaving:** ✕ on the timer keeps the scramble during the look, because the cube is still mixed that way, and makes a new one after that. An unfinished test is kept until the end of the day.

## Algorithms tab (Q11)

Every case in one place, from the prototype *Algorithms, notation and hands*. Every part is a parts kit part; the cube turns on the kit's `gentle` spring.

| ID | Screen | How it opens |
|---|---|---|
| LL-019 | Algorithms: doors to Notation and Hands and moves, the set picker, filter chips, the order, the cases | The Algorithms tab |
| LL-020 | Case: the picture, the 3D cube with Reset, Step, Play and Play speed, moves and grip, how to spot it (how to use it, for a case with words of its own), your mark, set-up moves, another way, related cases | A case's row |

- **Adding or changing a case:** `ALGS.ollFull` and `ALGS.pllFull` hold the name, group and moves. `same` points to the 2-look case that is exactly that case. Everything else follows from the moves. Ids are permanent.
- **One object per case:** `CASES.SETS` uses `PRACTISE.SETS`'s and `WARMUP.OWN`'s own cases, so a mark or a Seen means the same everywhere. The 2-look Line, L, T and Y are cases of their own, because 2-look uses their moves for several full cases.
- **F2L** moves are `ALGS.f2l`'s, with the first turn of the top changed so the corner is at the front right.
- **`CASES.spot`** words the picture. `test_algs.py` fails if two cases of a set read the same. `FIRST_LOOK` has the four written by hand.
- **`CASES.grip`** is D49's rule: `R` tilts the right thumb from the front to the top, `R'` to underneath; the left hand is the mirror. It knows nothing about U or F, so a known better grip would need an exception of its own.
- **Odds:** 216 over the number of ways round an OLL case can be met; PLL's are in `PLL_ODDS`. The test checks both add up.
- **Marks:** `CASES.setMark`. `CASES.marked('learning')` feeds `PRACTISE.setOf('learning')` and `WARMUP.pick`. An id this version doesn't know is kept.
- **The set showing** follows Home's level until the person picks one, or Learn opens one (`A.picked`).
- **Play** uses the guided step's speed (`SOLVE.speedNow`). `C.run` goes up to stop one still running, as `G`'s does. Opening a case marks nothing Seen.
- The list is Lastlayer's own, from the standard community algorithms. Nothing is copied from SolveTheCube but the way cases are grouped.

## Keyboard and VoiceOver (Q12)

`js/a11y.js` adds what the kit leaves out, without editing the kit.

- **Bars.** The kit's tab bar and segmented pickers change on a pointer's press only. A click with no press before it (Enter, Space, VoiceOver) picks the button with `Parts.select` and sends the kit's own `pk:change`, so handlers can't tell the difference.
- **Focus.** A page (`pk:push`), sheet or cover (`pk:open`) and LL-006 take the focus when they open and give it back to what opened them, found again by its data attributes when the screen has been redrawn. A new page needs nothing for this beyond being in the register, whose name becomes its label.
- **Inert.** `SOLVE.settleInert` is the one place that switches off what's underneath: the tabs and earlier pages under a page, and everything under a sheet or cover.
- **Headings.** Give a page's title `role="heading" aria-level="1"` and each `.ll-head` or `.pk-section-head` level 2.

`#layer`, where the kit puts sheets, messages and explanations, has to stay `position: fixed` over the whole screen (`css/app.css`). Without it they open off the screen, and a test that only reads their words won't notice; `test_faults.py` measures where they are.

## Offline

`sw.js` is Suki's service worker. Opening the app answers from the saved copy at once and saves the newest version in the background for the next launch; an update check (pull to refresh, from Q04) goes to the network first. A version is only saved once the page and every `?v=` file it lists have downloaded. With no signal, or no answer within 4 s, the saved copy is used. `CACHE` is `lastlayer-v1`; raise it only when the cache's shape changes. Files under `vendor/` are saved like `js/` and `css/` when `index.html` lists them with `?v=` (Q02).

## Tests

```
pip install playwright==1.56.0
python -m playwright install chromium webkit
python tests/run.py                  # everything, side by side (before every push)
python tests/run.py --browser webkit # the same in Safari's engine; GitHub runs both
python tests/run.py quick            # all but the layout sizes
python tests/run.py data offline     # just some files
```

The tests drive the real app, served from `localhost` as GitHub Pages would serve it, with motion off so nothing waits on a spring, and the timezone Europe/London. Screenshots go to `tests/output/`. `tests/harness.py` and `tests/run.py` are Suki's.

| File | Covers |
|---|---|
| `test_release.py` | The version agrees in the app, README and CHANGELOG; every file `index.html` loads exists; the newest CHANGELOG section has its Screens line; font sizes on Apple's scale; no hex colours in rules |
| `test_parts.py` | The pinned kit and cubejs against their checksums, the kit's docs beside it and its version, the load order, every settings line naming its decision, no problems, no differences, motion off reaching the kit |
| `test_screens.py` | The register's shape, IDs and order, docs links to real headings, every screen on the page registered, flows naming real screens, a missing entry showing `LL-???` |
| `test_data.py` | A fresh start, every record type and unknown fields through a load and save, bad records dropped one by one, wrong shapes, unreadable data copied aside, a newer format, no save before loading |
| `test_home.py` | First open and its three answers, Home's order and Your path, the level picker, holding a widget, the toasts, Learn and Show Expert, Settings, settings through a reload and with unknown values, pull to refresh's redraw and version check |
| `test_solve.py` | Every move's 3D turn against CUBE; a cube tapped in square by square, checked and walked to solved at Foundation, Intermediate and Advanced; Next, Back, Play, the bars, the tap zones and a drag; Seen marks through a reload; an impossible cube marked; a solved cube; Just the last layer in two taps; lessons on sample cubes; a turn with motion on |
| `test_hands.py` | A finger for every move, pulling the way CUBE turns; the table, every notation key and trigger; the mirror with a stand-in camera; both drills through a full round; the beat; Done and Seen; labels on every algorithm and 30 solves, hidden through a reload; Home's one-time card; the cube turning to the back and a tap cutting in, with motion on |
| `test_practise.py` | Every picture against its moves, no two alike in a set from any side, the beginner sequences' words; the Practise tab, holding a set; a set run through once before repeating, unseen cases first; names, moves and fingers; Seen counts through a reload |
| `test_warmup.py` | Every Foundation sequence against its picture and words; which three each kind of person gets, newer more often, the same all day; the widget; Done, the tap zones and Show me; the day saved once, the weekly count, a new day and a new week |
| `test_speed.py` | The average and how times read; five solves on the timer, a double tap, a touch over a button, Space; the worker's scrambles; Do it again, leaving partway, the same day and the next; Start and Now; splits; every suggestion rule; the widget and the retest; "Yes" at first open. The page's clock is moved on, so no solve is waited for |
| `test_algs.py` | All 57 OLL, 21 PLL and 41 F2L cases, each once, solved by their moves and second ways; set-up moves, odds, words, grips and related cases; the sets, orders and filter; Step, Reset, Play and Pause; marks through a reload, in Practise and in the warm-up |
| `test_cube.py` | Every move and its inverse, 1,000 random sequences against cubejs, notation in and out, the stage goals held different ways, real cubes passing the check and every kind of impossible cube naming a square, the 21-square view, scrambles from the worker and the stand-in when it can't start |
| `test_solver.py` | Every algorithm in `js/algs.js` solving its case, the 41 F2L cases where the table says, where the solver starts, white turned underneath, impossible cubes refused, 2,000 random cubes at each level with every stage ending in its goal and only moves a person makes, the planned cross at most 8 moves |
| `test_faults.py` | The faults fixed in 0.10.1: where sheets and messages land, taps the phone took away, a second tap on the timer, the tabs without a pointer, focus, carrying on with your own cube, lessons with every part, what the check says, small screens, midnight, two tabs, colour letters |
| `test_look.py` | The look fixes in 0.11.0: the 3D cube centred, solid, lit through every turn and clear in the dark; the arrows; Full OLL and Full PLL opening their sets |
| `test_same.py` | The consistency fixes in 0.12.0: Done, Play, Reset and the warm-up's button; what Home, Learn, Practise and Results say about the same progress; the check's words; one name for each thing |
| `test_offline.py` | Opening with no connection after one visit, only Lastlayer's own page saved, other apps' copies left alone, scrambles from the worker offline, a new version opening on the next launch, and working offline too |
| `test_layout.py` | iPhone (390, 375, on its side), iPad both ways and Mac, light and dark: no sideways scroll, no undefined, NaN or null, the launch screen gone, the kit's background, Solve my cube, the tab bar and gear on screen with the gear 8 pt away, Learn too, Enter your cube and the guided step reachable, the pinned cube in view on LL-016 and LL-017, the drill's cube and choices on screen together; a screenshot each |

### Known test issues

- The offline helper can take control after the page's last load on a busy machine; `test_offline.py` loads once more, as a phone would (from Suki).
- Playwright can't block a web worker's own downloads (`route` doesn't see them), and a missing file is a console error in WebKit, so `test_cube.py` swaps in a worker that reports cubejs didn't load, to test the stand-in.
- Asking `caches.keys()` on every frame holds up the offline helper's own use of the caches; `test_offline.py` asks every quarter of a second.
- WebKit on GitHub's machines now and then falls over by itself; `run.py` gives a file whose browser fell over one more go there, shown as a warning (from Suki's Q32).

## Releasing

1. `python tools/release.py 0.2.0` sets the version and today's date in `index.html` (and every `?v=`), the README badge and "Current version" line, and adds a CHANGELOG section.
2. Write the CHANGELOG section: an italic headline ending with the queue ID, plain-language bullets, and the `Screens:` line.
3. `python tools/release.py` checks everything agrees; `tests/test_release.py` does the same.
4. Run the full suite once, push, and check GitHub's run and Pages.

Queue-only, Render-record, docs-only and tests-only pushes take no version.

## Style

- Plain words in the app and the docs, main point first.
- Explanations in the app are formal, as Apple would word them, with no "Why" label (D12).
- Code comments say why, and name the decision or queue ID they follow.
