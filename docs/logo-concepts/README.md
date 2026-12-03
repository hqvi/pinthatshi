# Island title sprite — preview

The logo remains a design preview, separate from the application home screen.

- `pinthatshi-island-sprite-v1.png`: 256 × 128, transparent background, 21-color maximum palette, binary alpha.
- `pinthatshi-island-sprite-v1-preview.png`: exact 4× nearest-neighbour enlargement.
- `hero-preview.html`: the sprite at integer scaling over the existing atlas artwork, using bundled fonts and textures.
- `hero-preview.jpg`: browser capture of that HTML preview.

With Vite running, open `/docs/logo-concepts/hero-preview.html`.

The source concept was created with the built-in image-generation tool, then exported with `scripts/export-logo-sprite.ps1`. The export uses block-majority palette sampling without dithering and preserves the original source image.

Generation brief: preserve the PIN / THATSHI island-letter composition, red round pushpin as I, three small trees and red flag; simplify to consistent square pixel steps, flat parchment land, shallow terracotta sides, muted blue coast, clean dark outlines, reduced texture and transparent background. This is a generated concept with a deterministic pixel export, rather than a claim of hand-drawn pixel artwork.

To export again, pass the original generated PNG to `scripts/export-logo-sprite.ps1 -Source <path>`.
