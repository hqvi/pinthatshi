# Worldwide Subdivisions implementation plan

Status: country-first flow requested by the owner on 13 December 2026. This is the full implementation brief, not a claim that worldwide subdivision data is available. Philippines is the first playable pack. Build and review one milestone at a time.

## Player flow

Home → Learn Subdivisions → choose a country on the map or through search → isolate that country → choose a subdivision level → choose a game mode → choose a scope → play.

Selecting a country fits its complete geometry, including islands, into the usable viewport. Remove every other country's shapes, labels, selection aids and interactions. Reuse the existing highlighted-country isolation and shared sea/parchment treatment; do not create a second map theme. Keep all components of the chosen country, not merely the largest polygon. A visible country label and Change country action prevent confusion.

The country picker is the only step with a world map. Search and map selection open the same country. Supported packs have a clear playable state. Countries without a reviewed pack show “Not available yet”; do not offer an empty game or invent boundaries. Do not silently treat a territory as its parent's subdivisions. Existing Countries roster conventions remain unchanged.

## Levels and scopes

A country pack supplies its own level names, stable level IDs, display order and relationships. Do not label every country's units Regions/Provinces, or assume that an administrative depth has the same meaning everywhere.

Default scope is the whole country. Optional large-area groupings appear only when the pack has explicit, sourced membership and useful practice sizes. No groupings are guessed from centroids, compass quadrants or world continent membership. When no appropriate grouping exists, offer the whole country rather than inventing one.

Philippines keeps Regions and Provinces, with All Philippines, Luzon, Visayas and Mindanao at both levels. Retain 18 region and 82 province targets from the current pack. Do not add individual administrative-region province filters in the initial version. Preserve neutral independent-city context and documented pack limitations.

Later packs may offer a parent-area filter for a lower level when the relationship is verified and the resulting target set is useful. Keep that optional and secondary; do not show hundreds of scope cards. Empty scopes cannot start. Derive target counts from actual data.

## Shared modes and feedback

| Mode | Required behavior |
| --- | --- |
| Find on Map | Read a subdivision name and select its shape. Use the Countries round-pin cursor. |
| Name Highlighted | Highlight the target within the isolated country and accept its name/aliases. Use the existing highlighted-mode cursor. |
| Name Outline | Show only the target silhouette, using detailed geometry at appropriate scale. |
| Name All | Accept any unfinished subdivision in the scope, center it above the typing dock and retain shared Finish behavior. |

Reuse Countries prompts, pale hover, green target fill/outline, labels/leaders, hints, Skip, progress, streaks, timer, clean Best, pause/resume, feedback, postcard motion/audio and export. Skipping a full pass must still show a postcard and retain review targets. Do not add centre crosshairs, change owner sprites or create another control system.

Outside the chosen scope, subdivisions of the selected country may remain muted as context; they cannot score. All foreign countries remain hidden. During Outline, do not disclose neighbouring shapes. Shared phone behavior still hides top/prompt during typing and keeps the map above the real keyboard.

## Pack contract

Each pack needs: country roster ID; data/rule version; official or documented source IDs; licenses/attribution; reviewed level names and stable unit IDs; English display names and aliases; geographic geometry; optional parent IDs and group membership; neutral context shapes; supported levels/modes; explicit exceptions; and a reproducible import manifest with checksums.

An unavailable level stays disabled with a short explanation. A geometry-only preview must not imply a fully verified learning pack. Review disputed boundaries, special municipalities, detached areas, missing geometry and duplicate names before enabling gameplay. Shared names need enough prompt context to distinguish targets without accepting two identities at once.

Country packs load on demand after selection. Keep the world-picker roster/availability manifest small; never ship every country's detailed boundaries on Home. Cache per pack/level, release unused large references when appropriate, and preserve current geometry caching and small-country detail. Avoid unnecessary new dependencies.

## Architecture and compatibility

