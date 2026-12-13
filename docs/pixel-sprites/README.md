# Editable pixel artwork

The active Find cursor is **[src/assets/controls/pinthatshi-pin-48.png](../../src/assets/controls/pinthatshi-pin-48.png)**. Edit that 48×48 PNG directly; preserve dimensions, transparency and pixel edges. The game uses the file unchanged. The importer must not regenerate it from older art.

Other active cursors live in `src/assets/controls/`: `farflung-pin-48.png` (Highlight), `outline-cursor-48.png`, `all-cursor-48.png`, and `airplane-cursor-40.png`. The airplane is a nearest-neighbor derivative of its 48px source.

`globe-map-style.png` is the owner-edited 16×16 globe, shown at 32×32. `map-icon-reference.png` is the supplied map icon. `scripts/import-user-sprite-edits.ps1` refreshes the globe and airplane without changing the edited Find cursor.

The PNG/SVG editing sheets here preserve earlier artwork. `pinthatshi-pin-preview-4x.png` is an earlier 96×96 master despite its historical filename; it is not the current runtime cursor. Alternate owner-edited/generated pins are preserved in [archive/control-assets](../archive/control-assets). Do not run older sprite creation scripts over edits you want to keep.

## Flags cursor

New Flags-only cursor: `src/assets/controls/flag-cursor-48.png` (48×48). Editable vector grid: `docs/pixel-sprites/flag-cursor.svg` (24×24 logical pixels displayed at 2×; crisp edges). Tilted gold pole and wavy parchment cloth with a red round-pin emblem. Nearly upright 100° pole; smaller visible silhouette. Hotspot is 19,39 at the pole tip. It matches the existing cursor's visible scale. Editing this cursor does not replace any owner-edited Countries asset.
