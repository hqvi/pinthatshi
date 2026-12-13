# Credits

- **[Farflung](https://farflung.game):** inspiration for the country-learning experience, aged atlas style, pixel references and interaction direction. This independent learning project is not affiliated with or endorsed by Farflung. Reference artwork and the Farflung name belong to their respective owners; no ownership is claimed.
- **Postcard audio:** brief paper, stamp and celebration excerpts from the owner-provided Farflung gameplay recording (9 December 2026), credited to Farflung and its sound creators. Synthesized cues remain as loading/offline fallbacks. No ownership or blanket license over these excerpts is claimed.
- **[Natural Earth](https://www.naturalearthdata.com/):** public-domain 1:50m country, map-unit and coastline geography. Detailed small-country outline sources are listed in [the source notes](docs/detailed-outlines.md).
- **[MapLibre GL JS](https://maplibre.org/):** interactive maps, BSD-3-Clause.
- **[d3-geo](https://github.com/d3/d3-geo):** geographic projection and postcard rendering, ISC.
- **[OpenFreeMap](https://openfreemap.org/), [OpenMapTiles](https://openmaptiles.org/) and [OpenStreetMap contributors](https://www.openstreetmap.org/copyright):** optional close-zoom detail tiles.
- **Fonts:** VT323, Bungee, Newsreader, Oswald and Yellowtail. Original notices are retained in [public/licenses](public/licenses) and shipped with the game.
- **Pixel sprites:** [hqvi](https://github.com/hqvi) created some of the pixel sprites himself.

Runtime attribution is also shipped in [public/attribution.txt](public/attribution.txt). No blanket license over third-party artwork or fonts is implied.

## Philippines boundaries

Philippine boundaries: NAMRIA and PSA via OCHA COD-AB (CC BY 3.0 IGO), adapted and PSGC-aligned by James Faeldon / philippines-json-maps (MIT). See [provenance and limitations](docs/philippines-map.md) and the [MIT notice](public/licenses/philippines-json-maps-MIT.txt).

## Flags

Flag artwork: [Hampus Nilsson and contributors / country-flags](https://github.com/hampusborgos/country-flags), pinned revision and asset hashes in `src/data/flags/source.json`; provider-declared public domain. Azores: Tonyjeff/Xrmap, public domain. Madeira: original Brian Boru, vector Nuno Tavares, [CC BY-SA 1.0](https://creativecommons.org/licenses/by-sa/1.0/), SVG unchanged; country-fill adaptations retain that license. See [full flag notices](public/licenses/flags.md) and [learning conventions](docs/flags.md). Flag-map fills additionally reuse extracted artwork from the owner-supplied `Flag_map_of_the_World.svg`; the full reference is not committed. Its original author/license was not embedded in the file; provenance review remains required before production promotion. Extraction hashes and source element mappings are recorded in `src/data/flags/map-art.json`.

## Capitals data

City names and coordinates: Natural Earth populated places (public domain), supplemented by [GeoNames](https://www.geonames.org/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The quiz selects one capital/seat per supported place, adds English aliases and documents exceptions. See [Capital conventions and sources](docs/capitals.md); pinned source revisions/checksums and city source IDs are retained in `src/data/capitals/`.


Canada subdivisions: adapted from Statistics Canada, Province/Territory Boundary File, geoBoundaries 2023 reference. This does not constitute an endorsement by Statistics Canada of this product. See the [source audit](docs/subdivision-data.md) and [licence notice](public/licenses/subdivisions-canada.md).


USA subdivisions use U.S. Census Bureau / geoBoundaries public-domain boundaries. UK constituent countries use Eurostat / European Commission via geoBoundaries, CC BY 4.0. Indonesia provinces are adapted from © OpenStreetMap contributors via Geofabrik and ahsa29, ODbL 1.0. See the [retained source notices and licences](public/licenses/subdivisions-usa-uk-indonesia.md) and [reviewed import audit](docs/subdivision-data.md).
