# Development

## Files

| Path | Purpose |
| --- | --- |
| `src/components/` | Screens, atlas, controls and postcards |
| `src/game/` | Round rules, aliases, scoring, sound and local storage |
| `src/map/` | Geometry, picking, projection, rendering and labels |
| `src/data/` | Scope membership and detailed outlines |
| `src/assets/` | Runtime cartography, textures and sprites |
| `tests/` | Game/data/rendering regression checks |
| `public/` | Shipped attribution and license notices |
| `scripts/` | Data and artwork maintenance tools |
| `docs/style-guide/` | Runtime fonts/tokens plus the original style reference |
| `docs/archive/` | Historical specifications, audits and alternate artwork |

Generated builds, dependencies and local review inputs are ignored in `.gitignore`.

## Edit sprites

Edit **`src/assets/controls/pinthatshi-pin-48.png`** directly to change the Find cursor. Keep its dimensions and transparency; use a pixel editor with smoothing off. It is the owner’s active artwork. Older pin versions are retained in the archive, not used by the game.

The airplane uses a 40px nearest-neighbor derivative of its 48px source. The other game cursors remain 48px. `scripts/import-user-sprite-edits.ps1` refreshes the globe/airplane assets; it deliberately does not overwrite the edited Find pin. Original editing sheets remain in `docs/pixel-sprites/` and `docs/cursor-sprites/`.

## Checks and release

1. Run `npm test` and `npm run build`.
2. Check desktop and phone layouts, all four modes, hints/skips, saved resume and a completion/review flow.
3. Commit only intended files. Preserve edited sprite sources and license notices.
4. Push a review branch for a Vercel preview. Merge/push main when the owner authorizes production; main automatically deploys to `pinthatshi.vercel.app`.
5. Verify the production deployment and smoke-test it.

Do not force-push shared history. This release’s main merge and production deployment were explicitly requested by the owner.

## Rendering

Phones use Mercator with pixel ratio capped at 2; desktop retains the globe. The base map uses bundled local geometry. Optional detail tiles load only at close zoom; their failure does not decide answers. SVG thumbnails omit distant geometry, and unchanged country feature states are not sent to the GPU again. Postcard rendering is independent of the live camera. Reduced motion remains supported.

## Performance maintenance — 0.7.0-alpha.1

Answer aliases are compiled once per place identity in a WeakMap; changes to ID, name or alias-array identity rebuild the entry. Treat alias arrays as immutable. Only the last normalized input is retained, so typing does not create an unbounded input cache. Capital answer descriptors are stable and use separate identities, avoiding country-alias leakage.

Find and typing answer-list elements are memoized against gameplay data, not elapsed time or input text. The typing place lookup is rebuilt only when geography changes. Keep these dependencies aligned when adding row content. Timer cadence, save semantics, map styling, assets and rule IDs are unchanged by this optimization.

A local Node microbenchmark of 253,000 comparisons with the atlas roster and four repeated inputs measured 490 ms before and 36 ms after, with 750 matches in both runs. This measures CPU answer matching only; it is not an end-to-end phone or rendering benchmark. Large MapLibre lazy chunks remain expected. Avoid shrinking geometry or sprites merely to suppress a build warning.

## Reviewed new country packs

Use the [subdivision source/import contract](subdivision-data.md). The registry enables only reviewed packs; the world chooser is not a coverage claim. Shapely is an offline import tool installed in ignored local files, with no added npm/runtime dependency. Preserve PH storage and use versioned per-country prefixes for new packs. Imported geometry remains lazy; document actual file-size and first-load limits instead of calling source coverage worldwide completion.