Introduce a small subdivision-pack registry and a generic country-first setup wrapper. Adapt the existing Philippines loader and shared Find/Typing components; do not rewrite them. Extend dispatch only where the registry requires it. Isolation must affect base geometry, labels, relief, hover/picking, details, coastlines, fit bounds and results—not merely cover foreign land with a coloured layer.

Use a canonical route containing country, level, mode and scope. Preserve existing `#/philippines` bookmarks and saves through a compatibility entry point. Refresh/deep links must restore the same country/level/scope. An unavailable or invalid route returns to a useful setup step, not an empty map.

New record identities include subject, country pack, level, mode, scope, coverage and data/rule version. Keep Countries/Flags/Capitals histories untouched. Preserve existing Philippines storage keys and Best records; use an adapter rather than wiping or silently migrating them. Proposed new-pack restart default: clear Learned for that country pack only, preserve Best and other packs. Confirm a broader destructive reset before changing the existing contract.

## Milestones

| Milestone | Deliverable and acceptance |
| --- | --- |
| W1 | Country chooser plus isolation. Philippines opens from map/search; foreign geometry and interactions disappear; Change country restores picker; phone layout remains usable. Other countries honestly show unavailable status. |
| W2 | Generic registry and Philippines adapter. Both levels and all four modes retain scopes, save/resume, review, Best, aliases and old routes. No existing save is lost. |
| W3 | Isolation parity. Check islands, tiny units, coast relief, detail tiles, labels, Outline, Name All camera, postcard and export; no foreign geometry leaks. |
| W4 | Pack onboarding pipeline. Source manifest, import/validation tooling, attribution, stable IDs and availability checks; no runtime scraping. |
| W5 | Next country vertical slice. Choose the next pack separately, audit one level, then enable all shared modes. Verify data and phone usability before adding another pack. |
| W6 | Wider coverage. Repeat pack-by-pack; publish supported-country/level coverage rather than claiming worldwide completion prematurely. |

W1 and the Philippines portion of W2 are implemented on `codex/world-subdivisions`. `SubdivisionsLearning` shares the world atlas for selection and dispatches the reviewed PHL registry entry to `PhilippinesLearning`. Generic routes retain `country=PHL`; the legacy route and storage adapter are unchanged. Isolated previews filter every local geography source, coast owner, label and picking aid before creating the map; optional detail tiles are disabled on unsupported-country previews. The Philippines adapter retains its existing isolated geometry and clipped detail masks. Country previews refit on resize, retaining detached islands. W4 and the first W5 slice are now implemented on this branch: a checksum-pinned importer and Canada’s 13 provinces/territories, with all four shared modes and whole-country scope. See [source audit, contracts and import instructions](subdivision-data.md). Canada uses its own terminology, aliases, IDs and country/version storage. Source review corrected the upstream Quebec code and retains all source polygons and holes. Other packs remain unavailable until audited. W6 proceeds one reviewed country/level at a time; source coverage is not playable coverage.

## Acceptance and release

Verify country map/search equivalence, isolation on every setup/play/result surface, full archipelago fit, invalid routes, unsupported countries, level/scope changes, duplicate names, outlines, camera centering, wrong answers, hints, skips, final postcard, Review, resume, restart isolation and old save compatibility.

Run data/round tests and production build. Check narrow/short phones, keyboard open/closed, desktop 150% zoom, reduced motion, mute and postcard-only mobile saving. Native phone claims require actual device evidence. Keep preview review separate from main promotion; record test counts, deployment SHA and actual visual/device limits.


## USA, UK and Indonesia combined implementation — 13 December 2026

Owner priority is this entire batch, implemented together: USA States (50; DC neutral), UK Constituent Countries (4), Indonesia Provinces (38). All use the existing four modes and whole-country scope. USA excludes separately selectable territories and retains detached geometry on both sides of the date line. UK excludes foreign geometry and Crown Dependencies. Indonesia includes the new Papua provinces using validated original OSM district unions, not the obsolete 34-province source. See [data, licensing, overrides and reproduction](subdivision-data.md). These three lead the chooser; Canada and Philippines remain available. This adds actual gameplay coverage without asserting complete worldwide coverage.
