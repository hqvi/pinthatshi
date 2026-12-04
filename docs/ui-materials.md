# UI sprite and paper sources

## Original pixel assets

`src/assets/controls/` contains the mouse-button indicators, pan indicator, and pin cursor. The pixel matrices and fixed palette are authored in `scripts/create-control-sprites.ps1`. This generator writes pixels directly; there is no antialiasing, filtering, or generated texture on these sprites.

The guide indicators are 12 × 16 PNGs. The transparent cursor is drawn at its native 23 × 28 size. Its hotspot is at the tip of the straight needle (11, 27).

## Archival paper

`src/assets/atlas-paper.jpg` is a photograph of aged paper from The Digital Yard Sale, released into the public domain and hosted at [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Old_paper4.jpg). The bundled image was resized to 1280 × 1752 and recompressed. The map applies it with multiply blending, and paper panels use a translucent cream wash for readability.
