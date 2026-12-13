# Reviewed subdivision packs and imports

The country chooser is worldwide; playable coverage is explicitly pack-based. The development branch supports the following reviewed packs. Other countries remain unavailable. This does not claim worldwide playable coverage or current legal boundary authority.

| Country | Playable level | Targets |
| --- | --- | --- |
| United States | States | 50, with DC neutral |
| United Kingdom | Constituent Countries | 4 |
| Indonesia | Provinces | 38 |
| Philippines | Regions / Provinces | 18 / 82 |
| Canada | Provinces and Territories | 13 |

USA, UK and Indonesia were explicitly requested as one combined implementation batch. Keep that priority; do not substitute a different country as a stopping point. All listed levels support Find, Highlighted, Outline and Name All through the shared Countries components.

## Runtime contract

`src/data/subdivision-packs.ts` is the small availability registry. Each pack owns its country ID, level terminology, data/rule version and attribution. `SubdivisionPackLearning` reuses the existing Philippines setup and shared Countries modes. The Philippines entry remains a compatibility adapter: its exact storage keys, routes, independent-city masks, two levels and four island-group scopes are retained.

New local geography loads through `subdivision-game.ts` only after country selection. Its cache retains at most two country/level loads. Target IDs contain the country, level and reviewed unit ID; record scopes additionally contain the pack version. Storage prefixes separate new country packs and versions from every existing subject and Philippine history. Restart clears only Learned for the current country/version, retaining Best and other packs.

Canada offers one level, **Provinces and Territories**, all four shared modes and only **All Canada**. No regional memberships are inferred. Optional detail tiles are disabled for new packs; all geometry, labels, picking, coastlines, outlines and postcard maps use the selected pack. The original Countries renderer, textures, controls, cursors, feedback and export remain shared.

## Canada source review

