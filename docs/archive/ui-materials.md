# UI sprite and paper sources

## Original pixel assets

`src/assets/controls/` contains the mouse-button indicators, pan indicator, and pin cursor. The pixel matrices and fixed palette are authored in `scripts/create-control-sprites.ps1`. This generator writes pixels directly; there is no antialiasing, filtering, or generated texture on these sprites.

The guide indicators and cursor are drawn on 12 × 12 grids and exported as 24 × 24 PNGs. Each drawn pixel occupies a 2 × 2 block. The cursor hotspot is at the tip of the straight needle (10, 23).

## Archival paper

`src/assets/atlas-paper.jpg` is a photograph of aged paper from The Digital Yard Sale, released into the public domain and hosted at [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Old_paper4.jpg). The bundled image was resized to 1280 × 1752 and recompressed. Menus and sidebars use a translucent cream wash over the photo. Maps, in-round labels, streak cards, and results use the original atlas grain.
