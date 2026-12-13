# Capitals implementation

Work branch: `codex/learn-capitals`, based on the approved Flags review branch. Main remains unchanged. Approved modes and rules are in [the roadmap](remaining-games-plan.md).

## Data audit milestone

`src/data/capitals/candidates.json` is a source-review inventory, **not quiz answers**. Natural Earth 10m populated places supplies real city coordinates and city identifiers. Exact source URL, revision, checksum and public-domain notice are in `source.json`. Of the existing 253 atlas places, 212 have capital candidates and 41 need supplementary sources or a documented no-capital decision. Multiple candidates are intentionally retained for review; no place is silently removed or assigned a country centroid.

Before enabling gameplay, verify contemporary capitals, common aliases, multiple-seat choices and disputed cases. Natural Earth is a cartographic source, not an authority for every current administrative seat. Nauru, South Sudan and omitted dependencies need explicit review. The owner approved one familiar quiz capital per place and explicit unavailable cases on 13 December 2026.

`src/game/capitals.ts` supplies the fixed 50 km great-circle rule using mean Earth radius 6371.0088 km. Tests cover its acceptance boundary, dateline, polar and antipodal cases and invalid coordinates. No Countries/Flags storage keys or game UI have changed in this milestone.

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
