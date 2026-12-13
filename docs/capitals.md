# Capitals implementation

Work branch: `codex/learn-capitals`, based on the approved Flags review branch. Main remains unchanged. Approved modes and rules are in [the roadmap](remaining-games-plan.md).

## Data audit milestone

`src/data/capitals/candidates.json` is a source-review inventory, **not quiz answers**. Natural Earth 10m populated places supplies real city coordinates and city identifiers. Exact source URL, revision, checksum and public-domain notice are in `source.json`. Of the existing 253 atlas places, 212 have capital candidates and 41 need supplementary sources or a documented no-capital decision. Multiple candidates are intentionally retained for review; no place is silently removed or assigned a country centroid.

Before enabling gameplay, verify contemporary capitals, common aliases, multiple-seat choices and disputed cases. Natural Earth is a cartographic source, not an authority for every current administrative seat. Nauru, South Sudan and omitted dependencies need explicit review. The owner approved one familiar quiz capital per place and explicit unavailable cases on 13 December 2026.

`src/game/capitals.ts` supplies the fixed 150 km great-circle rule using mean Earth radius 6371.0088 km. Tests cover its acceptance boundary, dateline, polar and antipodal cases and invalid coordinates. No Countries/Flags storage keys or game UI have changed in this milestone.

## Next vertical slices

1. Approve a sourced quiz roster/aliases and documented exceptions.
2. Reuse Countries setup and Find flow for Find its Country, with isolated Capitals storage.
3. Reuse typing flow for Name the Capital, then Name All.
4. Add city pin interaction and distance feedback without exposing the target before answering.
5. Verify phone keyboard/map visibility, records, review/restart and postcards; publish a branch preview.

## Reported typing popup

The owner supplied an `INP Issue` diagnostic on `input#country-answer`, reporting 272.3 ms of blocked updates. No INP/react-scan diagnostic integration was found in source or dependencies. It appears to be injected instrumentation, but its exact extension/tool is unconfirmed. The timing is a performance observation, not proof of a broken save or incorrect answer. Reproduce and profile the typing handler before claiming a performance fix.


## Selected quiz roster

`capitals.json` currently supports 243 of the existing 253 atlas places. Ten unavailable entries each have an explanation; they are not assigned parent-country capitals. Natural Earth city records are supplemented by GeoNames (CC BY 4.0; versioned source checksum in `geonames-source.json`). Source identifiers are retained per city. Multiple-seat conventions, administrative seats and disputed cases are recorded beside the quiz answer.

Updates reviewed against sources include [Ciudad de la Paz, January 2026 government decree](https://www.guineaecuatorialpress.com/noticias/decreto_ley_por_el_que_se_declara_la_ciudad_de_la_paz_djibloho_capital_de_la_republica_de_guinea_ecuatorial), [Pretoria administrative capital](https://www.gov.za/about-sa/south-africas-provinces), [Kotte municipal history](https://www.kotte.mc.gov.lk/index.php?Itemid=175&id=25&lang=en&option=com_content&view=article) and [Jakarta relocation status](https://en.mkri.id/news/details/2026-05-12/Capital_Relocation_Depends_on_Issuance_of_Presidential_Decree). The frozen roster uses Jakarta; review future relocation before changing the dataset version.

## Gameplay preview — 13 December 2026

All four modes are implemented on `codex/learn-capitals`: Find its Country and Pin the Capital reuse FindCountries; Name the Capital and Name All Capitals reuse TypingCountries. CapitalsLearning composes the existing mode previews, AreaCard, ScopeSettings and controls. The menu links to `#/capitals`. Existing texture, font, audio, motion and postcard components are retained.

Capitals history uses `pinthatshi.subject.capitals-2026-12-v1.`. Mode and scope remain in record identities; Pin keys explicitly include `pin-150km-3tries`. Restart clears only Capitals Learned. Correct typing accepts city aliases, not country aliases; shared city names score only one unfinished country per accepted submission. Ambiguous Find prompts add continent context, and North Nicosia is explicitly qualified.

Pin uses actual map tap coordinates, including water near a coastal city. Misses permit retries, increment mistakes and lose clean Best eligibility. Arrow keys pan and Enter pins the map centre; touch uses the actual tap without snapping the city result to a country centre. True city markers appear only for resolved places or an explicit final-stage hint. Postcards include resolved city points. Phone layout remains flat-map shared UI; the keyboard-open Name mode retains a compact country cue in its input label.

Automated checks cover the roster, alias rejection, geodesic edges, repeated/missed pin scoring, marker disclosure, isolated storage and scope identities. Browser/physical-phone interaction, audio and share-sheet verification are still pending. Previous browser automation lost its target window; no native-device QA is claimed. The shared large MapLibre chunk warning remains.

The owner removed the centre reticle on 13 December 2026. Keyboard centre pinning remains available without an on-map crosshair; custom cursor fallbacks use the default pointer. Answer lists place each country above its capital in the shared cursive face, with icon-only retry status.

Pin rule update (13 December 2026): allow three attempts within 150 km. A third miss automatically reveals the city, advances after the shared feedback hold, and records the place as skipped for Review, never learned or clean Best. Attempt counts survive postponing/resuming. Pin record keys include `pin-150km-3tries`; old 50 km records remain stored separately. Shared postcard stamps now size against their picture rather than the viewport to prevent text clipping.
