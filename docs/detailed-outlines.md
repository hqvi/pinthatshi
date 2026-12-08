# Detailed country silhouettes

`src/data/outline-geometries.json` supplies **82 small-country and territory silhouettes**, separate from the live atlas. Every mapped place below 10,000 km² is covered, except Cyprus, which retains its combined Easy-mode boundary. All polygons and islands are retained; coordinates are rounded to six decimal places without simplifying lines. The file loads only when a detailed silhouette is needed and is cached for the visit.

## Sources and attribution

- Natural Earth v5.1.2, 1:10m [countries](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_10m_admin_0_countries.geojson) and [map units](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_10m_admin_0_map_units.geojson). [Public domain](https://www.naturalearthdata.com/about/terms-of-use/).
- Monaco, San Marino, Liechtenstein and Nauru: © OpenStreetMap contributors, via Wambacher and [geoBoundaries gbOpen](https://www.geoboundaries.org/), [Open Data Commons Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). These extracted geometries are made available under ODbL; their original metadata, versioned full-geometry download URLs, source URLs and licenses are preserved in [outline-boundary-sources.json](outline-boundary-sources.json). Changes: properties omitted, coordinates rounded to six decimal places. Attribution also appears in the game's menu.
- Saint Barthélemy, Montserrat and Tokelau: geoBoundaries, IMB/Sentinel-2 land-cover-derived boundaries, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Original sources and processing details are retained in the manifest. Changes: properties omitted, coordinates rounded to six decimal places.
- Vatican City: public-domain geometry via geoBoundaries/Wikimedia Commons, with source metadata in the same manifest.

## Rebuild

Download the two Natural Earth files to `.preview/ne_10m_admin_0_countries.geojson` and `.preview/ne_10m_admin_0_map_units.geojson`. Download each gbOpen ADM0 metadata record from `https://www.geoboundaries.org/api/current/gbOpen/{MCO,VAT,SMR,LIE,NRU,BLM,MSR,TKL}/ADM0/` to `.preview/outline-<ID>-metadata.json`, and its `gjDownloadURL` to `.preview/outline-<ID>.geojson`. Run `node scripts/create-outline-geography.mjs`. Normal builds use the committed output and never download external boundaries.

## Regression checks

60 tests pass, including microstate detail, unchanged live-map geometry, island preservation and closed boundary rings. TypeScript and production build pass. Actual SVG paths verified in the browser: Liechtenstein 2,520 segments and Monaco 848 segments. Monaco's coastline and harbours were inspected at desktop size and 375×812. All 82 small mapped places have a detailed entry; no candidates are missing. Large-country silhouettes and unified Cyprus retain their prior geometry.


The finest available Natural Earth shapes remain for Ashmore and Cartier Islands and both halves of Saint Martin; these sources still generalize some very small coastline features. No coastline detail is invented.
