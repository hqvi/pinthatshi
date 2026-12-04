# UI sprite and paper sources

## Original pixel assets

`src/assets/controls/` contains the mouse-button indicators, pan indicator, and pin cursor. The pixel matrices and fixed palette are authored in `scripts/create-control-sprites.ps1`. This generator writes pixels directly; there is no antialiasing, filtering, or generated texture on these sprites.

The guide indicators are 12 × 16 PNGs. The cursor is a 12 × 16 matrix exported at exactly 2× to a 24 × 32 PNG with transparent background. Its cursor hotspot is 12,30. The earlier SVG cursor is retained as an unused historical asset.

## Archival paper

`src/assets/atlas-paper.jpg` was created using the built-in image-generation tool and exported to JPEG at quality 86 (approximately 239 KB). It is an original generated texture, not a downloaded scan or an asset extracted from the reference game. The full generated source remains in Codex's generated-images folder; the JPEG used by the app is stored in this repository.

Generation prompt:

> Generate a seamless tileable old archival atlas paper TEXTURE ONLY for a geography web game background. Flat orthographic high resolution scan, full frame evenly fills image, no sheet edges. Subtle real cellulose fibers, softly clouded warm ivory and muted buff paper, faint uneven oxidation and a few very understated foxing spots. Vintage documentary map / archival field-atlas material. Gentle broad tonal variation and delicate woven fiber detail, editorial clean, readable behind dark text. Base warm ivory close to #efe2c2, highlights #f6edda, shallow tan mottling #d8c59f. NO text, NO maps, NO gridlines, NO drawings, NO symbols, NO objects, NO deep stains, NO burnt edges, NO torn edges, NO dramatic vignette, NO shadows or lighting gradient, NO diagonal pattern, NO regular dots, NO pixel noise, NO artificial repeated flecks. Keep contrast restrained but visible at webpage scale, natural paper surface rather than parchment illustration. All four edges should match for seamless repetition. One square texture.

The game uses the texture at cover size on the main paper surfaces with a restrained warm color wash. Its map overlay is only 14% opacity with multiply blending; the base cartography and bright answer colors retain their separate rendering. Historical design/reference documents keep their original deterministic textures.
