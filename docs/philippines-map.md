# Learn the Philippines

Regions and Provinces reuse the Countries Find, Name Highlighted, Name Outline and Name All games. Setup is level → mode → scope → play. Both levels offer All Philippines, Luzon, Visayas and Mindanao. Phones show setup steps without a redundant map; play uses the existing Countries map/input/action layout. Counts come from a local versioned pack: 18 regions, 82 provinces and 28 neutral, unscored context shapes.

## Provenance and reproduction

- PSGC reference: PSA 3Q 2026, checked 12 December 2026: [summary](https://psa.gov.ph/classification/psgc/summary), [province roster](https://psa.gov.ph/classification/psgc/provinces).
- Geometry: [faeldon/philippines-json-maps](https://github.com/faeldon/philippines-json-maps), revision `c723de5be61a2445cb1494d4f8c00ec211a30601`, release manifest 1.1.1 / PSGC 2026-3q, built 7 November 2026.
- Underlying boundaries: NAMRIA and PSA through [OCHA COD-AB](https://data.humdata.org/dataset/cod-ab-phl), CC BY 3.0 IGO. The provider's PSGC alignment is a community-derived dataset, not a new official boundary survey. Base geometry dates to 2023, with subsequent administrative updates by the provider.
- Preserve the provider's [MIT notice](../public/licenses/philippines-json-maps-MIT.txt) and underlying [CC BY-IGO attribution](https://creativecommons.org/licenses/by/3.0/igo/).
- Install build-only `shapely==2.1.2`, then run `python scripts/import-philippines.py` to reproduce the pack from pinned upstream files. `src/data/philippines/source.json` records input SHA256 hashes and the upstream manifest. Normalization rounds coordinates to five decimal places, subtracts independent-city masks from province envelopes, pads numeric PSGC codes to ten-character IDs, retains upstream names, and adds region/group/kind metadata. Runtime never fetches upstream data.

## Administrative distinctions

Negros Occidental, Negros Oriental and Siquijor are in NIR. Sulu is in Region IX, consistent with the [PSA transfer notice](https://psa.gov.ph/content/province-sulu-officially-transferred-region-ix-zamboanga-peninsula). Maguindanao del Norte and del Sur remain separate provinces.

The 28 context shapes are four NCR districts, City of Isabela, BARMM’s Special Geographic Area, 17 highly urbanized cities outside NCR and five independent component cities. They are not province targets. NCR has no provinces. The [PSA ICC roster](https://psa.gov.ph/classification/psgc/iccs) identifies Dagupan, Santiago, Naga, Ormoc and Cotabato; provider PSGC city codes identify the other 17 outside NCR.

Upstream province outlines are geographic envelopes. The importer subtracts the 22 independent-city geometries and renders them as neutral context, without assigning them a province parent. Component cities remain part of their provinces. Separately simplified source levels can leave tiny coastline slivers; the pack is for learning, not legal jurisdiction. Regional/group membership is taken from the region code; Luzon includes MIMAROPA/Palawan, Visayas includes NIR. These are learning groups, not administrative levels.

## Detail and limitations

The pack uses the provider’s medium-resolution geometry for closer views and silhouettes. Level loads are lazy and cached. The shared MapLibre renderer supplies wheel/pinch/button zoom; optional OpenFreeMap lakes, rivers and roads load at the same zoom thresholds as Countries, clipped to a simplified Philippine land mask. Detail tile failures do not affect local quiz geometry. The snapshot is a learning map, not a cadastral, maritime or sovereignty map. Offshore coverage and vertex detail are limited to upstream data; no missing boundaries are invented.

## Verification

Automated checks cover counts, stable IDs, parent references, current membership cases, valid closed finite geometry, archipelago bounds, disjoint island-group assignment and loader retry/cache behavior. UI and release evidence is recorded when completed. Native-device testing is distinct from browser viewport checks.

Open `#/philippines` directly, or choose **Learn the Philippines** in the Home menu. Out-of-scope Philippine areas remain muted; foreign countries are hidden. See [QA results](QA.md).

## Reuse and persistence

`PhilippinesLearning` supplies adapted geography and target IDs to existing `CountryVariants`, `AreaCard`, `FindCountries`, `TypingCountries`, `InteractiveAtlas` and `ResultPostcard`. Existing cursor assets, wave/grain layers, hover, relief, button states, typing feedback, streaks, timing, Skip/Hint/Finish, review and exports are reused. No new visual theme or runtime dependency was added.

Country storage keys are unchanged. Philippines uses the `pinthatshi.subject.ph-psgc-2026q3-med-2.` namespace and distinct mode/level/scope records. Regions and Provinces share Philippine Learned history; restart clears that subject’s Learned only, preserving Best and other saved rounds. Common official region names, acronyms and numbered aliases work; province names must distinguish del Norte/del Sur.

The initial preview milestones are historical; their duplicate renderer and stylesheet have been removed. Capitals and Flags are still future work.
