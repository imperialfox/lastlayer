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
| `index.html` | Head tags (no zoom, safe areas, Home Screen app, launch images), the launch screen, `#app`, `#layer`, the version, and the scripts in load order |
| `css/parts-kit.css`, `js/parts-kit.js` | The parts kit 1.4.0, pinned and never edited ([Parts kit](#parts-kit)) |
| `css/app.css` | Lastlayer's styles: the page, safe areas, the launch screen, the empty Home |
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
| `js/app.js` | `render()`: draws `#app` (the empty Home at 0.1.0) |
| `js/boot.js` | Starts the app: loads data behind the launch screen, draws, fades the launch screen, registers `sw.js`. Always last |
| `sw.js` | Offline support ([Offline](#offline)) |
| `vendor/cubejs/` | cubejs 1.3.2, pinned, loaded only by the scramble worker |
| `tools/release.py` | Sets or checks the version everywhere ([Releasing](#releasing)) |
| `tools/f2l.js` | Works out the F2L case table in `js/algs.js` (`node tools/f2l.js`) |
| `tools/splash.py` | Makes `splash/*.png` from `icon-512.png` and prints their `<link>` tags |
| `tests/` | The test suite ([Tests](#tests)) |

### Load order

`register.js` → `parts-kit.js` → `parts.settings.js` → `motion.js` → `storage.js` → `helpers.js` → `cube.js` → `check.js` → `algs.js` → `solver.js` → `scramble.js` → `app.js` → `boot.js`. The worker and the cubejs files are listed in `index.html` as `prefetch` links with their `?v=`, so the offline copy saves them with each version. New feature files go before `boot.js`.

## Saved data

Everything stays on the device. `js/storage.js` loads it, checks it and saves it.

| Key or record | What it holds | Since | In backups | Retired |
|---|---|---|---|---|
| `lastlayer` | All app data as one JSON object: `format` (1), `settings`, `seen`, `tests`, `warmups` | 0.1.0 | yes (from Q09) | |
| `lastlayer` › `settings` | Starting point, level, Show Expert, look and splits defaults (filled from Q04, Q07) | 0.1.0 | yes | |
| `lastlayer` › `seen` | `[{ id, date }]`: stages and cases marked Seen (from Q05, Q06) | 0.1.0 | yes | |
| `lastlayer` › `tests` | `[{ id, date, scramble, solves: [{ ms, splits? }] }]`: speed tests (from Q07) | 0.1.0 | yes | |
| `lastlayer` › `warmups` | `[{ date }]`: days a warm-up was done, for the weekly count (from Q08) | 0.1.0 | yes | |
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

Every screen, sheet and overlay has a permanent ID, `LL-001` onwards, in `js/register.js`; its main parts have names (`LL-001 › solve-button`) and the main journeys have flow IDs (`F-01`). The register is empty at 0.1.0: Q04 builds the first screens and takes LL-001 onwards in the order planned in [HANDOFF › Version 1 Blueprint](HANDOFF.md#version-1-blueprint).

- Each screen's root element gets `data-screen` from `SCR.mark(el, key)`; a key missing from the register shows `LL-???` and a console warning.
- Each entry: `id`, `name`, `key`, `area`, `code`, `aliases`, `docs` (a heading in this file or the README), `status` (`Live` or `Retired in x.y`) and `parts`.
- IDs are never reused or renumbered. Anything removed stays, marked Retired. Renaming or moving a screen changes only its line.
- Part names are lower case with hyphens and say what the part is, not where it sits (`done-button`, not `bottom-right-button`).
- Every version's CHANGELOG section has a `Screens:` line listing the screens it changed, or `none`.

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
| D18 | Guided step tap zones: right half next move, left half back, with a subtle highlight and nudge |
| D19 | Tap zone motion uses only the kit's curves and durations |
| D20 | Every part takes its motion from the kit, with no differences; the cube turn uses the `gentle` spring |
| D21 | Tap zones cover the whole guided step; a move over 10 pt is a swipe |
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

## Cube model and check (Q02)

No screens; Q03's solver and every screen from Q05 stand on these.

- **A cube is a 54-letter string** of colours (`W Y G B R O`) in the order U R F D L B, each face read row by row as you look at it (top face with the back edge at the top, bottom face with the front edge at the top). That is cubejs's order, so the tests compare the two square for square. `CUBE.SOLVED` is held as the lessons hold it: yellow top, white bottom, green front, orange right, red left, blue back.
- **Moves are worked out from geometry**: every square has a position and a direction (`CUBE.POS`, `CUBE.NRM`), and a move turns the squares in its layers a quarter turn. All 18 letters (U R F D L B, M E S, x y z, u r f d l b) come from one table of which face each turns like and which layers it takes. M follows L, E follows D, S follows F, as in cubejs and WCA notation.
- **Notation:** `CUBE.parse` reads `R`, `R'`, `R2`, `Rw`/`r`, `X` as `x`, `’` and `′` as `'`, brackets with repeats (`(R U R' U')3`), spaces optional, and throws an error with a plain message and its position (`e.at`). `print` writes `r` for wide moves. `simplify` merges same-letter moves across moves on the same axis (all moves on one axis commute).
- **Stage goals** (`CUBE.goals`) each include the stages before them and work however the cube is held: the base is the face with the white centre. Foundation: cross, corners, twoLayers, topCross, topEdges, cornersPlaced, solved. Intermediate: cross, twoLayers, topCross, topFace, cornersMatched (allows a turn of the top), solved. `CUBE.firstUnsolved(s, level)` gives the first unfinished one.
- **The check** (`CUBE_CHECK.cube`, `CUBE_CHECK.lastLayer`) answers `{ ok }` or `{ ok: false, code, square, text }`, codes in check order: `empty`, `centres`, `count`, `piece`, `duplicate`, `flip`, `twist`, `swap`. The square named is found by trying single changes or swaps and keeping the one that leaves the cube valid with the most pieces in place, so on a nearly solved cube it's the square really at fault; on a scrambled one it's a reasonable guess. The 21-square view is the top face then the top rows of front, right, back and left (`CUBE_CHECK.LL_SQUARES`), with the first two layers taken as solved and `front` the front centre's colour (green when not given). It only ever names one of its 21 squares.
- **Scrambles:** `SCRAMBLE.start()` (boot calls it 1.5 s after opening) starts `js/scramble.worker.js`, which loads cubejs, spends about 2 s getting ready, and keeps three scrambles waiting. `SCRAMBLE.get()` never waits: `{ moves, from: 'cubejs' }`, or `from: 'random'` (25 moves, no face twice running, no three on one axis) before then or if the worker can't start. `SCRAMBLE.next(ms)` waits up to `ms` for a cubejs one.
- The colour words and square names in the check's messages ("the top-left square on the front face") are the ones the screens should use too.

## Teaching solver (Q03)

No screens; the guided step (Q05), Practise (Q06) and the warm-up (Q08) stand on it. It follows the lessons and never searches for the shortest answer, because a step a person can't follow teaches nothing.

- **`SOLVER.solve(s, level)`** (`'foundation'` or `'intermediate'`) checks the cube with `CUBE_CHECK.cube` first and returns its answer if it's impossible. Otherwise `{ ok, level, stages, moves, count }`: each stage is `{ id, name, text, moves, steps }`, ids being `CUBE.STAGES` goals, and each step `{ moves, text }` plus `alg` and `times` when it repeats a short sequence, or `case` (an `ALGS` id) when it comes from the list. Finished stages are left out, so the first stage is where the person is. `SOLVER.next(s, level)` is that first stage, or null when solved. Names (`SOLVER.NAMES`) and texts are the lessons' words; texts are formal, with no "Why" label (D12).
- **Holding the cube:** the first step turns the whole cube white side down if it isn't (x or z). After that the only whole-cube turns are y, so white stays underneath.
- **Foundation:** the cross one edge at a time (each the shortest way to add that edge to the ones in place, from small distance tables built the first time); corners by turning the cube so the slot is at the front right, the top until the corner is above it, then R U R' U' until it's in; middle edges by U R U' R' U' F' U F or its mirror; then the four last-layer parts with one sequence each (`ALGS.foundation`). Twisting corners turns only the top between corners, so the lower layers come back at the end.
- **Intermediate:** the cross from a full distance table (331,776 entries, about 0.1 s to build, at most 8 moves); F2L by turning the cube so the slot is at the front right and looking the pair up in `ALGS.f2l`, cheapest pair first, lifting a piece out of a wrong slot (R U R' or its mirror) when no pair can go straight in; OLL and PLL by trying each look's algorithms from each turn of the top and keeping the shortest that finishes the goal, so recognition can't disagree with the cube.
- **Safety:** every stage is checked against its goal before it's returned; if one failed, the answer is `{ ok: false, code: 'solver' }` and nothing is taught.
- **The algorithm list** (`ALGS`): every algorithm is for white underneath, case at the front and right. Case ids (`f2l-01`…`f2l-41`, `oll-sune`, `pll-ua`…) are permanent: seen marks and practice times will refer to them, so never reuse or renumber one; a better algorithm for the same case replaces the `alg`. The F2L table comes from `tools/f2l.js` (shortest in R, U and F that keeps the cross and other slots, then the easiest to do among those up to two moves longer); rerun it and paste over `ALGS.f2l` if `cube.js`'s square numbers ever change.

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
| `test_cube.py` | Every move and its inverse, 1,000 random sequences against cubejs, notation in and out, the stage goals held different ways, real cubes passing the check and every kind of impossible cube naming a square, the 21-square view, scrambles from the worker and the stand-in when it can't start |
| `test_solver.py` | Every algorithm in `js/algs.js` solving its case, the 41 F2L cases where the table says, where the solver starts, white turned underneath, impossible cubes refused, 2,000 random cubes at each level with every stage ending in its goal and only moves a person makes, the planned cross at most 8 moves |
| `test_offline.py` | Opening with no connection after one visit, scrambles from the worker offline, a new version opening on the next launch, and working offline too |
| `test_layout.py` | iPhone (390, 375, on its side), iPad both ways and Mac, light and dark: no sideways scroll, no undefined, NaN or null, the launch screen gone, the kit's background; a screenshot each |

### Known test issues

- The offline helper can take control after the page's last load on a busy machine; `test_offline.py` loads once more, as a phone would (from Suki).
- Playwright can't block a web worker's own downloads (`route` doesn't see them), and a missing file is a console error in WebKit, so `test_cube.py` swaps in a worker that reports cubejs didn't load, to test the stand-in.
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
