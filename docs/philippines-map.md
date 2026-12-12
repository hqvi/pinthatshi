# Philippines map preview

This milestone is a browseable map foundation, not subdivision gameplay. It adds no scoring or saves. The preview uses a local, pinned snapshot: 18 regions, 82 provinces and six separately labelled non-province context shapes. Counts are derived from the pack, not UI constants.

## Provenance and reproduction

- PSGC reference: PSA 3Q 2026, checked 12 December 2026: [summary](https://psa.gov.ph/classification/psgc/summary), [province roster](https://psa.gov.ph/classification/psgc/provinces).
- Geometry: [faeldon/philippines-json-maps](https://github.com/faeldon/philippines-json-maps), revision `c723de5be61a2445cb1494d4f8c00ec211a30601`, release manifest 1.1.1 / PSGC 2026-3q, built 7 November 2026.
- Underlying boundaries: NAMRIA and PSA through [OCHA COD-AB](https://data.humdata.org/dataset/cod-ab-phl), CC BY 3.0 IGO. The provider's PSGC alignment is a community-derived dataset, not a new official boundary survey. Base geometry dates to 2023, with subsequent administrative updates by the provider.
- Preserve the provider's [MIT notice](../public/licenses/philippines-json-maps-MIT.txt) and underlying [CC BY-IGO attribution](https://creativecommons.org/licenses/by/3.0/igo/).
- Run `python scripts/import-philippines.py` to reproduce the pack from pinned upstream files. `src/data/philippines/source.json` records input SHA256 hashes and the upstream manifest. Normalization keeps geometry unchanged, pads numeric PSGC codes to ten-character IDs, retains upstream names, and adds region/group/kind metadata. Runtime never fetches upstream data.

## Administrative distinctions

Negros Occidental, Negros Oriental and Siquijor are in NIR. Sulu is in Region IX, consistent with the [PSA transfer notice](https://psa.gov.ph/content/province-sulu-officially-transferred-region-ix-zamboanga-peninsula). Maguindanao del Norte and del Sur remain separate provinces.

The six context shapes are four NCR districts, City of Isabela and BARMM's Special Geographic Area. They are not counted or coloured as provinces. In province view they remain neutral and explicitly labelled as non-province context. NCR has no provinces.

Upstream province outlines are geographic envelopes and can include independent-city areas; these shapes must not be interpreted as city jurisdiction or legal membership. The preview does not create city-to-province assignments. Province gameplay must resolve independent-city masking/selection before it ships. Regional/group membership is taken from the region code; Luzon includes MIMAROPA/Palawan, Visayas includes NIR. These are learning groups, not administrative levels.

## Detail and limitations

Use the provider's topology-preserving low-resolution map for a lightweight overview. Small features retain their own polygons; users can zoom or choose every named division through the picker. The snapshot is a learning map, not a cadastral, maritime or sovereignty map. Offshore coverage and vertex detail are limited to upstream data; no missing boundaries are invented. Higher-detail silhouettes should be audited separately before Name Outline gameplay.

## Verification

Automated checks cover counts, stable IDs, parent references, current membership cases, valid closed finite geometry, archipelago bounds, disjoint island-group assignment and loader retry/cache behavior. UI and release evidence is recorded when completed. Native-device testing is distinct from browser viewport checks.

Open `#/philippines` directly, or choose **Philippines map preview** under More atlases in the Home menu. Both levels offer All Philippines, Luzon, Visayas and Mindanao; out-of-group Philippine areas remain muted for context. Use the name picker to focus tiny areas; Fit area and compass restore the chosen scope. See [QA results](QA.md) for verified sizes and remaining limits.

## Shared Learn Countries appearance

The preview reuses Learn Countries paper/area-panel/button/map-control CSS, chart-grain overlay, owner-edited Find cursor and airplane UI cursor. `src/map/atlas-style.ts` holds the existing Countries wave, shore, boundary, hover and selection layer definitions for both renderers. The coordinate grid and geometry edge helpers are also shared. Default land is parchment, outside-scope/context land is muted, and selected divisions use the existing Countries palette. Preview CSS contains layout adaptations rather than a separate visual theme.
