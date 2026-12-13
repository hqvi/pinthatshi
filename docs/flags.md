# Learn Flags — review branch

Branch: `codex/learn-flags`. Do not promote to main without the owner's review. Open `#/flags`, or Menu → Learn Flags.

## Modes and flow

Reuse Countries setup, scopes, Easy/Hard, controls, cursor scale, paper, fonts, phone layout, round engines, feedback, streaks, timing, resume, review and postcards.

- **Map the Flag:** see a proportion-preserving flag picture, select its place on the map.
- **Name the Flag:** one shuffled flag at a time; type its country or territory. Correct names accept automatically with the existing confirmation delay. Everything is the full-world scope here; there is no extra Name All Flags mode.
- **Match the Flag:** read a place name; choose one of four distinct designs. Near-identical Monaco/Indonesia and Romania/Chad flags are not offered together as distractors.

Modes precede scope selection. Easy has all 197 Countries. Hard has 251 of the 253 expanded places, with the two unavailable associations explained on setup. Correctly resolved places receive flag fills on the map and postcard. Flag emblems/cantons fit the main landmass and sit on an interior anchor; aspect ratios are preserved. Edge colours/stripes extend over outlying land without enlarging the emblem. Texture sources split at the date line, including the United States. The supplied SVG is a visual reference, not a replacement geographic dataset. Small islands retain the existing selection aids. Prompt/choice image loading gates the round timer and answers, so slow flag images do not consume active quiz time.

Equivalent designs accept any matching unfinished in-scope place in Map/Name. Only that place scores. Completed names cannot score again. Match offers one correct design, never two equivalent alternatives. Skip and hints retain review/clean-Best penalties; wrong Match choices count even when their distractor is outside the round's scope. Unknown typed spellings remain forgiving.

## Owner-approved conventions

Approved during implementation on 12 December 2026. These are learning conventions, not sovereignty determinations or a claim that the UN certifies every flag.

| Place | Convention |
| --- | --- |
| Afghanistan | [Former republic tricolour associated with its UN representation](https://afghanmission-un.org/wp-content/uploads/2026/12/AFG-Statement-UNSC-10-Dec.pdf); not the de facto authority's white flag. |
| New Caledonia | French national flag. |
| Northern Cyprus | Cyprus flag in Hard, sharing its design with Cyprus. Easy uses unified Cyprus. |
| Somaliland | Somalia flag in Hard. Easy merges its geometry into Somalia, in Countries and Flags. |
| French overseas areas | French national flag where applicable. |
| Azores / Madeira | Their regional flags. |
| Caribbean Netherlands | Dutch national flag. |
| Saint Helena | British national flag convention for the ISO area. |
| Jan Mayen / Svalbard | Norwegian national flag. |
| Ashmore and Cartier / Heard and McDonald | Australian national flag. |
| Taiwan | Its familiar flag, retaining the established Countries learning roster. |
| Western Sahara / Siachen Glacier | Unavailable in Flags under the selected convention, explicitly explained. Remain in Countries Hard. |

## Assets and provenance

233 local SVG files in `public/flags`. Associations/design equivalences: `src/data/flags/associations.json`; exact source revision and SHA256 hashes: `source.json` beside it. Run `python scripts/import-flags.py` to reproduce checked assets. A source hash mismatch stops the importer for review. Sources: [country-flags](https://github.com/hampusborgos/country-flags), [Azores](https://commons.wikimedia.org/wiki/File:Flag_of_the_Azores.svg), [Madeira](https://commons.wikimedia.org/wiki/File:Flag_of_Madeira.svg). See [flag artwork licenses](../public/licenses/flags.md).

Flags remain full-detail SVGs in prompts. Only the new cursor is pixel art: editable `docs/pixel-sprites/flag-cursor.svg`, 24×24 logical pixels at 2×, runtime `src/assets/controls/flag-cursor-48.png` (48×48, hotspot 9,43). Existing owner-edited sprites are untouched.

## Persistence and implementation

`FlagsLearning` supplies flag Areas and IDs to existing FindCountries / TypingCountries. Areas encode dataset + mode + scope; coverage remains part of the existing storage key. `subjectStorage` isolates Flags Learned and records from Countries and Philippines. Restart clears only Flags Learned; Best records remain. `flags.ts` handles equivalent designs, prompt swaps and distinct choices. `flag-fill.ts` makes cached geographic masks; MapLibre image sources project them with the atlas. Postcards use the same source flags and existing composition/export flow.

Easy Somalia now includes Somaliland. Only affected Easy Country scope identities (Everything, Africa, Eastern Africa) gain the `somalia-unified-v1` suffix. Old records and saves remain stored/archived; Hard, unrelated country scopes and Philippines keys are unchanged. Learned history remains intact. The union comes solely from the two existing Natural Earth shapes.

## Verification limits

See QA.md for actual automated checks. Browser control was unavailable during this implementation: no fresh interactive phone/globe/export/audio verification is claimed. Review the branch preview before production promotion. Native keyboard/share-sheet behavior and many simultaneous flag textures need device testing; the existing MapLibre bundle-size warning remains.

## Review corrections

Scope cards now use the original Countries grid directly. Continue cards resume their saved round; Restart remains in Round options, without duplicated Resume/Start again rows. Scope selectors use parchment grain only. Flag mode previews contain just the flag image without a padded map frame. Completed-round actions share a compact two-column arrangement with full-width postcard/review rows. The shared postcard renderer includes resolved-country coastal depth for Countries, Philippines and Flags. The Flags cursor uses a tilted gold pole, wavy parchment flag and red round-pin emblem in the same 48×48 pixel grid.

## SVG map artwork correction — 12 December 2026

Live fills and postcards now use 175 extracted country artworks from the owner's supplied `Flag_map_of_the_World.svg`, preserving its paths, emblems and original transforms. `src/data/flags/map-art.json` records the reference checksum, source element indices, geographic body bounds and generated asset hashes. `python scripts/import-flag-map.py <reference.svg>` reproduces `public/flag-map/` without drawing new flag emblems. Editor-only foreignObject fallbacks are removed; SVG alternatives remain. The original full reference/captures are not committed.

The atlas still supplies its own geography and projection, so artwork coordinates are registered against each mainland and clipped to the existing country geometry. This is source artwork reuse, not an identical copy of the reference's geographic outlines. Approved quiz associations take precedence: Greenland, Northern Cyprus, Somaliland and dependencies do not inherit the reference's incompatible parent/older flag conventions. Omitted places and older Kyrgyzstan/Mauritania/Syria designs use the separately checked quiz SVGs. No nine-slice edge-extension or emblem-fitting heuristic remains. The source-map author's attribution/license was not embedded in the supplied file and still needs provenance review before promoting these extracted assets to production.

Match choices now occupy the full actions-panel width, with explicit image heights on desktop and phone, preventing flex/grid intrinsic-size collapse. Existing cursors are unchanged in this correction. Postcard coastal shadows remain shared across subjects.

Detached US artwork correction: Alaska has a separately recorded source body in `map-art.json` and is repainted using that registration on both live maps and postcards. Mainland US placement stays intact; the source's wrapped flag artwork covers the Aleutian islands too. This prevents the northern part of Alaska remaining unfilled under a contiguous-US transform.

Latest cursor reference: upright brown pole and plain pale waving cloth, without the previous pin emblem. The 24×24 logical grid remains 48×48 at 2×.

Owner requested a fresh cursor design after the plain reference version: the active sprite is now an original red expedition banner with a parchment compass spark, gold pole, ink outline and a five-color palette. It retains the 24×24 editable grid and crisp 2×2 runtime pixels.
