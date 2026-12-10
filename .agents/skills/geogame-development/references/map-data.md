# Map, data and performance

InteractiveAtlas owns MapLibre behavior. Keep geography/selection rules local and independent of optional network tiles. Reuse detailed tiny-country outlines; simplified shapes can turn microstates into unrecognizable polygons. World scope memberships are not administrative-region memberships.

A highlighted target has green fill and darker inset outline, no glow, attached to the actual feature during camera movement. Pale hover applies across applicable map games. Raised coast relief is for resolved countries only. Name All centers a country's interior anchor in usable space above overlays; refit after resize without conflicting camera flights.

Labels use black anchor dots and leaders. Preserve stable anchor-relative placement, angled connections and collision avoidance for unresolved land, anchors and controls. Hiding crowded small labels at wide zoom is intentional. Avoid solving obstruction by endlessly moving all labels or revealing unfinished answers. Test Caribbean crowding, world wrapping and both projections where supported.

Cache geometry/coast derivation, update only changed feature states, bound phone pixel ratio and throttle overlay work. Avoid React state for every pointer/frame. Measure representative interaction before claiming a speedup. Large lazy map chunks remain a known tradeoff; do not introduce a new mapping stack merely to remove a warning.

Follow [roster](../../../../docs/game-roster.md), [geography checklist](../../../../docs/geography-checklist.md) and [detailed outlines](../../../../docs/detailed-outlines.md). New data requires source, license, version, stable IDs and alias/membership review. Do not invent territory ownership, capital exceptions or province assignments.