Source: Statistics Canada through [geoBoundaries gbOpen](https://www.geoboundaries.org/api/current/gbOpen/CAN/ADM1/), boundary ID `CAN-ADM1-82249235`. The imported file is pinned to official repository commit `8ce2700661a28ee944350e2b329bbabb58d2ff83`; it is not a live `/current/` dependency. [Reviewed names and abbreviations](https://our-languages.canada.ca/en/writing-tips-plus/abbreviations-canadian-provinces-and-territories) confirm all 13 units. The upstream metadata calls the level “Province”; the UI correctly includes territories.

The upstream Quebec `shapeISO` is `CA-QB`. The reviewed gameplay ID is `CA-QC`; the original code and boundary ID remain in the source properties. Names, postal aliases, territory classifications and every source ID are explicitly reviewed in `scripts/subdivision-sources/CAN-ADM1.json`. No IDs are guessed from feature order or centroids.

The metadata reports a 2023 reference year but links to a 2016 boundary product. The current API has a newer build date than the pinned mirror metadata. This pack is a documented teaching snapshot; no claim of latest cadastral, Indigenous, municipal or international boundary completeness is made. The source snapshot's 35,861 polygons and all holes are retained. Do not silently reinterpret separately selectable countries/territories as Canadian targets.

Metadata labels the licence “Open Government Canada 2.0” and points to the [Statistics Canada Open Licence](https://www.statcan.gc.ca/en/terms-conditions/open-licence). Preserve both provenance and the required adapted-product acknowledgement. See [the shipped notice](../public/licenses/subdivisions-canada.md). This product is not endorsed by Statistics Canada or geoBoundaries.

The API/snapshot host returned HTTP 403 or timed out locally. Download succeeded from the official GitHub LFS mirror. Its pinned metadata and geometry HEAD responses allow `Access-Control-Allow-Origin: *`. Gameplay never relies on those cross-origin responses: reviewed output is bundled and served from the app origin. A source being listed by an API does not make it available in the game.

## Reproduce one reviewed import

Use Python 3 with Shapely 2.1.2. This is an offline authoring tool, not an application dependency. One local installation is `python -m pip install --target .preview/import-tools shapely==2.1.2`. The importer adds that ignored directory to its Python search path.

Download `geometryURL` and `metadataURL` from the reviewed manifest into ignored local review files, then run:

```powershell
python scripts/import-subdivisions.py scripts/subdivision-sources/CAN-ADM1.json .preview/can-adm1-source.geojson .preview/can-adm1-metadata.json
```

The importer checks SHA-256 for both source files before use; verifies metadata, unit count, names, codes, unique IDs and country/level association; rejects invalid/overlapping source coverage; simplifies shared edges together; preserves polygon/hole counts; checks validity and per-unit area change below 1%; and rejects invalid output coverage. It normalizes ring winding for the shared d3 silhouettes. It writes only after all checks pass.

The output and audit live under `src/data/subdivisions/CAN/`. The audit retains source URLs, checksums, overrides, tool version, polygon counts and the output checksum. Current output is about 6.86 MB before transport compression and loads on demand. Retaining every source island has a real size and first-load cost; no phone FPS improvement is claimed. Do not discard owner assets or small islands merely to reduce that size.

For another country, review its licence, complete unit roster, names, aliases, stable IDs, actual geometry and special cases first. Add a separate reviewed manifest, import and audit it, test all four shared modes and persistence, then enable the registry entry. Unreviewed levels remain unavailable. Source hierarchies derived by geometric overlap are not automatically accepted as verified administrative memberships.


## USA, UK and Indonesia combined batch

All three are enabled together in the registry and appear first in the picker. Their source manifests are `scripts/subdivision-sources/USA-ADM1.json`, `GBR-ADM1.json` and `IDN-ADM1.json`. Each owns separate country/version history and record scopes. No existing country, Philippine or Canadian keys are changed.

### United States — 50 states

The pinned geoBoundaries mirror uses U.S. Census Bureau 2018 boundaries (`USA-ADM1-66186276`). The live API now advertises a different boundary ID; the snapshot is intentional and checksum-pinned. The [Census Bureau](https://www2.census.gov/geo/pdfs/reference/GARM/Ch4GARM.pdf) distinguishes the 50 states and DC. Fifty states are playable, including Alaska and Hawaii. DC remains neutral context; Puerto Rico, Guam, American Samoa, Northern Mariana Islands and U.S. Virgin Islands are explicitly excluded as separately selectable territories, rather than presented as states. The source's South Dakota typo `SU-SD` is corrected to stable `US-SD` while retained in provenance.

The full Aleutian geometry is retained on both sides of the date line. USA alone enables longitude wrapping of its isolated pack; there is no foreign geometry to repeat. Country framing uses the shortest longitude interval. No lower-48-only crop or inset substitutes for the actual Alaska/Hawaii geometry.

### United Kingdom — four constituent countries

The pinned 2021 Eurostat / geoBoundaries dataset (`GBR-ADM1-14339913`) contains England, Scotland, Wales and Northern Ireland, matching the [UK Parliament's description](https://questions-statements.parliament.uk/written-questions/detail/2025-05-06/HL7177/). The level is named Constituent Countries, not states or counties. Crown Dependencies, Overseas Territories and the Republic of Ireland are not part of this learning pack. All 194 source polygons, including supplied detached Scottish islands, remain. This first level does not claim county or local-authority coverage.

### Indonesia — 38 provinces

The old geoBoundaries ADM1 download has 34 provinces and predates the new Papua divisions; it is not used. The pack includes the [38-province roster used by BPS](https://www.bps.go.id/id/statistics-table/2/MjM5NSMy/bukan-angkatan-kerja-bak-menurut-provinsi.html), including Papua, West Papua, Southwest Papua, Highland Papua, South Papua and Central Papua. Native Indonesian names and common English translations are accepted. Jakarta and Yogyakarta retain their special-area native aliases within the province-level exercise; no 39th province is invented for Nusantara.

Source: the October 2026 OSM/Geofabrik snapshot published by [ahsa29](https://github.com/ahsa29/kpu-osm-boundaries-2026), pinned to `c4d208a03a71553a1082f960ebdaa88c1d8e9389`. The upstream simplified national file developed small overlaps where provinces had been simplified independently. Instead, `prepare-indonesia-subdivisions.py` checks every original province file, verifies 514 unique OSM district identities and their province assignments, dissolves districts within each of the 38 provinces, and validates the resulting non-overlapping coverage. It checks the exact prepared-file checksum before writing. No administrative membership is inferred from centroids or largest-area matching.

The prepared input is then simplified as shared coverage by the existing importer. It retains all 12,028 province-union polygons and holes. Source maritime clipping is retained, including the source's documented treatment of North Sumatra, Riau and Southwest Papua. This is an OSM teaching snapshot, not an official legal boundary determination. The derived Indonesia database remains ODbL 1.0 with its upstream notice and reproducible source manifest.

To reproduce, download each `inputSources` URL in the IDN review manifest into `.preview/IDN-detailed/`, retaining the listed filenames; download the pinned `metadataURL` into `.preview/IDN-manifest.json`. Then run:

```powershell
python scripts/prepare-indonesia-subdivisions.py scripts/subdivision-sources/IDN-ADM1.json .preview/IDN-detailed .preview/IDN-detailed-source.geojson
python scripts/import-subdivisions.py scripts/subdivision-sources/IDN-ADM1.json .preview/IDN-detailed-source.geojson .preview/IDN-manifest.json
```

USA and UK use the ordinary single-file import command with their manifests and downloaded metadata. The source HEAD checks returned CORS `*` for both USA/UK metadata and geometry, and Indonesia's manifest and a representative original province file. Runtime remains same-origin bundled data, independent of source-host availability.

| Pack | Raw output | Local gzip measurement | Retained polygons |
| --- | ---: | ---: | ---: |
| USA, including neutral DC | 3,488,139 bytes | 1,225,050 bytes | 1,410 |
| UK | 96,104 bytes | 36,547 bytes | 194 |
| Indonesia | 7,089,587 bytes | 2,448,079 bytes | 12,028 |

These are file-size measurements, not map FPS or native-device performance measurements. All files load only after the corresponding country is selected. See [QA](QA.md) for actual browser and automated checks and [the shipped licences](../public/licenses/subdivisions-usa-uk-indonesia.md).
