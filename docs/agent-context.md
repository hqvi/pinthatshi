# Project context for the next agent

Release **0.7.0-alpha.1**, 13 December 2026. The owner authorized merging the Capitals preview (including Flags and Philippines) to main. Verify git and deployment state before assuming the release is complete.

[Production](https://pinthatshi.vercel.app) · [Repository](https://github.com/hqvi/pinthatshi) · [Roadmap](remaining-games-plan.md) · [Agent setup](agent-setup.md) · [Starter prompt](next-agent-prompt.md)

## Current collections and release scope

Countries, Capitals, Flags and Philippine Regions/Provinces are implemented and reachable directly from Home. All reuse the shared Countries components and treatment. Capitals has Country Find, City Pin, Name and Name All; Flags has Map, Name and Match. Philippines has Find, Highlighted, Outline and All for Regions/Provinces, across All Philippines/Luzon/Visayas/Mindanao.

Capitals Pin uses 150 km and three attempts. Third miss reveals the city, holds the dashed feedback trace, then advances with the place retained for Review and excluded from Learned/clean Best. Rule identity is `pin-150km-3tries`; preserve old records separately. Country Find uses the round pin; City Pin uses Farflung. Do not reintroduce crosshairs.

See [Capitals](capitals.md), [Flags](flags.md), [Philippines](philippines-map.md) and [roster policy](game-roster.md) for source conventions, unsupported cases and limitations. Easy combines Cyprus and Somalia; Hard retains separate source shapes. Preserve subject-isolated histories and all owner-edited sprites.

Release commit `ceb7800` is on main; GitHub CI passed and Vercel production is READY. The current in-app browser works after running Vite outside the restricted sandbox; native phone, final screenshot/layout, keyboard/audio and SVG provenance checks remain open. Do not turn automated test success into a claim of visual/device verification. Larger mapping chunks remain a known tradeoff. The approved roadmap describes original scope and remaining work, not permission to implement every future item.

## Architecture map

React / TypeScript / Vite, MapLibre and d3-geo; local browser persistence. No account or cloud sync. Preview and production origins have separate progress.

| Area | Entry points |
| --- | --- |
| Routing/setup | `src/App.tsx`, `src/components/CountryVariants.tsx`, `ScopeSettings.tsx` |
| Find gameplay | `src/components/FindCountries.tsx`, `src/game/session.ts` |
| Typing gameplay | `src/components/TypingCountries.tsx`, `src/game/typing-round.ts` |
| Saves and Best | `src/game/storage.ts`, `src/game/variants.ts` |
| Map/camera/labels | `src/components/InteractiveAtlas.tsx`, `src/map/` |
| Scope membership | `src/data/areas.ts`, `src/data/memberships.json` (world scopes, not subdivisions) |
| Result/export | `ResultPostcard.tsx`, `ModeResultCard.tsx` under components; `src/map/result-image.ts`, `src/game/save-image.ts` |
| Feedback/audio | `src/game/answer-feedback.ts`, `src/game/sound.ts` |
| Tests | `tests/*.test.mjs`; package scripts are authoritative |

## Current round behavior

Correct typing submits automatically. Desktop Enter and phone Lock in provide manual submission. Unknown, duplicate and out-of-scope entries are forgiving. Sequential typing holds correct feedback about 700 ms; Name All progresses immediately. Skip resets the streak and remains flagged for review. As of 13 December 2026, the owner requested a postcard after a full pass even with skips: shared gameplay finishes once every place has been answered or skipped. The last unresolved place can be skipped to finish. Name All uses Finish. Early Finish sends unfinished places to review and cannot earn Best.

Restart / Start again / Play again immediately clears Learned across the **current country atlas**, preserves Best records and other saved rounds, and has no warning dialog. Review does not clear Learned. Philippines now has separate Learned history and records; future subjects must keep their own storage too.

One clean Best requires a complete normal round with no mistakes, hints or skips. Read Best independently from saved round validity; Everything must show records too. Preserve elapsed time across pause/resume and consistent formatting. Find and typing hint statistics differ; inspect each implementation before unifying them.

## Durable owner preferences

Farflung-inspired parchment, ink, navy, red and gold with existing fonts and tactile paper surfaces. Credit Farflung and hqvi for some pixel sprites; inspiration does not grant a license to third-party assets. Preserve existing notices in CREDITS and public licenses.

No blanket cream hover or universal black/white interaction. Some navigation controls invert on click without moving; raised buttons depress. Main target highlight is green with a darker outline, no glow. Country hover is pale. Raised coastal relief appears only after resolution. Labels use black anchor dots/leaders, can have diagonal links, and should avoid concealing unresolved countries. Tiny labels may intentionally hide when zoomed out.

Owner pixel edits must survive byte-for-byte unless explicitly authorized. Active Find cursor is `src/assets/controls/pinthatshi-pin-48.png`; do not replace it from an old preview source. Editable masters and import notes are under docs/pixel-sprites and docs/cursor-sprites. UI uses the paper airplane; mode cursors apply on gameplay surfaces and corresponding selector hover, not every control.

## Responsive and performance constraints

Phones use the flat map, not the globe. Layout: top, prompt, map, compact answer/actions. While typing, hide top/prompt, keep map visible and dock input immediately above the real keyboard using viewport changes. Keep Hint reachable. Do not treat simulated viewport resizing as proof of a native keyboard test.

Name All centers the accepted country's interior in usable map space above the input, including after resize. Outline uses detailed geometry and stays centered. Caribbean previews must fit in all four mode selectors. Test narrow phones, short viewports and desktop 150% zoom.

Postcards share a design with a mode badge. Export is a postcard-only 1000 x 670 PNG, excluding sidebar and surrounding proof layout. Prepare before the share gesture; support native file share when available and download fallback; cancellation must not trigger a download.

Map module is lazy-loaded and still has a large bundle warning. Preserve geometry caches, incremental feature-state, capped phone pixel ratio, throttled/RAF overlays and local answer geometry. Optional detail tiles must not become required to answer. Do not update React state on every pointer event or claim performance improvements without measurements.

## Verification and references

The baseline release passed 76 tests, TypeScript/build and CI. This is historical evidence, not a promise that new changes pass. Native phone keyboard, audio and share-sheet behavior still need real-device verification. See [QA](QA.md), [development](development.md), [geography checklist](geography-checklist.md) and [detailed outlines](detailed-outlines.md).

Runtime style resources under docs/style-guide are required by the app. Do not delete them as unused documentation. docs/archive contains superseded proposals. Local `.preview/user-references/` captures are private/ignored evidence; do not publish them wholesale. Update this context after significant changes instead of adding a full chat transcript.

The Philippines preview now shares Learn Countries cartographic layer definitions through `src/map/atlas-style.ts`, the existing chart-grain/panel/button/map-control styles and cursor assets. Keep preview CSS limited to layout; do not restore its earlier photo texture or separate palette/hover theme.

Owner directive, 12 December 2026: Learn Countries was polished specifically to serve as the shared base for every future game and mode. Reuse its components and established details rather than redesigning or approximating them. Subject data, prompts and necessary mechanics may differ; a parallel visual/interaction system is not authorized.

## Philippines games — 12 December 2026

`#/philippines`: Regions/Provinces → four existing modes → All/Luzon/Visayas/Mindanao → play. `PhilippinesLearning` adapts the versioned local geography into the Countries components; no parallel renderer or theme. Country keys remain unchanged; PH storage is isolated by dataset prefix, with separate mode/level/scope Best and resume slots. Regions and Provinces share only PH Learned history. See [data and architecture](philippines-map.md).

Medium-detail boundaries include neutral independent-city masks, optional clipped OpenFreeMap detail, cached lazy level loads and subdivision-scale camera framing. Preserve the existing Countries behavior when extending these shared components. USA, UK, Indonesia and Canada now have development-branch subdivision packs; wider coverage remains future work. Capitals and Flags are implemented.

## Flags review branch — 12 December 2026

The owner requested complete Flags on `codex/learn-flags`, before production approval. `#/flags` offers Map, Name and Match using shared Countries engines, setup controls, map, phone CSS and postcards. Full-detail assets and approved convention exceptions are described in [Flags](flags.md). Flags Learned/records are isolated. Do not merge or promote this branch until the owner reviews it.

Owner also requested Somaliland included in Somalia for Easy. The Easy geometry is now unified; Hard remains separate. Only affected Easy Country record/resume identities gain `somalia-unified-v1`; earlier values remain stored and other scopes/subjects are unchanged. See [roster](game-roster.md).

Shared progress now displays covered/total plus found/skipped counts in the top bar across Countries, Flags, Philippines and Capitals. Failed flag loads can be retried; they cannot disable Skip or Finish. Completion opens the postcard without waiting for map-image preparation.

Answer rows now share AnswerEntry: name first, capital below in Yellowtail, compact accessible loop-arrow for retries, and normal word wrapping. The owner explicitly prohibits centre crosshairs/reticles and crosshair cursor fallbacks for current and future modes.

Cursor routing is explicitly set on each shared round root: Capitals finder modes use the Farflung cursor, Flags use the custom flag, and typing modes use Highlighted/Outline/All assets. Successful capital pins hold a dashed tap-to-city trace for 1.4 seconds without charging that viewing delay to elapsed time. Unresolved cities remain hidden.

Pin rule update (13 December 2026): allow three attempts within 150 km. A third miss automatically reveals the city, advances after the shared feedback hold, and records the place as skipped for Review, never learned or clean Best. Attempt counts survive postponing/resuming. Pin record keys include `pin-150km-3tries`; old 50 km records remain stored separately. Shared postcard stamps now size against their picture rather than the viewport to prevent text clipping.

Home/Cursors update (13 December 2026): Home directly opens Countries, Capitals, Flags and Philippines via the existing ticket styles. Country Atlas shortcut is removed; Field Guide is in the menu. Capitals Find its Country uses the Countries round pin; only Pin the Capital uses the Farflung finder cursor. Other typing and subject cursor assignments stay mode-specific. Browser capture is currently failing; desktop/mobile visual QA is outstanding before promoting main.

Worldwide Subdivisions (13 December 2026): [country-first plan](world-subdivisions-plan.md). The release was committed and promoted as `ceb7800`; GitHub CI and Vercel production succeeded. New work is on `codex/world-subdivisions`. `#/subdivisions` offers map/search selection, country isolation and a Philippines compatibility adapter. Home/menu open the new chooser; `#/philippines` routes and all storage identities remain unchanged. Unsupported countries show an isolated country preview and an explicit unavailable message. Canada is the next reviewed pack: 13 provinces/territories, all four modes and All Canada scope. Its shared-edge import retains all 35,861 source polygons; data loads on demand (6.86 MB raw / 2.46 MB gzip). Generic new-pack saves are isolated by country/version; PH keys remain unchanged. See [data pipeline and source limitations](subdivision-data.md), the plan and QA. USA, UK and Indonesia were then explicitly requested as one combined batch and are now implemented: 50 states (DC neutral), four constituent countries, and 38 provinces including all six Papua-region provinces. They appear first in the chooser and share all four modes. USA preserves Alaska/Hawaii and uses longitude wrapping for both sides of the Aleutians; UK excludes Crown Dependencies and Ireland; Indonesia uses the pinned 2026 OSM district unions rather than the obsolete 34-province geoBoundaries file. This is five playable country packs, not worldwide completion. Do not substitute another country for the owner’s requested batch. The branch was fast-forwarded to main as `51e3a53` on 14 December 2026; GitHub CI and Vercel production succeeded for that SHA. Final QA found and fixed a typing top-bar progress overflow before promotion. Further pack selection remains a separate review decision.


Subdivision architecture: `src/data/subdivision-packs.ts` is the availability registry; `SubdivisionPackLearning` in `PhilippinesLearning.tsx` shares the existing setup across the legacy PH adapter and generic packs. `src/map/subdivision-game.ts` lazily loads reviewed local geometry, retaining at most two pack/level promises. `scripts/import-subdivisions.py` consumes checksum-pinned local files with reviewed manifests under `scripts/subdivision-sources/`. Shapely is an import-time tool only. Do not enable countries merely because geoBoundaries lists coverage. Canada source metadata has an age discrepancy and a Quebec ISO error documented in the audit; do not silently change the pack version or IDs.

## Deferred sidebar preference — 13 December 2026

The owner questioned the full country-list sidebar and suggested showing only recently played countries or favorites. Keep this as a later design task; do not change the picker/sidebar contents during the current layout, zoom-limit and mobile flag-typing fixes. The owner explicitly requested bug fixes first and no additional country expansion in this pass.
