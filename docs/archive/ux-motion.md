# UX, motion, and detailed flags

The approved appearance includes behavior as well as colors. Completion should feel like the map has become a kept postcard, following the supplied Farflung screenshots. Normal practice must remain quick and legible.

## Planned interactions

| Interaction | Purpose and behavior |
| --- | --- |
| Area selection | Focus the chosen geographic area and move between the picker and play layout while preserving spatial context. |
| Correct country | Confirm the selection with color, a label, and progress update; keep the next prompt responsive. |
| Incorrect selection | Brief, readable feedback and another attempt; avoid a large shake or disruptive camera move. |
| Hint | Guide attention to the target without making subsequent controls wait for an animation. Mark the answer as assisted. |
| Completion | Keep the completed map visible, then reveal a postcard with its snapshot, summary, and completion stamp. Offer replay and another area. |
| Silhouette answer | Reveal surrounding geography so the shape is connected to its real location. |
| Flag answer | Confirm the correct place and reveal the flag inside its boundary while retaining a complete rectangular flag reference. |

The [interaction lab](../interaction-lab/index.html) preserves the original completion and flag-fill experiments. Find Countries now uses real answer state, collision-aware map labels, a hard 5/7 CSS-pixel red exterior depth layer, and a captured-map postcard with actual results. Answer feedback is immediate; the pointer-triggered postcard uses the approved 500ms transform/opacity entry, with a 160ms fade under reduced motion and no entry animation after a keyboard completion. Other game modes remain future work. This implementation is not a claim that every Farflung timing or camera detail has been matched.

## Motion requirements

- Frequent actions get brief feedback; the larger celebration occurs at session completion.
- Don't animate every component or make answer entry wait for decorative effects.
- Use transform and opacity where practical. Keep integer scaling for sprite artwork itself.
- Every sequence must support interruption, reset, and an accessible end state.
- Reduced motion removes zoom, tilt, and stamping motion while preserving state information through a gentle fade.
- Keyboard-triggered lab previews settle immediately; keyboard use must not depend on decorative animation timing.
- Play, replay, and next-area controls remain available promptly. No forced countdown before continuing.
- Use actual session state and a captured map snapshot in the application. The lab's numbers and static illustration are sample content only.

## Detailed flag policy

The user chose normal flag images. Use full-detail SVG or adequately resolved raster artwork, preserving proportions and original symbols. Pixel-grid conversion is removed from the active previews and planned game.

The lab shows Brazil, Mexico, Spain, and the Philippines in geographic context. A proportion-preserving flag image covers the country's bounding rectangle and is clipped to its actual polygon, including holes and island components. This naturally hides some artwork outside the shape; a complete rectangular reference stays beside the map. Do not warp the flag to trace the coastline or claim every emblem will remain visible inside every country shape.

Keep a larger full-detail flag available. Don't invent emblem details, replace lettering, or omit identifying stars. Country-shaped fills supplement the full flag rather than replacing it.

## Confirmed completed-map depth

Inspected a live five-country round through completion and postcard reveal on 20 November 2026, then the current public rendering module. The effect is a separate `lc-print` canvas: the answered land union is offset down/right, and the original union plus its outline is removed, leaving the hard side face. The source chooses 5 CSS pixels below a 700px map width and 7px at wider widths, with the red accent at .82 alpha. The postcard capture includes this layer.

The independent static preview uses an equivalent SVG mask with a 7-unit offset and .82 opacity. The playable application's canvas uses the measured 5/7 CSS-pixel rule, removes the original union plus its 1.4px outline, and includes that canvas in the captured postcard. Labels move to nearby clear positions or hide when crowded, while the Found/Revealed lists retain every name.

## Next integration step

Find Countries now connects the atlas to live prompts, answers, review, records, and completion. Camera changes use a 350ms transition, or immediate updates with reduced motion. The next milestone adds country recall and identification; normal-image flag rendering joins real sessions in the flags milestone. Continue refining the common atlas surfaces rather than adding disconnected demos.

## v0.6 guided feedback and camera motion

The smooth-map checkpoint supersedes the earlier immediate hint/refit behavior. First Space shows the silhouette, second Space circles the location, and the third mistake automatically enables the location cue. Wrong-country fills and direction arrows persist for that prompt. Ordinary answer clicks never refit the camera. Scope-wide completion capture occurs behind the opaque paper surface after the stationary-map hold.

### 2026-12-03 — Arrow accuracy and clear connections

Direction arrows now aim at the projected target anchor without eight-direction snapping. Their length follows the projected distance, stops short of the target, and is capped at 112 CSS pixels. Close guesses have green arrowheads, medium distances amber, and far guesses red; the smooth color scale uses geographic distance so zooming does not change its meaning. The arrowhead and origin shrink with very short arrows.

