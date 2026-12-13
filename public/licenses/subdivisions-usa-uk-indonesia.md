# USA, UK and Indonesia subdivision sources

## United States

U.S. Census Bureau, MAF/TIGER Database, 2018 cartographic boundaries, distributed by geoBoundaries. Public domain. Pinned geoBoundaries repository commit: `8ce2700661a28ee944350e2b329bbabb58d2ff83`, boundary `USA-ADM1-66186276`.

Adaptations: shared-edge simplification and ring winding, postal aliases, corrected South Dakota identifier, neutral District of Columbia, and exclusion of five separately selectable territories from state practice.

- https://www.census.gov/geographies/mapping-files/time-series/geo/carto-boundary-file.html
- https://www.geoboundaries.org/api

## United Kingdom

Eurostat / European Commission, 2021 constituent-country boundaries, distributed by geoBoundaries. [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). Pinned geoBoundaries repository commit: `8ce2700661a28ee944350e2b329bbabb58d2ff83`, boundary `GBR-ADM1-14339913`.

Adaptations: shared-edge simplification, ring winding and answer aliases. Neither Eurostat nor the European Commission endorses this product.

- https://ec.europa.eu/eurostat/web/gisco/geodata/reference-data/administrative-units-statistical-units/nuts
- https://commission.europa.eu/legal-notice_en
- geoBoundaries citation: Runfola et al. (2020), PLOS ONE 15(4), e0231866. https://doi.org/10.1371/journal.pone.0231866

## Indonesia

© OpenStreetMap contributors. Data derived from the Geofabrik Indonesia extract dated 9 October 2026, as prepared by ahsa29 in `kpu-osm-boundaries-2026`. The source also uses OSM land polygons and two unchanged OSM ways, documented in its manifest. Repository commit: `c4d208a03a71553a1082f960ebdaa88c1d8e9389`.

The derived Indonesia boundary database under `src/data/subdivisions/IDN/` is distributed under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). This includes the adapted geometry, English display names and aliases. The original boundary inputs are available at the pinned source URLs in its audit. The application's code and other independently licensed country packs retain their existing terms.

Adaptations: union of 514 district features into 38 provinces, shared-edge display simplification, ring winding, stable hyphenated IDs, and native/English answer aliases. The reviewed output preserves all polygons and holes of those province unions. No endorsement is implied.

- https://www.openstreetmap.org/copyright
- https://download.geofabrik.de/asia/indonesia.html
- https://osmdata.openstreetmap.de/data/land-polygons.html
- https://github.com/ahsa29/kpu-osm-boundaries-2026/tree/c4d208a03a71553a1082f960ebdaa88c1d8e9389
- See `subdivisions-indonesia-upstream.md` for the retained source notice.
