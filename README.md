# Lastlayer

![Version 0.5.1](https://img.shields.io/badge/version-0.5.1-blue)

**Current version: 0.5.1 · 21 Dec 2026.** See the [changelog](CHANGELOG.md) for what's new.

Lastlayer teaches you to solve a Rubik's cube yourself, step by step, starting at the stage you're stuck on: the beginner layer-by-layer method first, then 2-look CFOP. It's a Home Screen web app for iPhone, iPad and Mac, and works offline.

## What it's for

Help you solve the cube yourself, a little faster each week, without looking anything up.

**The test for every new idea:** does it get you solving on your own, faster, with less fuss?

## What it does

Version 0.4.0 opens with one question, "Can you solve a cube?", then shows two tabs and a Settings gear beside them: **Solve**, with the level picker and Your path, and **Learn**, with every level's stages. Touch and hold a stage to see what it does. Behind them are the cube model and the teaching solver. The rest arrives one queue item at a time ([RENDER_QUEUE.md](RENDER_QUEUE.md)):

- **Solve my cube:** tap in your cube's colours and be walked through it, one move at a time, from the first stage that isn't solved.
- **Just the last layer:** tap in only the top, for when the first two layers are done.
- **Learn:** Foundation (the beginner method) and Intermediate (2-look CFOP), each stage shown on a 3D cube, then tried on your own.
- **Practise:** last layer cases, one at a time.
- **Speed test:** an average of five solves from fair scrambles, compared with your starting time, and a suggestion for what to learn next.
- **Daily warm-up:** three cases, about two minutes, done slowly.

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
- iOS can clear a website's storage if it isn't opened for a few weeks. Backups arrive with Q09.
- This repository and its website are public. Don't add private or licensed content.

## Adapting it

See [MAINTAINING.md](MAINTAINING.md) for how the code fits together, the tests and releasing.

## Stack and licence

Vanilla HTML, CSS and JavaScript with no frameworks or build step, a web app manifest and a service worker, hosted on GitHub Pages. Its foundations (launch, offline support, saved data, tests and releasing) come from Suki, which took them from Vocal Sessions. Its parts and motion come from the parts kit, [imperialfox/parts-kit](https://github.com/imperialfox/parts-kit) 1.4.0 (MIT, its licence in `tools/parts-kit/`), whose numbers follow [sdegenaar/liquid_glass_widgets](https://github.com/sdegenaar/liquid_glass_widgets) (MIT). Scrambles come from [cubejs](https://github.com/ldez/cubejs) 1.3.2 (MIT, in `vendor/cubejs/`). Licensed under MIT; see [LICENSE.txt](LICENSE.txt).
