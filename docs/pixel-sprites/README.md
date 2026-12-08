# Editable sprites

Native PNGs and one-rectangle-per-pixel SVGs. Each source uses a 24×24 canvas. Files ending `-preview-4x.png` are exact 4× nearest-neighbor previews, not editing masters.

Edit the native PNG in Aseprite, Piskel or any pixel editor with smoothing OFF. Keep transparency and canvas size. Copy the edited PNG to `src/assets/controls/` under its same filename to use it in the game. The interface icons display at 24px; the passport and supplied 24px cursors display at exact 2× (48px).

The SVGs expose every individual pixel for vector editors. When exporting a changed SVG, use a 24×24 transparent PNG with no smoothing. The four supplied game cursors and airplane are preserved exactly.

`passport-native.png` is a new pixel interpretation of the red/gold passport reference; the full-resolution supplied reference remains in `src/assets/controls/passport-reference.png`. `scripts/export-editable-sprites.ps1` recreates the passport and exports the bundle; do not rerun it over a passport edit you want to keep.
