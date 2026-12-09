# Release QA — 9 December 2026

Release: `0.6.0-alpha.2`, Learn Countries only.

## Checks

Automated tests cover country/territory coverage, aliases, detailed outlines, scoring, skip/review, saves and clean Best records. Rendering regression checks cover unchanged GPU state updates and thumbnail culling at edges/world wrap. TypeScript and the Vite production build are required before release.

69 automated tests pass; TypeScript and production build pass. Current documentation links were checked for missing local targets.

| Browser check | Result |
| --- | --- |
| Phone pickers: Highlight / Outline / Name All | Caribbean image top gap = 0px in all three; no horizontal overflow |
| Hard selected state | Red background (`#b8322b`) with light text |
| Short-phone typing, 375×380 | Map and input/actions remain visible; invalid submission and Skip work |
| Highlight | Both hint stages and accepted typed answer work; phone remains 2D |
| Name All | Full 5-country round, Perfect postcard and immediate Play again work |
| Desktop Find | Full 5-country keyboard round produces Perfect and correct 5/5 score; globe retained |
| Home Field Guide | CSS transform is none; slanted frame is vector-rendered |
| Console | No application errors observed in the tested rounds |

The picker now contains 2,906 thumbnail country paths instead of roughly 11,000 from the former all-geography-per-card renderer. Country-state tests confirm unchanged values do not invalidate either GPU source. Optional detail tests confirm no detail source is initialized before zoom 5. Find’s display/save tick is once per second; answer/pause/leave handlers retain elapsed-time flushing.

Removed three unimported prototype components, byte-identical runtime sprite duplicates and stale ZIP exports. Historical documents and alternate edited pins were archived, not discarded. Local review inputs were kept under ignored `.preview/user-references/`. The owner-edited 48px pin is used directly and the importer cannot overwrite it.

Production deployment is triggered by the authorized main push and checked separately after this commit.

## Known limits

- Native phone keyboard behavior and hardware FPS need real-device feedback; a resized browser is not an actual handset.
- Find counts hinted countries; typing modes count hint requests. This statistics difference remains compatible with earlier saves.
- The map renderer has a large build chunk. It loads separately from the initial UI; this release reduces rendering work without claiming a measured FPS guarantee.
- Progress is per browser/origin; previews and production do not share saves. No cloud sync exists.
- Optional network detail tiles may be unavailable; local quiz geography remains usable.
