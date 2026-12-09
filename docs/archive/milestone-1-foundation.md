# Milestone 1 — measured UI foundation

Branch: `codex/learn-countries-experience`.

## Delivered

The application now loads a shared experience foundation after the existing alpha styles. It defines measured paper/accent tokens, type scales, focus rings, hard shadows, press timing, and disabled states. Newsreader is bundled locally with its OFL notice and used for country prompts. Existing geography/game behavior remains connected.

Shared buttons, scope cards, sound controls, timer, hint, list text, map controls and section headings use these values. The desktop scope panel now uses the measured `clamp(400px, 38vw, 520px)` width so the title has sufficient room. A browser-discovered Hint contrast problem and timer clipping were fixed before delivery.

## Verification

- All 37 existing tests pass.
- TypeScript and the production build pass. The existing map-bundle size warning remains.
- Browser navigation checked: Home, game library, scope picker, Central Asia play.
- Actual Newsreader font loaded. Desktop prompt computed values match the live reference: weight 500, size 30px, line height 35px.
- At 375×812, prompt computes to 23px/28px with no horizontal document overflow.
- At 1920×1080, the prompt remains 30px/35px with no horizontal overflow.
- Screenshots inspected for picker, desktop round and phone round. Captures were returned in the browser tool; durable image export remains pending.

## Remaining reference differences

This is a foundation checkpoint, not a completed visual match. Home/library composition still comes from the alpha. Play still uses the alpha's sidebar sizing and compact layout instead of the measured aspect-ratio layout. Progress tick dimensions, list ordering/spacing, dock spacing and intermediate widths need the screen-layout milestone. The scope title and controls use measured styling, but overview content and coverage controls still need layout reconciliation.

The existing globe has different framing, fills, coastline/texture density and map overlays from the 2D reference. The persistent 2D/globe toggle and matching previews are not implemented yet. Motion/sound and the three typing variants remain later milestones. Native touch, real software-keyboard layouts, and listening comparisons are not verified by this checkpoint.

Next milestone: Home and the country variant/scope screens, preserving the playable Find Countries route.
