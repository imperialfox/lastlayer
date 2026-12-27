# Lastlayer

![Version 0.12.0](https://img.shields.io/badge/version-0.12.0-blue)

**Current version: 0.12.0 · 27 Dec 2026.** See the [changelog](CHANGELOG.md) for what's new.

Lastlayer teaches you to solve a Rubik's cube yourself, step by step, starting at the stage you're stuck on: the beginner layer-by-layer method first, then 2-look CFOP. It's a Home Screen web app for iPhone, iPad and Mac, and works offline.

## What it's for

Help you solve the cube yourself, a little faster each week, without looking anything up.

**The test for every new idea:** does it get you solving on your own, faster, with less fuss?

## What it does

Lastlayer opens with one question, "Can you solve a cube?", then shows four tabs and a Settings gear beside them: **Solve**, with the level picker and Your path, **Learn**, with every level's stages, **Practise**, with the last layer cases, and **Algorithms**, with every case. Touch and hold a stage to see what it does. Behind them are the cube model and the teaching solver. The rest arrives one queue item at a time ([RENDER_QUEUE.md](RENDER_QUEUE.md)):

- **Hands and moves:** how to hold the cube, which finger turns each move, the notation, and two short drills. The finger for each move shows under it everywhere in the app, unless you switch that off in Settings.
- **Solve my cube:** tap in your cube's colours and be walked through it, one move at a time, from the first stage that isn't solved.
- **Just the last layer:** tap in only the top, for when the first two layers are done.
- **Learn:** Foundation (the beginner method) and Intermediate (2-look CFOP), each stage shown on a 3D cube, then tried on your own.
- **Practise:** the last layer cases, one at a time in a mixed order. Name the case from its picture, then check its moves.
- **Algorithms:** every F2L, OLL and PLL case, with the 2-look and beginner ones: how to spot it, its moves and fingers, and a 3D cube that plays it. Mark the ones you're learning and they come up in Practise and the warm-up.
- **Daily warm-up:** three short sequences a day from the cases you're learning, the stage you're on and what you've already seen, about two minutes, done slowly and never timed. It counts the days you've done this week.
- **Speed test:** an average of five solves from fair scrambles, compared with your starting time, and a suggestion for what to learn next. Tap anywhere to start and stop. Stage splits compare each part of your solve with its usual share, to choose that suggestion.

## Offline

Open Lastlayer once while online. After that it opens straight away from the copy saved on your device, even with no signal, and fetches any new version in the background for the next launch.

## Add it to your Home Screen

**iPhone or iPad**
1. Open the Lastlayer website in Safari.
2. Tap the Share button (the square with an arrow).
3. Tap **Add to Home Screen**, then **Add**.

**Mac**
1. Open the Lastlayer website in Safari.
2. Choose **File › Add to Dock**.

## Changing the icon safely

iOS only reads the icon and launch screen when the app is added to the Home Screen. To pick up a new icon, remove Lastlayer from the Home Screen and add it again from Safari. From 1.0.0, export a backup in Settings first and restore it afterwards.

The launch images in `splash/` are made from `icon-512.png` by `python tools/splash.py`.

## Your data and privacy

- Everything stays on your device, in the browser's storage. There's no account, server or cloud sync, and Lastlayer never contacts anything but its own website.
- The mirror in Hands and moves shows the front camera on screen only while it's open. Nothing is recorded, saved or sent.
- One link in Hands and moves opens a video page on another website, only when you tap it.
- iOS can clear a website's storage if it isn't opened for a few weeks. Backups arrive with Q09.
- This repository and its website are public. Don't add private or licensed content.

## Adapting it

See [MAINTAINING.md](MAINTAINING.md) for how the code fits together, the tests and releasing.

## Stack and licence

Vanilla HTML, CSS and JavaScript with no frameworks or build step, a web app manifest and a service worker, hosted on GitHub Pages. Its foundations (launch, offline support, saved data, tests and releasing) come from Suki, which took them from Vocal Sessions. Its parts and motion come from the parts kit, [imperialfox/parts-kit](https://github.com/imperialfox/parts-kit) 1.4.0 (MIT, its licence in `tools/parts-kit/`), whose numbers follow [sdegenaar/liquid_glass_widgets](https://github.com/sdegenaar/liquid_glass_widgets) (MIT). Scrambles come from [cubejs](https://github.com/ldez/cubejs) 1.3.2 (MIT, in `vendor/cubejs/`). Licensed under MIT; see [LICENSE.txt](LICENSE.txt).
