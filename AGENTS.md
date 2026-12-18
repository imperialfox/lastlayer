# Repository guidance

Lastlayer is one of Ivan's Home Screen web apps. Its stages (Recon, Blueprint, Render, Build, Debrief) work as in Vocal Sessions and Suki: [HANDOFF.md](HANDOFF.md) says how work moves, [RENDER_QUEUE.md](RENDER_QUEUE.md) is the one live list of planned work, and [MAINTAINING.md](MAINTAINING.md) says how the app is built.

## Render approval

Whenever Ivan explicitly says **Render** for a queued item, whichever assistant receives it must follow [the Render approval workflow](.agents/skills/render-approval/SKILL.md) and update the shared GitHub record directly. Render approves that item's exact scope only; it does not authorize implementation. A separate **Build** instruction is required before implementation.

## Screen IDs

Every screen, sheet and main part has a permanent ID (`LL-001`, `LL-001 › solve-button`) and the main journeys have flow IDs (`F-01`), all in `js/register.js`. Use them in notes, wireframes, prototypes, handoffs and Debriefs, pair an ID with its name on first mention, and add, rename or retire them as [MAINTAINING › Screen IDs](MAINTAINING.md#screen-ids) says. IDs are never reused or renumbered.

## Parts kit

Every part takes its look and motion from the pinned parts kit (`css/parts-kit.css`, `js/parts-kit.js`, kit 1.4.0). Never edit the kit here; see [MAINTAINING › Parts kit](MAINTAINING.md#parts-kit).
