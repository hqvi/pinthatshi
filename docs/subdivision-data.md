# Reviewed subdivision packs and imports

The country chooser is worldwide; playable coverage is explicitly pack-based. The development branch currently supports Philippines (18 regions and 82 provinces) and Canada (10 provinces and 3 territories). Other countries remain unavailable. This does not claim worldwide playable coverage or current legal boundary authority.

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
