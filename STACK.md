# pinthatshi — proposed implementation stack

Status: approved by the user's instruction to proceed with the first version. SPEC.md is approved; application changes are on `codex/learn-countries-experience`.

## Tools and roles

| Tool | Role | Decision |
| --- | --- | --- |
| React + TypeScript | Screens, shared controls, typed game state and variant rules | Keep the existing installation |
| Vite | Local development and static production build | Keep; no framework migration |
| MapLibre GL JS | Interactive 2D atlas and 3D globe, camera, geographic layers and picking | Keep; extend the existing globe renderer with a persistent 2D/3D switch |
| Canvas + SVG | Atlas effects, aligned feedback, plaques, silhouettes, previews and postcard capture | Keep existing helpers; make them projection-aware where needed |
| CSS + Web Animations API | Exact design tokens, responsive layout, transitions and cancellable motion | Use browser features; no animation dependency initially |
| Web Audio API | Independently synthesized interaction and completion sounds | Extend the existing sound module |
| Natural Earth | Versioned local country, territory and coastline geometry | Retain existing independently sourced data and explicit memberships |
| Browser localStorage | Preferences, unfinished rounds, missed-country review and records | Keep versioned records; tolerate unavailable storage |
| Local font files | VT323, Bungee, Newsreader and reference script/display families | Retain existing licensed fonts; add Newsreader with its OFL notice |
| Node test runner + TypeScript + Vite build | Game/data tests, type checking and production validation | Use existing checks; add focused tests for new rules |

No backend, account, database service, deployment or paid API is needed for the requested private game. A small d3-geo runtime dependency was added for horizon-safe spherical SVG previews; this avoids creating a separate WebGL context for every scope card. Its orthographic projection is documented in the [official D3 reference](https://d3js.org/d3-geo/azimuthal#geoOrthographic). MapLibre already supports globe rendering; a separate Three.js renderer would duplicate geographic rendering and complicate synchronization. Official reference: [MapLibre globe design](https://github.com/maplibre/maplibre-gl-js/blob/main/developer-guides/globe.md).

## Reuse and necessary changes

The current alpha already has a working Find Countries session, Natural Earth geometry, local records, map controls, sounds, results, and a globe checkpoint. Extend these instead of restarting.

Changes must reach navigation, variant selection, all previews, scope selection, the renderer, input controls, session rules, persistence keys, feedback and results. Add a small typed variant identifier and shared answer handling; keep map camera/rendering independent from quiz scoring. Future subjects can supply different pools/prompts without replacing the country renderer.

Known gaps include the persistent view toggle, three typing variants, exact reference layouts/typography, distinct-wrong-country handling, all-run speed records, and projection-safe effects/capture. Existing tests do not prove visual fidelity or touch behavior.

## Delivery order

1. Measured tokens, fonts, base controls and responsive shell.
2. Home, country variant chooser and scope screens with persistent view preference.
3. Shared 2D/globe behavior and previews; preserve working geographic interaction.
4. Find Countries rules, hints, records, results and missed-place review.
5. Motion/audio refinement and mute persistence.
6. Highlighted naming, Outline, then Name All using the shared round system.

Each milestone gets relevant checks and a reference/build comparison. The user subsequently requested uninterrupted implementation and delegated remaining decisions, so milestone checkpoints are documented without approval pauses. Reference audit gaps remain listed in SPEC.md; device/audio limitations must not be disguised as verified fidelity.

The seven-day window is a prioritization constraint, not a guarantee of an exact match. Reusing the alpha and avoiding new infrastructure puts effort into the requested game.

## Baseline verification

On 6 December 2026, all 37 existing tests passed. TypeScript checking and the production build passed. Vite reported a large-chunk warning for the map bundle; loading/performance remains a delivery check, not a build failure. These checks ran before application edits.
