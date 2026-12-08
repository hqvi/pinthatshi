# pinthatshi

A geography learning game I'm building one version at a time.

Find countries, remember capitals, recognize flags, and eventually learn the regions and provinces closer to home. The visual direction is an aged-paper atlas with crisp pixel sprites, with Farflung's **Learn Countries** as the main reference.

## Where the project is now

**Playable experience checkpoint.** Home uses the measured map, title-plaque and ticket-dock composition. Learn Countries offers Find Countries, Name the Highlighted Country, Name the Outline, and Name All across 22 scopes. Globe/map preference persists through screens and previews. Rounds, hints, aliases, missed-country review and best times save locally. Capitals, Flags and Administrative Divisions remain future subjects.

This is still a fidelity pass. See [the approved specification](SPEC.md), [stack](STACK.md), and [current delivery notes](docs/milestone-2-playable-experience.md) for verified behavior and remaining differences.

- [Game design and complete mode catalog](docs/game-design.md)
- [Smooth-map checkpoint and verification](docs/smooth-map-checkpoint.md)
- [Playable roster and session rules](docs/game-roster.md)
- [Version roadmap and how we'll build](docs/roadmap.md)
- [Wireframe guide](docs/wireframes.md)
- [Visual direction and sprite rules](docs/visual-direction.md)
- [Actual font and color reference sheet](docs/style-guide/index.html)
- [Completion depth and country-shaped flag preview](docs/interaction-lab/index.html)
- [UX and motion requirements](docs/ux-motion.md)
- [Farflung design inspection](docs/farflung-design-audit.md)

## Run the application

Use Node.js 22.12 or newer and npm:

```sh
npm ci
npm run dev
```

Open the local URL printed in the terminal. `npm run build` checks TypeScript and creates the production files in `dist/`. `npm run preview` serves that build locally. The app uses bundled fonts and atlas illustrations; it needs no account or API key.

The Learn Countries screen keeps the atlas fixed while its paper sidebar scrolls. Region cards fit selected country coastlines and keep neighboring countries visible through the panel edge, with readable context borders. A region card starts or resumes that map directly. Drag to pan or rotate. In Find, arrows select countries and Enter pins the selection; use the wheel without Ctrl, the zoom buttons, or keyboard plus/minus to zoom. Pinch zoom works on touch devices. Space first shows the country silhouette and then its location. RMB zooms three quarters of a level around the pointer; LMB selects without zooming. The compact footer guide uses native pixel mouse indicators with fully colored button areas and only the action labels: pin, zoom, zoom, and pan; touch devices show tap/pinch/drag instructions. Round options contain Pause/Resume, Finish round and Restart round; Find also offers Hide timer. Hint and Skip for now sit together on desktop and phones. Skip requeues the current country without revealing it, resets the streak and keeps it flagged for review even after a later correct answer. It is disabled for the last unresolved country. Name All uses Finish round beside Hint instead, since it has no fixed target.

The renderer uses bundled Natural Earth v5.1.2 1:50m country, map-unit, and coastline geometry. Hover and answer checks use the displayed polygons; small places have circular selection aids. This is generalized atlas geometry, rather than street-level or cadastral boundary data. Separate coastlines keep shores solid and inland boundaries dash-dotted. Adaptive coordinate grids draw from the same camera frame as the map, with readable edge labels and spacing crossfades. Cached GPU point sprites render horizontal waves beneath land and coastal bands; existing wave positions persist as more detail fades in. Camera frames do not trigger React state updates.

Optional OpenFreeMap/OpenMapTiles details add lakes, rivers, and roads at closer zooms. No API key is required; network access is needed for these detail tiles. Local country geometry remains playable when optional tiles fail. Country/city answer labels are deliberately absent. Shared boundary segments render only once, preserving dash patterns. Easy selection is enabled by default: small and narrow places have clearer markers with forgiving 18px mouse / 26px touch hit areas, tested directly against their projected centers. Found markers do not intercept unresolved ones. Markers fade as their shapes become large enough to select; tiny markers stay available at maximum zoom. Turn off “Easy to select small places” in the map picker or Round options for shape-only selection. The preference persists locally. Initial framing and Fit area include the selected countries and territories. Compact map credits link the required source attribution.

Region cards, country plaques, sidebar dots, progress ticks, and postcards share one deterministic per-map palette. Completed maps retain their offset red edge. Wrong guesses retain their red fill and an accurately aimed arrow that shortens for nearby targets, scales with zoom, and changes from green through amber to red with geographic distance; the third mistake automatically circles the correct location. Revealed countries keep black outlines inside their red location ring; red country outlines are reserved for wrong guesses. Crowded and tiny-country plaques use offset leader lines that avoid other labels, connectors, country markers, arrows, and hint rings. Labels without a clean placement stay hidden until there is room. First-try unassisted streaks celebrate at 3, 5, 10, 20, 30, and every subsequent ten. A captured map fills the postcard title and picture; pointer completion holds the map briefly before the postcard and stamp arrive. Keyboard completion is immediate; reduced motion removes positional entrances and compass wobble. The fine compass needle reacts to horizontal panning and settles north. The map cursor and control icons use 24×24 sprites with visible 2×2 pixels. The round pin has a straight needle whose tip marks the click position. Flags remain full-detail images.

Synthesized sound cues cover UI clicks, entry, correct/wrong answers, hints, streak milestones, paper, and stamps. Sound starts after a user gesture. Mute persists locally and audio suspends when the tab is hidden.

Unfinished rounds save separately by region and coverage, preserving compatible saves and archiving earlier geography sessions. Earlier records stay stored under their original dataset keys; updated geography/rules use new records. Learned totals count actual found places, including assisted answers; a postponed country adds no credit until correctly answered. Start again, Restart round and Play again ask before clearing Learned across the entire atlas. They retain Best records and other saved rounds. Review does not clear Learned. One clean Best is shown: a complete full-scope round without mistakes, hints, skips or reveals. Finish round saves a partial result and sends unfinished countries to review; it cannot earn Perfect or Best. Unrecognized, duplicate and out-of-scope typed submissions remain forgiving. Recognized wrong answers to a targeted prompt count as mistakes. Older unverifiable typing times remain stored but are not presented as clean Best. Review cannot replace full-map records. The timer pauses while the tab is hidden, the map is unavailable, or the round is paused. Storage is specific to this browser/origin; no account or cross-device sync exists yet.

`npm test` runs 66 checks covering geography, adaptive grids, every scope/coverage combination, palette consistency, scoring, review, save migration, independent region saves, records, and label layout. GitHub Actions runs tests and production builds when changes are eventually pushed.

## Open the original design previews

Open [docs/wireframes/index.html](docs/wireframes/index.html) in a browser. It works without installing packages or connecting to a service.

For a local browser preview with Node.js:

```sh
node scripts/preview.mjs
```

Then visit the local address printed in the terminal. Press `Ctrl+C` in that terminal to stop the preview.

The walkthrough includes Home, Games, Areas, Play, and Results. It uses illustrative content and map placeholders. Buttons demonstrate navigation; they don't check geography answers or save progress yet.

The wireframe colors and system fonts are temporary. The [visual reference sheet](docs/style-guide/index.html) uses locally bundled VT323 and Bungee, the measured Farflung palette, pixel-grid object examples, and normal full-detail flag images. With the preview running, open `/style-guide/` to see it. This is preparation for v0.2, not a completed map or 1:1 application.

The [interaction lab](docs/interaction-lab/index.html) adds a replayable completion postcard with a hard raised-map edge, plus clean flags clipped into country shapes. Open `/interaction-lab/` with the preview running. It uses illustrative results and independent static Natural Earth crops; the real game and geographic dataset are still to be built.

## First playable milestone

**Available in this alpha:** Find Countries across the whole world, by subregion or continent, with hints, found/remaining lists, Skip for now, partial Finish round, a completed-map postcard, review, and local perfect-time records. Countries & Areas includes overseas places such as French Guiana.

Later versions add country recall, capitals, flags, mistake review, and country packs. The Philippines comes first, followed by the USA and UK.

## Build approach

React, TypeScript, and Vite run the application. Shared components render the atlas and area cards; URL state controls navigation and area selection. MapLibre, its worker, and the bundled geographic data load when the area screen is opened. The original plain HTML design previews remain available separately.

Each verified step gets a focused local Git commit. The owner explicitly authorized pushing the round-controls checkpoint on 8 December 2026 for phone testing. Push this checkpoint to its review branch; production main stays unchanged until approved. See [development workflow](docs/development-workflow.md).

## References and data

The Farflung reference guides visual and interaction design. The implementation will use our own application code and independently sourced geography. Data and asset sources, attribution, and applicable licenses will be documented as they are introduced. No Farflung application bundles, custom artwork, or datasets are included in this repository.

Country and area totals will come from a published, versioned content checklist. Wireframe examples do not establish final geographic coverage.

The app's overview artwork uses Natural Earth v5.1.2 1:50m public-domain cartography. It does not establish the final quiz checklist. After regenerating interactive geography, run `node scripts/create-atlas-art.mjs` to rebuild the overview from that same bundled roster and shared place colors. Normal installs and builds use committed artwork and need no source download.

Interactive geometry combines the same country source with [1:50m map units](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_admin_0_map_units.geojson) so overseas areas such as French Guiana are selectable without splitting countries into ordinary internal subdivisions. Regenerate using `node scripts/create-geography.mjs <countries-file> <map-units-file>`. The generated source checklist documents the initial grouping, and tests guard the key relationships. The interactive renderer supports Pacific views across the date line; small-place aids supplement the geometry available at this resolution.

Upstream font notices are retained in `docs/style-guide/fonts/` and copied to `public/licenses/` for inclusion in builds. GitHub Actions runs the TypeScript and production-build checks on pushes and pull requests.
