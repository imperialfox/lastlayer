# Changelog

All notable changes to Lastlayer, newest first. Version numbers follow **major.minor.patch**: major = redesign, minor = features (each queue item takes the next minor version), patch = fixes. Each version's headline ends with its queue ID, and its **Screens** line lists every screen it changed by ID, or says none.

## 0.1.0 · 18 Dec 2026
*The foundation: launch, offline, saved data and tests (Q01)*

- The app opens to an empty Home behind its launch screen, and works offline after the first visit. A new version is saved in the background and opens on the next launch.
- Saved data has its one key, `lastlayer`, checked record by record: a bad record is dropped on its own, data that can't be read is copied aside first, and nothing saves before loading has finished.
- Parts kit 1.4.0 is pinned in, with Lastlayer's settings (every decision's line with its ID), and cubejs 1.3.2 is pinned for scrambles (used from Q02).
- The screen register is in place, empty until Q04 builds the first screen.
- The tests run in Chrome's and Safari's engines on GitHub, with Playwright 1.56.0.
- Built from Suki 2.42's foundations (launch, offline helper, storage rules, motion helpers, test harness and runner, release script).

Screens: none
