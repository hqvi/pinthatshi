# Experience audit — 6 December 2026

This ledger supports [SPEC.md](historical-SPEC.md). It records evidence, not an approval to implement.

## Reference inspection

Live reference: https://farflung.game/ and its Learn Countries flow. Initial viewport1258×939; targeted play measurements375×812,768×1024,1280×900,1920×1080. The reference reserved92px for advertising. A resize was allowed to settle before the final measured rectangles; immediate transitional screenshots are not used as settled layout measurements.

### Full rounds played

| Round | Tested | Outcome |
| --- | --- | --- |
|Central Asia1 |Correct Kazakhstan; wrong Uzbekistan for Kyrgyzstan; silhouette hint; location ring; assisted target selection; remaining correct answers |4/5 first-go,2:02, COMPLETE postcard |
|Central Asia2 |All five countries first-go; streak; complete map; PERFECT postcard; return to picker |5/5,1:06 new best, saved badge confirmed |
|Southern Africa |Small enclaves Lesotho/Eswatini; Namibia/Botswana/South Africa; out-of-scope Mozambique input |Context input did not break streak;5/5,0:48 new best |

### All22 sheet entries opened

| Sheet | Count | Initial prompt captured during the sweep |
| --- | --- | --- |
|North and Central |10 |Mexico |
|The Caribbean |13 |Antigua and Barbuda |
|South America |12 |Paraguay |
|Northern Europe |10 |Denmark |
|Western Europe |9 |Luxembourg |
|Eastern Europe |10 |Poland |
|Southern Europe |16 |Montenegro |
|Europe |45 |Italy |
|Western Asia |18 |Bahrain |
|Central Asia |5 |Turkmenistan |
|Southern Asia |9 |Afghanistan |
|Eastern Asia |6 |China |
|South-Eastern Asia |11 |Thailand |
|Asia |49 |Cambodia |
|Northern Africa |6 |Algeria |
|Western Africa |16 |Benin |
|Central Africa |9 |Angola |
|Eastern Africa |18 |Djibouti |
|Southern Africa |5 |Botswana |
|Africa |54 |Equatorial Guinea |
|Oceania |14 |Samoa |
|The world |197 |Seychelles |

The sweep tested entry/framing/prompt presentation, not a full completed round on each sheet. Prompts are shuffled and are not fixed start countries.

### Menu/settings checked

- Home, Menu, Logbook (empty daily history/disabled pagination), Passport (empty daily stamps), Souvenirs (locked objects and earned gold stamp), Archive, Other Games (Learn Countries and unavailable Pinpoint), signed-out Social, guest Account, Inbox Read and empty Unread, signed-out Disputes, How to Play and expanded controls.
- Names On→Off→On; Borders On→Off→On; Clock None→60s→None. Original settings restored.
- Mute→reload→Unmute state confirmed; sound restored afterward.
- No account sign-in, messages, purchases, disputes, deletion, or public sharing performed.
- Learn Countries completion updated local reference-browser records and earned a souvenir as a normal effect of play.

### Measurements and public-source checks

Computed style inspection covered headings, cards, timers, prompts, list rows, hints, zoom controls, canvases, root tokens, keyframes and layering. Public modules were read for exact rules and rendering values where screenshots were insufficient. Temporary source-inspection copies are outside the repository; no reference application source was added to this project.

Deployment-specific source links (observed, not production dependencies):

- https://farflung.game/assets/index-CSQ-YnYf.css
- https://farflung.game/assets/parts-CQ6-4dEl.css
- https://farflung.game/assets/index-DOMciU9V.js
- https://farflung.game/assets/learn-CmjAW2B4.js
- https://farflung.game/assets/maplibre-shell-CBXlOgKV.js
- https://farflung.game/assets/spring-v77316bA.js

Important corrections to older local notes: Newsreader500 prompts; best time is not restricted to perfect runs; streak milestones are3/every5; wide play layout depends on aspect ratio and height; current reference does not implement the requested right-click zoom; mouse/touch small-place radii11/16 rather than the alpha's18/26.

## Wireframe review

File: https://www.figma.com/design/JlvEtlrye8MtaIXUSAfIsX/pinthatshi--Complete-Game-Wireframes?node-id=16-57011

Active page:16:57011, “01 · Plain wireframes — source layouts”. Archived rejected page0:1 was excluded. Page metadata was inspected to inventory Home, all country scopes/variants, shared answer/hint/complete/review/leave states, menu/settings, mobile typing/progress, and future-subject extension screens.

Rendered screenshots reviewed directly: Home/3D18:57011; Countries/3D/modes18:57049; Countries/3D/scope-018:57109; Countries/3D/play-018:57267. Typing/mobile and completion details were also read from exact frame geometry. Source metadata is not proof that a prototype interaction works. No Figma edits were made.

## Capture status and unresolved verification

Screenshots were returned in browser/Figma tool outputs, and36 further browser screenshot buffers were captured during this session, including all22 scope starts and the four settled play widths. They have **not** been exported as a durable local image archive. This ledger does not pretend those buffers are repository files. Export/index remains required before Phase0 can be called complete.

Not yet verified: all widths for every screen/state; native touch/pinch; software-keyboard devices; every hover/pressed state; actual audible playback; all postcard timeline phases; deliberate storage/network/WebGL failures; all signed-in features (outside the requested private scope); original nine photographs. Source-defined fallback text/timing is documented separately from an actually reproduced failure.

The reference source describes a detail-tile fallback after4000ms without usable detail/error recovery. Country pins remain supported by local chart geometry. The failure screen itself was not induced; no network or system settings were changed to manufacture it.

## Confirmed user decisions

- Farflung layout takes precedence over conflicting wireframes.
- Plain atlas globe; no brass gimbal.
- Exact measured dimensions take precedence over4/8px snapping.

Remaining gameplay questions and the approval gates are in SPEC.md§11–12.
