# Preserve pixel assets

The owner edits sprite pixels personally. When asked to apply an edit, use that exact file. Do not redraw, recolor, regenerate, smooth or replace it with an older master. Inspect dimensions, transparency and visible bounding box before changing cursor CSS/hotspot; equal canvas sizes do not imply equal visual size.

Active Find cursor: `src/assets/controls/pinthatshi-pin-48.png` from repository root. Baseline SHA256 on 10 December 2026: `6562D97F68DBC10994FEE66881B171C0E835801B85572D286F7F65486A360817`. This is provenance, not a requirement to revert later owner edits. The importer deliberately does not overwrite this file.

Use nearest-neighbor/pixelated rendering and sensible integer scaling where possible. Keep editable source and runtime derivative roles clear. UI airplane, game-surface cursors and preview pins have distinct sizes and hotspots. Previews pin inside the country's filled geometry, not the panel center.

Read [pixel source notes](../../../../docs/pixel-sprites/README.md) and [cursor notes](../../../../docs/cursor-sprites/README.md) before running import scripts. Compare hashes before/after work unrelated to artwork. Credit hqvi for some pixel sprites without claiming every sprite is owner-made.
