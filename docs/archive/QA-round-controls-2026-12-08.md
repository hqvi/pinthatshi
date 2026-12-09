# Round controls verification — 8 December 2026

- 66 automated tests pass. Added coverage for postponed prompts, deferred hint/mistake state, streak resets, persisted skip flags, partial results, clean-record eligibility and global Learned reset without stale-save resurrection. Existing geography/roster/session tests remain passing.
- TypeScript and production build pass. Existing map chunk-size advisory remains (about 309 kB gzip for the renderer).
- Desktop browser: Outline Skip changes the silhouette without Found credit; Round options opens; Finish produces a Finished postcard with unfinished places in review.
- Production-built browser: Outline Skip, restart warning and Cancel verified, no console errors. Home uses a data-URL airplane cursor with fine-pointer enabled and reduced motion off; detection now compares that imported URL instead of a filename absent from the production bundle.
- Phone layout checked at 375×667 and keyboard-height simulation 375×460: Name All input, Hint and Finish remain inside the screen; top-bar Round options remains reachable. Desktop checked at 1280×720.
- Native phone touch/keyboard and an actual live-production pointer trail are not claimed as tested. Preview is provided for device testing. The trail intentionally stays off for touch/coarse pointers and reduced motion. The local map cold start was slow in the browser; this change does not claim to solve map loading performance.
- No source sprite pixels changed. No main/production merge in this checkpoint.


## Phone correction — 9 December

Reviewed supplied 151-second phone recording, including keyboard-open frames. Removed restart dialog; immediate reset semantics unchanged. Shortened Skip/Finish. Fixed conflicting mobile button heights. Mobile typing focus hides header/prompt, pins the map/input/action layout to visualViewport height and offset, and avoids automatic keyboard opening. Hint/Skip preserve input focus; red input focus outline removed on desktop too.

Browser checked Outline and Highlight at 375×420 and 320×360, and Name All at 320×360: visible map/silhouette, actions inside viewport, no horizontal overflow. Name All retained 236px map height at 320×360. Hint kept input focus. Find footer checked at 375×667. 66 tests and production build pass. Real phone keyboard behavior still needs handset verification; viewport simulation does not reproduce every mobile browser's keyboard pan.


## Further phone polish — 9 December

Reviewed the supplied 92-second recording with 12-second samples. Browser verified 320px picker cards and Difficulty inset, Highlight after 375×400 resize with its border attached and Lock in visible, full Central Asia Name All completion with Perfect stamp and final 5/5 accessible score, postcard at 375×812, and distinct Country Atlas / Field Guide home actions. No browser console errors observed. Master and runtime pin PNG SHA256 match; native master now drives the cursor instead of the reduced derivative. 66 tests pass. Reduced-motion branches preserve final score without counting animation. Real handset keyboard pan still requires device confirmation; visuals are reference-inspired, not certified pixel-identical to Farflung.


## Flat phone correction — 9 December

At 320×640 Home, shortcut labels fit without overflow and the atlas reports map view. At 375×380 Name All, no view controls are rendered; accepted Namibia and Botswana moved the map center from 18.49,-23.61 to 24.67,-22.68 and zoom from 2.10 to 2.52, with map/input/actions visible and no console errors. Source pin master remains unchanged. Native keyboard and handset FPS remain device-test limits.

Latest correction: matched pin visible height to the highlight cursor (29px versus 30px), added SVG shoreline outlines behind the Atlas shortcut without changing its label/layout, and expanded Caribbean thumbnail margins. Browser checked the complete island chain at 375×667 and the decorated Home button. 66 tests and build pass.
