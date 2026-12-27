# Lastlayer · Render queue

The one live list of planned work. Nothing here is built until Ivan says **render** for the named item, and then **build**.
States: `Awaiting Render` · `Approved — awaiting Build` · `Building` · `Shipped` · `Blocked`.
Items are `Q## · Subsystem: Feature`. IDs are never reused. Each item takes the next minor version when it's built.
**Release order** (below the table) is the order to build in. Render places the item in it, with "needs Q##" for anything that must ship first, ends its line with the approval stamp, and fills the item's **Size** in the table. The Build that ships an item removes it from Release order in the same push.

The plan for version 1 is the Blueprint of 18 Dec 2026 (summarised in [HANDOFF.md](HANDOFF.md#version-1-blueprint)). Planned screen IDs assume this order.

| ID | Item | State | Size | Prototype | Notes |
|---|---|---|---|---|---|
| Q01 | Setup: Repo and docs | Shipped · 0.1.0 | Light to medium | none | Skeleton, docs, register, tests and GitHub run, offline shell, parts kit 1.4.0, from Suki 2.42's foundations |
| Q02 | Cube: Model and check | Shipped · 0.2.0 | Medium | none | Cube model, moves, the square check, scrambles. No screens. Needs Q01 |
| Q03 | Solver: Teaching solver | Shipped · 0.3.0 | Heavy | none | Foundation and 2-look stages, Lastlayer's own algorithm list, tested on thousands of random cubes. No screens. Needs Q02 |
| Q04 | Screens: Home, Learn, Settings | Shipped · 0.4.0 | Medium | [Prototype 1.3](https://claude.ai/artifact/FzRGu6PLhZBUakfJzG5LvL) | LL-001 to LL-006, tab bar, first open, widget explanations, saved settings. Needs Q01 |
| Q05 | Solve: Enter cube and guided step | Shipped · 0.5.0 | Heavy | same | LL-007 to LL-009, the 3D cube, tap zones. Needs Q03 and Q04 |
| Q06 | Practise: Last layer cases | Shipped · 0.7.0 | Medium | same | LL-010 and LL-011, side stickers on PLL cases. Needs Q05 |
| Q07 | Speed test: Test, timer, results | Shipped · 0.9.0 | Medium | same | LL-012 to LL-014, the suggestion rule, Your time widget. Needs Q02 and Q04 |
| Q08 | Warm-up: Daily warm-up | Shipped · 0.8.0 | Medium | same | LL-015, case picking, weekly count. Needs Q06 |
| Q09 | Release: Backups and full check | Awaiting Render | Medium | none | Backup export and import, reset, the full check, Atlas states. 1.0.0. Needs Q01 to Q08 |
| Q10 | Learn: Hands and moves | Shipped · 0.6.0 | Medium to heavy | [Algorithms, notation and hands](https://claude.ai/artifact/CkKh8ixcWKJ5xib9bz7HjJ) | LL-016 to LL-018: grip, one finger per move, notation, move drills, finger labels under every move. Needs Q05 |
| Q11 | Learn: Algorithms tab | Shipped · 0.10.0 | Heavy | [Algorithms, notation and hands](https://claude.ai/artifact/CkKh8ixcWKJ5xib9bz7HjJ) | Every case in one place, with case pages. LL-019 and LL-020. Needs Q06 |
| Q12 | App: Fixes from the 0.10.0 fault hunt | Shipped · 0.10.1 | Heavy | none | Faults 1 to 25 of [Lastlayer 0.10.0 faults](https://claude.ai/artifact/FeXX3uGJ9GDsXQnGsSQCVK). Needs Q11 |
| Q13 | App: Cube look, arrows and full sets | Shipped · 0.11.0 | Medium | [Lastlayer look review](https://claude.ai/artifact/5MNrhhxk4B1KdzZEB1YUL7) | Findings 68 to 72, 58 and 59 of the look review of 0.10.1. Needs Q12 |
| Q14 | App: Consistency fixes | Approved — awaiting Build | Heavy | [Lastlayer inconsistencies](https://claude.ai/artifact/DDUBTb7fRsU2degLvexoaH) | The 48 inconsistencies found in 0.11.0. Needs Q13 |

## Release order

Build top to bottom; each still needs its own **render** and **build**. One line per item: `N. Q## — reason`, with "needs Q##" for anything that must ship first.

Ivan agreed this order on 23 Dec 2026 ("lets act on those already planned. im happy with the build order"). The warm-up now comes before the speed test. Each item is recorded and built in its own thread, once the one before has shipped.

1. Q14 — the 48 consistency fixes, needs Q13 (Ivan, 27 Dec 2026)

Q09, the 1.0.0 release, is next to **render**.

## Decided

- 18 Dec 2026: version 1 follows the Blueprint's six defaults (Ivan: "go with the defaults for all"): Foundation and Intermediate taught in full, Advanced and Expert widgets saying "Coming in a later version"; Lastlayer's own teaching solver, with cubejs only for scrambles; "Suggested next" by share of the solve with splits, else the first unseen stage of your level; the grown file layout from day one; parts kit 1.4.0 pinned; the purpose line in the README.
- 18 Dec 2026: Lastlayer starts by copying Suki's foundations, not from a separate app starter repo (Ivan, on the card). A starter can be pulled out later, once Lastlayer shows which parts really repeat.

## Not scheduled

Ranked against [README › What it's for](README.md#what-its-for): does it get you solving on your own, faster, with less fuss? Within a tier, newest last.

**Priority 2 · Helps**
- Camera scanning of the cube's faces (added 18 Dec 2026, from the Recon). *Why:* tapping in 54 colours is the slowest part of getting help.
- "I got lost" on the guided step: mid-solve, enter only what looks wrong and carry on from there (added 23 Dec 2026; Ivan: "i got lost seems good", for after the planned items). *Why:* one slip today means tapping in the whole cube again.

**Priority 3 · Polish**
- The "shortest answer" computer solve as an extra (added 18 Dec 2026, from the Recon). *Why:* interesting, but it teaches nothing a person can follow.

**Parked · Doesn't fit**
- Smart cubes over Bluetooth (18 Dec 2026). *Why:* Safari on iPhone has no Web Bluetooth.
- Reminders and daily streaks (22 Nov 2026, D28, D30). *Why:* Ivan chose a weekly count and no reminders.
- Search (16 Nov 2026, D10). *Why:* left out of version 1 at Ivan's word.
