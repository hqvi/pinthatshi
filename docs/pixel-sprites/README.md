# Editable pixel artwork

The active Find cursor is **[src/assets/controls/pinthatshi-pin-48.png](../../src/assets/controls/pinthatshi-pin-48.png)**. Edit that 48×48 PNG directly; preserve dimensions, transparency and pixel edges. The game uses the file unchanged. The importer must not regenerate it from older art.

Other active cursors live in `src/assets/controls/`: `farflung-pin-48.png` (Highlight), `outline-cursor-48.png`, `all-cursor-48.png`, and `airplane-cursor-40.png`. The airplane is a nearest-neighbor derivative of its 48px source.

`globe-map-style.png` is the owner-edited 16×16 globe, shown at 32×32. `map-icon-reference.png` is the supplied map icon. `scripts/import-user-sprite-edits.ps1` refreshes the globe and airplane without changing the edited Find cursor.

The PNG/SVG editing sheets here preserve earlier artwork. `pinthatshi-pin-preview-4x.png` is an earlier 96×96 master despite its historical filename; it is not the current runtime cursor. Alternate owner-edited/generated pins are preserved in [archive/control-assets](../archive/control-assets). Do not run older sprite creation scripts over edits you want to keep.

## Flags cursor

Flags cursor: `src/assets/controls/flag-cursor-48.png` (48×48). Editable source: `docs/pixel-sprites/flag-cursor.svg`, a 24×24 logical grid at 2×. Original expedition banner: red waving cloth, parchment compass spark, gold pole and dark ink outline. Five colors; hotspot 9,43 at the pole tip. Countries assets are unchanged.
