# Playable experience checkpoint

Branch: `codex/learn-countries-experience`. Private local build; nothing published or pushed.

## Delivered

Home now follows the reference composition: 46px HUD, dominant atlas, centered 500px title plaque, and a 752px bottom ticket dock. The plaque minimum height is 158.75px and dock minimum height 195px. The app uses its own placeholder wordmark and independently drawn notebook sprite. The notebook has a native 16×16 grid and displays at 32px or 48px with pixelated interpolation. Existing mouse controls remain native 24×24 assets. The globe is plain, without a gimbal.

The Home menu and instructions use native modal dialogs with keyboard dismissal and focus handling. Mute controls synchronize. A destination-labelled globe/map preference persists across Home, variant selection, scope, play and spherical/flat region previews. A small d3-geo dependency supplies proper horizon clipping for SVG globe previews; the interactive renderer remains MapLibre. Its ISC license is included in public/licenses.

The journey is Home → four country variants → scope → play. All 22 scopes retain the 197-country / 253-country-and-territory coverages. Scope previews follow the view preference. Future Capitals, Flags and Administrative Divisions entries are disabled in the Home menu to preserve the reference dock layout.

Find Countries preserves the existing working map/session/postcard flow. Repeated wrong countries and out-of-scope IDs do not add mistakes. Three distinct wrong countries trigger assistance. Streak milestones are 3 and every multiple of 5, excluding the final answer. Fastest completion now saves independently from perfect time; existing perfect records migrate as the initial best. Right-click zoom advances .75 levels around the pointer.

The three typing variants have working map highlights, isolated silhouettes or any-order recall; bottom-center answer fields; automatic recognition and Enter submission; aliases; wrong/duplicate feedback; hints; pause; local unfinished rounds; elapsed/best times; completion; and missed-country review. Name All supports explicit Finish, retaining unnamed countries for review without awarding a full-scope speed record. A second typing hint reveals the name, which the player must still type. Space hints outside controls or in an empty answer field; ordinary spaces inside multiword answers remain usable. Typed answers contribute to the shared learned atlas.

## Verification

- 48 Node tests pass, including every displayed country/territory name, common aliases, distinct wrong pins, all scope/coverage combinations, save migration, review and records.
- TypeScript and production build pass. The existing large MapLibre chunk warning remains.
- Browser checked Home at 375×812, 768×1024, 1280×900 and 1920×1080; no horizontal overflow in measured Home states.
- Phone typing checked at 375×650. Silhouette and answer box have separate measured bounds after fixing an overlap.
- Full Name All Southern Africa round completed with the Swaziland alias accepted as Eswatini; completion and best record displayed.
- Outline wrong answer, hint, correct answer and reload recovery checked. Highlighted-country answer and red-highlight advancement checked.
- Full Find Countries Central Asia regression completed by pinning all five countries; three-answer banner, perfect postcard and best record displayed.
- Screenshots were inspected through the browser tool. A durable screenshot archive has not been exported.

## Remaining fidelity work

This is a playable checkpoint, not a claim of an exact replica. The placeholder wordmark differs by design. Coastline detail, texture density, graticule treatment, globe edge/water treatment, country labels and some camera timing still differ. The Home dialogue copy and four-variant chooser are independently designed extensions because the inspected reference has no equivalent typing flow.

Variant cards now have distinct pin, red-country, silhouette and notebook previews. Typing completion uses a simpler summary than Find's folding postcard. Review resumes are local; completed typed review pools are not presented in a separate notebook library. Full alias coverage, native IME composition, 3D graphics fallback, real software-keyboard behavior and native touch/pinch need further checks. Audible A/B comparison remains unavailable with the current browser tools; Web Audio equivalents are implemented, not verified as matching.

MapLibre's optional remote detail tiles can fail while local Natural Earth geometry stays playable. No backend is needed. Current map bundle size remains a loading/performance concern.


## Follow-up refinement

A shared native-dialog menu/help is now available from every screen. Opening it pauses Find and typing timers; closing it preserves an existing manual pause. Menu → Help → Continue was browser-checked with a stable 0:11 timer throughout, and switching view retained a found Botswana answer. Help describes all four tasks, aliases and input controls. The chooser uses the full available height and correct panel width; distinct previews replace repeated notebook icons. The preview’s geographical shape remains vector geometry; the pin and notebook objects retain their native 24px/16px grids and integer scaling.

Find feedback now retains the resolved prompt for the measured 90ms first-go / 260ms assisted reading pause. A synchronous input lock prevents double submission during that pause. This is a timed state update, with no extra animation added to this frequent action. Typing input defers recognition during composition and ignores modified/composing Space shortcuts. Native IME still requires a device check.


The globe now has a paper surround and a crisp 1px atlas rim, derived from MapLibre's public geographic projection. The rim follows rotation/zoom and is removed in flat view. Analytic tests verify the perspective horizon at equatorial, high-latitude and dateline centers, with invalid projections safely omitted. It introduces no photographic atmosphere or gimbal. This is an original implementation of the approved globe extension, rather than a measured Farflung 3D treatment. Long rounds now use h:mm:ss after the first hour.


Final browser regression: a new Southern Africa Find round finished 5/5 perfect after the feedback-delay change. A double-click on Eswatini added one answer and did not zoom; all subsequent prompts advanced, the final answer produced no redundant five-answer streak banner, and the postcard/best record completed normally. Home was restored to the saved globe view.


Typing layout now follows visualViewport resize events, including keyboard-driven viewport changes that do not resize the layout viewport. At 375×375, the prompt, status, silhouette and answer box all fit above the viewport bottom; Space requested a Namibia hint and typing Namibia advanced to 2/5. This is a browser-sized keyboard simulation, not a claim of native-device verification. Both round displays now refresh at the reference's 250ms interval.


A complete 5/5 Southern Africa round was played using arrow selection and Enter only. Local PNG export downloaded successfully and the 960×640 image was visually inspected. It uses normalized spherical geometry and bundled fonts, without uploading the result. All four variants expose the export action. Typing reviews now have a separate resumable subset slot; they contribute learned countries but cannot overwrite full-scope speed records. Corrupt review saves no longer hide valid normal saves. Prefix-name handling prevents premature Niger/Dominica/Guinea auto-submission while a longer unresolved answer is possible.


## Review checkpoint

The user requested a pause after this milestone. A fresh browser tab restored the Africa Name All review with Ghana found and 51 countries remaining. No browser errors were recorded in that fresh test. The preview was returned to Home and shown for review. The next milestone waits for user feedback. Fine map/motion matching, native-device checks and audible reference comparison remain outstanding.
