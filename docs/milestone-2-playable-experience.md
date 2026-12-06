# Playable experience checkpoint

Branch: `codex/learn-countries-experience`. Private local build; nothing published or pushed.

## Delivered

Home now follows the reference composition: 46px HUD, dominant atlas, centered 500px title plaque, and a 752px bottom ticket dock. The plaque minimum height is 158.75px and dock minimum height 195px. The app uses its own placeholder wordmark and independently drawn notebook sprite. The notebook has a native 16×16 grid and displays at 32px or 48px with pixelated interpolation. Existing mouse controls remain native 24×24 assets. The globe is plain, without a gimbal.

The Home menu and instructions use native modal dialogs with keyboard dismissal and focus handling. Mute controls synchronize. A destination-labelled globe/map preference persists across Home, variant selection, scope, play and spherical/flat region previews. A small d3-geo dependency supplies proper horizon clipping for SVG globe previews; the interactive renderer remains MapLibre. Its ISC license is included in public/licenses.

The journey is Home → four country variants → scope → play. All 22 scopes retain the 197-country / 253-country-and-territory coverages. Scope previews follow the view preference. Future Capitals, Flags and Administrative Divisions entries are disabled in the Home menu to preserve the reference dock layout.

Find Countries preserves the existing working map/session/postcard flow. Repeated wrong countries and out-of-scope IDs do not add mistakes. Three distinct wrong countries trigger assistance. Streak milestones are 3 and every multiple of 5, excluding the final answer. Fastest completion now saves independently from perfect time; existing perfect records migrate as the initial best. Right-click zoom advances .75 levels around the pointer.

The three typing variants have working map highlights, isolated silhouettes or any-order recall; bottom-center answer fields; automatic recognition and Enter submission; aliases; wrong/duplicate feedback; hints; pause; local unfinished rounds; elapsed/best times; completion; and missed-country review. Name All supports explicit Finish, retaining unnamed countries for review without awarding a full-scope speed record. A second typing hint reveals the name, which the player must still type. Space hints outside controls or in an empty answer field; ordinary spaces inside multiword answers remain usable. Typed answers contribute to the shared learned atlas.

## Verification

- 40 Node tests pass, including every displayed country/territory name, common aliases, distinct wrong pins, all scope/coverage combinations, save migration, review and records.
- TypeScript and production build pass. The existing large MapLibre chunk warning remains.
- Browser checked Home at 375×812, 768×1024, 1280×900 and 1920×1080; no horizontal overflow in measured Home states.
- Phone typing checked at 375×650. Silhouette and answer box have separate measured bounds after fixing an overlap.
- Full Name All Southern Africa round completed with the Swaziland alias accepted as Eswatini; completion and best record displayed.
- Outline wrong answer, hint, correct answer and reload recovery checked. Highlighted-country answer and red-highlight advancement checked.
- Full Find Countries Central Asia regression completed by pinning all five countries; three-answer banner, perfect postcard and best record displayed.
- Screenshots were inspected through the browser tool. A durable screenshot archive has not been exported.

## Remaining fidelity work

This is a playable checkpoint, not a claim of an exact replica. The placeholder wordmark differs by design. Coastline detail, texture density, graticule treatment, globe edge/water treatment, country labels and some camera timing still differ. The Home dialogue copy and four-variant chooser are independently designed extensions because the inspected reference has no equivalent typing flow.

Variant cards currently use the notebook object rather than four fully distinct task previews. Typing completion uses a simpler summary than Find's folding postcard. Typing timer checkpoints are less frequent than the reference's display timer. Review resumes are local; completed typed review pools are not presented in a separate notebook library. Full alias coverage, IME composition, 3D graphics fallback, real software-keyboard behavior and native touch/pinch need further checks. Audible A/B comparison remains unavailable with the current browser tools; Web Audio equivalents are implemented, not verified as matching.

MapLibre's optional remote detail tiles can fail while local Natural Earth geometry stays playable. No backend is needed. Current map bundle size remains a loading/performance concern.
