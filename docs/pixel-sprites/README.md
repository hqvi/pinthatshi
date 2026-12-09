# Editable sprites

Native PNGs and one-rectangle-per-pixel SVGs. Each source uses a 24×24 canvas. Files ending `-preview-4x.png` are exact 4× nearest-neighbor previews, not editing masters.

Edit the native PNG in Aseprite, Piskel or any pixel editor with smoothing OFF. Keep transparency and canvas size. Copy the edited PNG to `src/assets/controls/` under its same filename to use it in the game. The interface icons display at 24px; the passport and supplied 24px cursors display at exact 2× (48px).

The SVGs expose every individual pixel for vector editors. When exporting a changed SVG, use a 24×24 transparent PNG with no smoothing. The four supplied game cursors and airplane are preserved exactly.

`passport-native.png` is a new pixel interpretation of the red/gold passport reference; the full-resolution supplied reference remains in `src/assets/controls/passport-reference.png`. `scripts/export-editable-sprites.ps1` recreates the passport and exports the bundle; do not rerun it over a passport edit you want to keep.

The live 2D map-view icon now uses `map-icon-reference.png`, the exact supplied 61×42 reference at native 1× display size. This is intentionally an exception to the 24×24 source set. No resizing, tracing or redraw has been applied to it.

The supplied map reference is now displayed smaller (40×28) with nearest-neighbor/pixelated rendering; its source PNG remains unchanged. The matching globe has a native 16×16 source displayed at exact 2× (32×32), with the map's ink outline, green land and blue water palette. Editable `globe-map-style.png` and SVG are included; this is a second documented native-size exception.

## Current edited masters

- `pinthatshi-pin-preview-4x.png` is now the user's canonical **96×96 master**, despite the historical filename. It contains fine edits that cannot be represented losslessly at 24×24. Keep this file intact. The app's preview reads the full master; the 48px cursor and 24px compatibility copy are generated using nearest-neighbor sampling, never averaging/smoothing.
- `globe-map-style.png` is the user's canonical **16×16 globe**, displayed at 32×32 in the app. Its PNG is copied byte-for-byte to the runtime assets; SVG and 4× preview are refreshed.
- Run `powershell -File scripts/import-user-sprite-edits.ps1` from the repository to apply future edits to those two masters. The original creation/export scripts are reference generators and can overwrite regenerated art; use this importer for your edited masters.

9 December: the live Find cursor now imports the untouched 96px master directly (hotspot 48,76), avoiding the detail loss of the former 48px derivative. The master PNG is unchanged; smaller legacy derivatives are retained for compatibility only.

Correction: Find now uses a 64px nearest-neighbor derivative of the untouched 96px master, hotspot 32,51. The airplane uses a 40px derivative of its 48px source, hotspot 5,5. The importer refreshes both display assets without redrawing either master.

The latest Find cursor uses a 42px nearest-neighbor derivative (hotspot 21,33), giving 29px of visible artwork beside the highlight cursor’s 30px rather than matching transparent canvas sizes. Source master unchanged.
