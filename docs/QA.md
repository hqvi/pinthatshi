# Release QA — 9 December 2026

Release: `0.6.0-alpha.3`, Learn Countries only.

## Checks

Automated tests cover country/territory coverage, aliases, detailed outlines, scoring, skip/review, saves and clean Best records. Rendering regression checks cover unchanged GPU state updates and thumbnail culling at edges/world wrap. TypeScript and the Vite production build are required before release.

72 automated tests pass; TypeScript and production build pass. Current documentation links were checked for missing local targets.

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

## Labels and motion follow-up

- Easy selection is blue; Hard stays red. Rejected explicit answers show red input feedback with a short shake. Recognized wrong countries also show feedback after a 600ms pause; this preview adds no scoring penalty. Partial unknown text does not shake on every keystroke.
- Labels retain valid anchor-relative positions, use 30-degree candidate directions, avoid unresolved anchors and land, and use black leader dots. The existing crowded/zoomed-out label omission remains.
- Postcards reveal the paper reverse, front, image, score, stamp, time, statistics and actions in sequence. Perfect adds a finite confetti burst. Reference audio follows mute/visibility; reduced motion skips positional effects and count-up.
- Browser checks: desktop Perfect completion and replay; phone postcard at 390×844; focused typing at 390×430; Caribbean 12/13 with Barbados unobstructed in the globe view; 2D rendering; no application console errors. Sampled overlay: last 2.0ms, p95 5.6ms in that desktop session, not a device-wide performance guarantee.
- New regression checks cover stable label offsets, protected unresolved anchors/land, enclosing polygons and diagonal gaps. Owner-edited 48px pin SHA256 unchanged.

The animation is a recreation from the supplied recordings, not a claim of frame-identical timing on every device. Native keyboard/audio listening and physical handset performance still need real-device confirmation.