Location rings enclose the complete country shape and follow the camera. A revealed target keeps its black outline; only wrong guesses receive a red country outline.

Country plaques are placed in geographic order. Both rectangles and connecting segments reserve space, rejecting crossed or closely overlapping connectors and connections through another plaque or country marker. Arrow and location-ring bounds are also reserved. All connectors are painted beneath all plaques. A plaque without a clear placement is omitted until more room is available; every found name remains in the sidebar.

Validation: 34 tests and production build pass. A separate local Caribbean fixture with eleven found countries and a Barbados-to-Dominica wrong guess checked dense labels, both hint stages, black reveal outlines, and RMB zoom. No browser errors were recorded. Overlay p95 ranged from 1.8 ms before feedback exclusions to 7.6 ms during the final dense/zoomed check; these local overlay timings do not establish whole-page FPS.

### 2026-12-03 — Controls guide and full region-card context

The round footer includes a compact mouse-button guide beside Hint: left-click pins, right-click zooms, scrolling zooms, and dragging pans. A coarse-pointer device gets tap/pinch/drag instructions instead. Round options retain the keyboard shortcuts.

Region SVGs fit their selected-country bounds with `meet`; only the physical panel edge clips the map. Removing the internal geographic clip lets neighboring countries fill the previously empty strips. Surrounding countries have stronger borders while retaining muted fills. Selected coastlines beyond the nominal area rectangle, including Iran and Sudan, now contribute to the fitted bounds. European Russia retains local framing; the world overview includes Greenland's northern coast.

Validation: 35 tests and production build pass. Reviewed the Asia region-card grid and round footer in the browser, checked a 390 × 844 layout without horizontal overflow, and found no browser errors.

### 2026-12-03 — Pixel controls and easier small-place selection

Thumbnail viewBoxes now expand to the measured panel aspect ratio. This preserves the fitted country bounds while eliminating the remaining internal letterbox gaps. Fills are drawn before all borders, so later land faces cannot erase earlier outlines. SVG definitions reuse geography across wrapped world copies.

Easy selection defaults on and can be switched in the picker or Round options. Markers use the smaller projected dimension of the main land shape, remain usable for genuinely tiny places at maximum zoom, and have stronger cream/dark rings. Ring size is reduced at world zoom to limit clutter. Hit testing checks projected centers directly with an 18px mouse or 26px touch radius, without depending on a GPU query returning a faint marker. Already-found places are excluded from marker hits. Turning the setting off hides marker aids and uses country shapes only; the preference is saved locally. Initial camera framing, reset, and Fit area now include the actual selected country/territory geometry.

The pin cursor is 24 × 30 with its hotspot at the needle tip. The footer uses original colored pixel mouse/pan sprites and darker 17px labels.

Validation: 37 automated checks cover the existing flows plus aspect-fit containment, forgiving territory clicks, overlapping found/unresolved markers, and narrow-place eligibility. Browser checks confirmed full panel aspect matching and actual clicks 15px outside Maldives and British Indian Ocean Territory geometry. Colored controls rendered without browser errors.

### 2026-12-04 — Action-only sprite guide and archival paper

The guide now shows native 12 × 16 PNG mouse/pan indicators followed only by `pin`, `zoom`, `zoom`, and `pan`. Colored fields fill their whole mouse-button region. Full input descriptions remain in accessible labels. The cursor is a native transparent 24 × 32 PNG from a 12 × 16 source grid, enlarged exactly 2× with a needle-tip hotspot at 12,30. These assets have hard pixel edges and binary alpha; regenerate with `scripts/create-control-sprites.ps1`.

Actual game paper surfaces use a new archival-paper image with cellulose fibers, warm mottling, and faint aging rather than the previous tiled square dots. The map overlay uses a light multiply treatment to preserve border and label contrast. The original reference-sheet texture remains unchanged. See [material provenance](ui-materials.md).

Validation: 37 tests and production build pass. Native asset inspection confirmed a five-color cursor with only alpha 0/255 and identical pixels within each 2 × 2 block. Browser checks confirmed the visible action-only text, all four sprite images loaded at their native 12 × 16 size, readable library and round surfaces, and no horizontal overflow at 390 × 844. No browser errors were recorded.

Grid/coordinate overlays draw synchronously from MapLibre camera frames, with 180ms spacing crossfades and spacing hysteresis; GPU waves keep stable geographic positions. The interface does not ease overlays behind the camera. Region-card hover uses a 160ms translation/border response; the mode card straightens from a slight tilt over 180ms. Streak banners use a brief entrance, with gold confetti only at ten and later milestones. Keyboard celebrations omit positional entrances, and reduced motion removes particle travel and tilt.
