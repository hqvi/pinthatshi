# pinthatshi — experience specification

Status: **spec and stack approved; remaining gameplay choices delegated to the agent**. Implementation proceeds on `codex/learn-countries-experience`. Reference verification limits below remain disclosed.

Inspection date: 6 December 2026, Asia/Taipei. Scope: private personal-use Learn Countries, with four variants. No application code has been changed for this specification. The existing alpha is evidence about the repository, not proof that the requested experience is finished.

## 1. Authority, scope, and evidence

The latest user instructions control. Confirmed during this audit:

1. Farflung's layout takes priority when the wireframes differ.
2. Use a plain atlas-styled 3D globe. The earlier brass gimbal requirement is retired.
3. Preserve exact measured dimensions, including fractional typography and dimensions outside a 4/8px grid. Use a 4/8px grid for new layouts where it does not contradict measured reference geometry.
4. Journey: Home → Country variant → Scope → Play. These added stages remain required even though live Farflung goes directly from Home to its country scope picker.
5. Default view is 3D. The destination-labelled toggle changes all relevant screens and previews and persists. The 2D view follows the reference atlas. The globe is an extension: no inspected Farflung globe exists to measure.
6. Write independent application code; use independently obtained Natural Earth data, a placeholder pinthatshi logo, and the user's own 16×16–24×24 sprites. Do not ship Farflung's code, textures, illustrations, branding, or dataset.
7. Only Learn Countries is playable in this scope. Capitals, Flags, and Administrative Divisions require future extension points, not current implementations.
8. Complete the spec, resolve gameplay questions, and obtain spec approval before proposing the stack for its separate approval. Do not implement before both approvals. Each subsequent milestone requires comparison and user acceptance.

Evidence labels used below:

| Label | Meaning |
| --- | --- |
| Measured | Live DOM/computed styles, rendered screenshots, or public-source inspection on the date above |
| Played | Interaction exercised in a real reference session |
| Required | Explicit user requirement or confirmed answer |
| Proposed | A necessary extension without a reference equivalent; requires approval |
| Pending | Not yet established; must not be presented as an exact measurement |

Primary reference: [Farflung](https://farflung.game/), Home → Learn Countries; the direct [Learn Countries URL](https://farflung.game/learn-countries) is also a reference entry. Browser inspection used the interactive application, not the server-rendered FAQ alone.

Reviewed [recording-structured-brief.md](../../recording-structured-brief.md), [wireframe-screen-inventory.md](../../wireframe-screen-inventory.md), the local walkthrough documentation, prior design/motion/roster documents, and the active [Figma wireframes](https://www.figma.com/design/JlvEtlrye8MtaIXUSAfIsX/pinthatshi--Complete-Game-Wireframes?node-id=16-57011). The Figma page is “01 · Plain wireframes — source layouts”; “Archived · Rejected styled draft” is not visual authority. Original photographed sheets referenced by the inventory were not located in the workspace or attached to this chat's visible input. The reconstructed Figma file was inspected instead; this does not establish a photograph-by-photograph comparison.

### Phase 0 completion limits

Three full rounds were played: Central Asia assisted (4/5 first-go, 2:02), Central Asia clean (5/5, 1:06 new best), and Southern Africa (5/5, 0:48 new best). All 22 sheets were opened and their initial play states captured. Menu destinations, all six states of the three difficulty controls, mute persistence, hints, wrong and out-of-scope input, completion, records, dragging, and fit-area were inspected.

**Phase 0 is not exhaustive or complete.** Browser captures and 36 additional screenshot buffers were taken during the audit, but a durable local screenshot archive has not been exported. Not every state has been captured at all four widths. Audio definitions were inspected, but the browser tool supplies no audible playback/capture for a listening comparison. Native touch/pinch, a real phone software keyboard, every hover/pressed state, signed-in states, and deliberately induced graphics/network/storage failures remain unverified. These items remain in the audit ledger; they are not silently waived by this draft.

## 2. Screens, states, and navigation

### Shared shell

Required on every relevant screen: persistent destination-view toggle, mute/unmute, visible keyboard focus, and meaningful Back/Home actions. Preserve view and mute on navigation and reload. Menus overlay the current scene; closing returns focus to their opener. Map drag/zoom cannot answer a prompt accidentally. Map attribution remains available.

Reference shell: wood surround, inset atlas frame, parchment surfaces, double/ink rules, square controls, pixel UI text, book-serif prompts, and separate map/UI layers. Measured reference advertising occupies 92px above the game. Proposed private-game adaptation: omit ads and their reserved strip; retain the 12px frame inset relative to the application viewport. This omission changes absolute vertical coordinates and must be acknowledged in comparison captures.

### Home

Required: placeholder logo; dominant Learn Countries entry; secondary Capitals, Flags, and Administrative Divisions entries; Menu and destination-view control at the upper right; restrained pointer response in both globe and map views.

Farflung's daily-expedition title, daily challenge, archive, account, and promotional FAQ are reference observations, not automatically new pinthatshi gameplay. Proposed future-subject entries remain visible but clearly unavailable. Do not make them appear playable.

States: first visit/3D; returning preference/2D; pointer over scene; primary hover/press/focus; future entry unavailable; menu open; local unfinished round available; graphics loading; 3D unavailable with an explicit 2D fallback. Exact pointer displacement, spring, and globe camera remain pending design approval and measurement in our eventual build.

### Country variant chooser

Required entries, in this order: Find Countries, Name the Highlighted Country, Name the Outline, Name All. Each has its own meaningful preview. Globe previews follow 3D preference, atlas previews follow 2D; the isolated silhouette must still communicate the Outline task. Back → Home; selection → that variant's Scope; Menu → shared menu. Keep mute/view access.

States: default; hover; pressed; keyboard focus; pending preview data; unavailable preview with usable text entry; 2D/3D switched. No Farflung counterpart was found: final dimensions and transition are proposed, not measured.

### Scope picker

Required: dominant map/globe; scrollable continent/subregion choices; world overview; whole world at the bottom; scope counts and existing best times; coverage separate from recognition task. The selected variant is visible. Back → variant chooser; Home → Home. A scope card starts the scope; no extra Start stage is required by the reference.

Coverage labels: “Countries” and “Countries & Territories” (proposed wording). Earlier Easy/Hard wording describes coverage, not Outline difficulty. Preserve both coverages across all variants; do not treat the Outline variant as territory coverage.

States: fresh/no best; completed; perfect badge; coverage changing; active preference; scrolling/sticky continent headings; first/last scroll position; empty scope; geometry loading; data failure/retry; unavailable 3D; resume candidate. Empty/error behavior is required but reference screenshots for failures remain pending.

### Find Countries play

Required content: scope, elapsed and best times, progress, “Find {country}”, feedback, Found count/list, Still to Find count/list, hints, control guide, map zoom and fit controls. Wide layout follows Farflung; compact layouts reposition the prompt and dock and may hide the lists. The wireframe mobile progress view supplies a required accessible way to inspect hidden lists.

States: initial prompt; country hover; pointer-down; keyboard-selected country; water/no selection; drag; wheel/pinch; fit; correct first-go; correct later; correct after silhouette hint; correct after location reveal; distinct wrong country; repeated wrong country; already-found country; country outside the sheet; silhouette hint; ring hint; exhausted/disabled hint; streak; final input locked against duplicate completion; completed map; postcard; new best; replay; next scope; review; leave/pause/resume; loading/failure.

Back during play returns to scope selection through the approved leave behavior. Home returns to Home through the same policy. Exact resume policy is a question in §11.

### Typing play

All three typing variants use a bottom-center answer box inside the map panel, with prompt and feedback remaining legible. Keyboard-open mobile layout is a first-class state. Submitted names are hidden from “Haven't Named” until revealed/end, as shown in the active wireframes.

States in addition to shared play: empty field; focused; composing with IME; valid alias; wrong answer; unknown name; out-of-scope answer; duplicate; correct; blurred; keyboard open/closed; hint; explicit finish; empty review. These variants have no inspected live Farflung equivalent. Their gameplay decisions are listed in §11.

### Completion and review

Reference: completed multicolour map, hard down/right depth, a folding postcard, geographic title with map-colour imagery, first-go tally, elapsed time, previous/new best, COMPLETE or PERFECT stamp, Play Again, Next Map, and Share. Clicking the postcard opens the map; “Fold the map” returns to the postcard. A perfect-sheet reward was observed in Souvenirs.

Required pinthatshi additions: missed-place review and replay/review navigation. Proposed: replace external Share with a local Save image action or omit it, pending §11. Review displays correct/assisted/missed classifications and can launch practice of the relevant subset. A review subset cannot overwrite a full-scope record.

States: pointer completion; keyboard completion; reduced motion; complete/perfect; first record/new record/slower result; empty review; nonempty review; postcard snapshot failure with text/results still usable; return to map; refold; next scope; same-scope replay; leave.

### Menu/settings/help

Proposed private menu: Continue round when available, Home, How to play, Settings, Map credits. Settings: sound, 2D/3D preference, reduced motion, keyboard controls. Existing Figma Menu/Settings frames supply the feature inventory; Farflung's measured paper and controls supply the treatment.

Observed Farflung menu: Logbook, Passport, Souvenirs, Archive, Difficulty, Other Games, Social, Account, Inbox, Disputes, How to Play, support/social/legal links. Logbook, Passport, Archive, and the rarity scoring/tutorial serve the daily expedition. They are outside Learn Countries unless explicitly added. Signed-out social/dispute/account states were read without signing in. Inbox Read and empty Unread were checked. Account deletion was disabled; no deletion was attempted.

Reference Difficulty has Names On/Off, Borders On/Off, Clock None/60s. All were exercised and restored. They are daily-expedition settings; Learn Countries forces borders/learning behavior separately. They are not the Countries/Territories coverage selector.

## 3. Country roster and scopes

Live reference counts, observed across every sheet:

| Group | Sheets and countries |
| --- | --- |
| North America | North and Central 10; The Caribbean 13 |
| South America | South America 12 |
| Europe | Northern 10; Western 9; Eastern 10; Southern 16; Europe 45 |
| Asia | Western 18; Central 5; Southern 9; Eastern 6; South-Eastern 11; Asia 49 |
| Africa | Northern 6; Western 16; Central 9; Eastern 18; Southern 5; Africa 54 |
| Oceania | Oceania 14 |
| Everything | The world 197 |

This is 22 selectable sheets. North America has two subregion sheets and no separate all-North-America card in the inspected country picker. The reference's daily Passport does have a 23-country North America total; that is a different screen.

Required data source: independently acquired Natural Earth. Its [terms](https://www.naturalearthdata.com/about/terms-of-use/) identify the map data as public domain. Existing project data identifies Natural Earth v5.1.2 at 1:50m, 197 countries and 56 additional areas (253 total); these are repository facts, not a live Farflung territories option. The exact territory roster and grouping need approval before using those totals as final scope labels.

Country policy currently documented in the repository: 193 UN members plus Holy See/Vatican City, Palestine, Taiwan, and Kosovo. Preserve source classification separately from game inclusion. Countries and territories need stable distinct identifiers, explicit membership, and no duplicated answer inside a round. Antarctica is currently excluded. Territory parent relationships must not turn disputed-source claims into administrative labels.

## 4. Exact Find Countries rules

The following is the inspected reference behavior unless marked otherwise.

### Setup and prompt progression

The selected scope supplies a unique country pool. Shuffle its order once per new round (Fisher–Yates behavior was inspected). Ask one country at a time. The pending count starts at N; progress text initially reads 1 of N. Correct selection inks and labels that country, then advances. The final answer completes once, stops the timer, and starts completion. No lives, numeric distance-points game, or forced countdown was found in Learn Countries.

First-go feedback has a 90ms reading delay; assisted/later feedback has 260ms. These are source timing inputs, not the entire end-to-end latency or camera duration.

### Input outcome table

| Input | Rule |
| --- | --- |
| Current target, no distinct wrong guess or hint/ring | Resolve as first-go |
| Current target after mistake or silhouette hint | Resolve as later, unless ringed |
| Current target after location ring | Resolve as shown |
| Different unresolved country inside pool | Add it to distinct tried countries, retain target, reset consecutive first-go run |
| Third distinct wrong country | Automatically ring the target |
| Repeat a country already tried for this target | “already tried”; do not add a distinct mistake |
| Already resolved country | “already found”; do not penalize; reference also calls attention to its existing plaque |
| Country outside sheet | “not on this sheet”; retain score and streak |
| Water/no selectable country | No answer transition |
| Drag or pinch | Move camera; no answer transition |

A Southern Africa round retained a three-answer streak and 5/5 perfect completion after a Mozambique context click. An incorrect Uzbekistan guess for Kyrgyzstan within Central Asia lowered the final first-go tally to 4/5.

### Scoring and records

Let N be pool size; F be the number resolved with no wrong country, hint, or automatic ring. Summary score is **F/N first-go**, not daily rarity distance. Percentage, if displayed by pinthatshi, is proposed as 100×F/N and is not a measured reference readout.

Perfect means F=N. Consecutive first-go answers increment a run; an actual in-scope miss resets it, and resolving an assisted answer resets it. Inspecting the hint function showed it marks assistance immediately; the run counter is reset when that assisted answer resolves. Streak banners occur at 3 and every multiple of 5 (5, 10, 15, 20, …), except on the final answer. Gold treatment begins at 10. Do not use the old local 3/5/10/20-only schedule as a reference claim.

**The inspected reference saves fastest completion time independently of perfection.** Its completion path calls the best-time comparison for every completed sheet, and records perfect status and best first-go run separately. The existing alpha's perfect-only time policy differs. The spec's default target is current Farflung behavior; preserving older local records requires separate dataset/rules keys. A first-go performance record can coexist with the fastest completion time; never label them interchangeably.

Source timer uses monotonic elapsed time, pauses accumulation when the document is hidden, and refreshes the displayed value on a 250ms interval. Display floors total seconds, with m:ss below an hour and h:mm:ss thereafter. Loading/unavailable-map timing and menu/leave timing require remaining interaction verification.

### Hint progression

Hint/Space, stage 1: silhouette beside prompt plus textual rough location. Target remains unanswered; button becomes “Show it”. Stage 2: target location ring; button becomes disabled/spent. Player must still select the country. The third distinct wrong country activates the ring automatically. Shape/ring usage removes first-go eligibility. Preserve the distinction between finding an assisted country and skipping it.

“Reveal & Skip” exists in the current alpha but was not found as a reference Learn Countries control. Whether to retain it is an extension question. Do not quietly count a skip as Found.

## 5. Typing variant rules requiring approval

Common required behavior: aliases such as USA = United States; bottom-center input; missed-country tracking; hints and mute; 3D/2D continuity; usable phone with keyboard open.

Proposed shared answer processing: explicit Enter/submit, ignore empty submissions, preserve IME composition, normalize case and surrounding/repeated whitespace, accept reviewed aliases, and distinguish duplicate/out-of-scope/unknown/wrong-target responses. Accent folding, punctuation normalization, fuzzy spelling, and answer auto-completion are unresolved in §11. Never silently accept an ambiguous alias such as “Congo”.

| Variant | Required task | Unresolved details |
| --- | --- | --- |
| Name the Highlighted Country | Highlight one country within surrounding geography; allow zooming out for context; type its name | Initial camera; hint ladder; whether a valid different in-scope country is a mistake |
| Name the Outline | Isolate one country's silhouette, with no neighbouring geography; type its name | North-up vs rotation; islands/overseas pieces; silhouette projection; hints and eventual context reveal |
| Name All | Recall all countries in scope, any order, without per-country prompts | Finish-early control; hints selecting a remaining target; mistake attribution; scoring denominator |

The active wireframes hide unanswered names for all typing variants. Preserve this to avoid giving away answers. Already-named countries can retain map labels. A clue must not expose the answer through accessible labels, input suggestions, or a hidden DOM list.

## 6. Measured component geometry and typography

All values are CSS pixels unless stated. These are reference measurements, not grid-rounded replacements. Advertising and safe-area offsets are separate.

| Component | Measured specification |
| --- | --- |
| Frame edge | 12 |
| Title/HUD height | 46; corner button visible box 45×45 |
| Scope sidebar at width ≥900 | clamp(400px, 38vw, 520px); border-left 3px double ink |
| Scope inner paper | 22px 22px 28px at desktop |
| Scope cards | Two columns; grid gap 15px vertical/12px horizontal; grid padding 6px 2px 8px; continent/world cards may span both columns |
| Card caption | min-height 34; padding 4px 9px 1px; 15px text; line-height 1.05; tracking .08em |
| Card borders | 2px hard shadow outline; 3px downward hard offset; image/caption divider 2px |
| Scope heading | Bungee 400, 37.5px / 39.375px |
| UI body | VT323 400, 18.75px / 25px |
| Small/fine | VT323 15px / 20px; fine 12.5px |
| Prompt | Newsreader 500, 23px / 28px compact; 30px / 35px at ≥900px and height ≥501px; tracking 0; 5px top margin |
| Prompt panel | Compact padding 9px 14px 11px; desktop 10px 18px 12px |
| Timer | VT323 25px / 22.5px; best suffix 15px / 15px |
| List headings | 15px; padding 14px 0 8px; sticky top −2px; weight 400 |
| List | Two columns with 16px column gap; row gap 7px between dot and text; row padding 3px 0 2px; 15px / 16.5px; tracking .04em |
| List dots | 9×9; 1px border; 1px top margin |
| List panel | Padding 2px 16px 16px 18px; independent vertical scroll |
| Hint | 25px / 25px; padding 4px 12px 0; 58px high in sidebar; compact desktop minimum 50 |
| Shortcut badge | 12.5px / 12.5px; padding 2px 4px 0; 1px border; opacity .8; shown for fine hover pointer |
| Map +/− buttons | 36×36 visual boxes, hard 2px outline and 3px drop; 18.75px text |
| Compass/whole sheet | 58×58 visual box |
| Map plaque | 12.5px, uppercase .04em, line-height 1; 1px ink border; sheet at 90% alpha; padding 3px 4px 1px, compact ≤600px uses 2px 3px 0 |
| Focus | 2px accent outline, offset 4px for buttons/scope cards |
| Disabled | Opacity .55, default cursor, no pressed transform |
| Corners | Square, radius 0 for panels/cards/buttons; circles remain circular |

Newsreader is not currently in the project's bundled-font list. Its [upstream licence](https://github.com/google/fonts/blob/main/ofl/newsreader/OFL.txt) is SIL OFL 1.1; retain its notice when bundling it. VT323, Bungee, Yellowtail, and Oswald are already bundled with notices. Use exact free upstream fonts where licensing allows; a substitute font is not necessary merely because it is a reference font.

### Wireframe measurements retained as source evidence

These are reviewed Figma dimensions, not final overrides of Farflung:

| Frame | Source geometry |
| --- | --- |
| Desktop frames | 1440×900 |
| Home/3D | Background x70 y65 w1300 h790; logo x385 y65 w670 h180; primary entry x502 y435 w466 h63 |
| Home/2D | Same background; logo y160; primary x430 y535 w580 h64 |
| Variant chooser | Previews x100/770, y120/485, w570 h245; caption height55; two columns |
| Scope/play | Map1000 wide; sidebar440 wide; source map controls start x16 |
| Typing desktop | Input x220 y800 w600 h58 within the 1000px map |
| Phone source | 390×844; typing prompt top60 h90; map y150 h300; input x20 y530 w350 h44; keyboard y594 h250 |

Desktop Home and variant layouts still need adaptation to the approved Farflung-first composition; copy no placeholder X lines or explanatory annotations into the UI. User-requested 375px validation is separate from the 390px source frame.

## 7. Design tokens

Measured live tokens, grouped by role. Multiple palette paths intentionally coexist.

| Role | Values |
| --- | --- |
| Paper | Sheet/panel #f4e9cd; secondary sheet #eadcb7; raised card/key #f8f0dc |
| Ink | Main/rule #2b2118; secondary #6a583f; pencil/hairline #b9a67e; plot #5d5243; translucent inset border #2b2118d1 |
| Red | UI accent/title kick/focus/warning #b8322b; pin/filled accent #c0362d; route/map focus #d6453d; route deep #6b1c18; route light #f6ecd6 |
| Blue | Cover #24394c; cover deep #1a2b3a; wash #dbe6e3 |
| Gold/materials | Gold #f2c14e; foil #e3bd6c; kraft #cfa86f; twine #6f522e |
| Desk/cloth | Desk #573923; desk shadow #180e068c; cloth #5b3f2a; cloth deep #45301f |
| Chart | Sea #a9c3c9; land #ecdfb9; shade #e4d5a9; light #f3e8c8; coast #3a2c1d |
| Coastal details | Shallow #b7ced1; shoal #c7dad9; wave #4868746b; graticule #3a2c1d4d |
| Generic underlay palette | Sea #9ab8c2; land #e3d2a8; dim #c9b891; lit #f7e7bd; coast #4a3a26; border #8a7250; road #c9b48c; grid #7f9ea8 |
| Country colour choices | #ff5e7e, #ffb81c, #00a99d, #4f7cff, #a35cff, #ff7a2f, #7dcc3a, #ff8fd0 |
| Rarity tokens, daily game only | Tourist #c9b48c; Traveller #2c9d6c; Guidebook #9d8a6c; Farflung #ffd166; Wayfarer #ff5252; Lost #8fa4bf; Uncharted #9d7bff |
| Rarity ink, daily game only | #6b5d4a, #20684b, #736118, #7f5a00, #b62f28, #45607f, #5d43b5 respectively |
| Miscellaneous | Inactive pip #d6c599; on-accent #f4e9cd; disabled opacity .55 |

Country colours are shared between fills, plaques, list dots, and progress. Reference colour selection avoids adjacent-country collisions where possible, then balances use of the palette. Base fill opacity differs by answer classification: first .9, later .72, shown .5. The completion tint path also has play .62 and done .95; these are different stages, not conflicting replacements for one opacity.

Measured gold foil gradient: 115deg, #fbe39a 0%, #f2c14e 34%, #e8b23d 52%, #f7d683 70%, #d9a12c 100%. Glint: 90deg, transparent, #fffae6bf across 45–55%, transparent. Desk darkening: elliptical radial gradient 75%×80% at 50% 45%, transparent through 50% to #0e08036b. Recreate textures independently; do not copy the embedded reference texture images.

Hard shadows: panel 0 0 0 1px ink; bevel 0 0 0 1px ink plus 2px 2px 0 1px ink; drop 0 0 0 2px ink plus 0 3px 0 2px ink; pressed drop only 0 0 0 2px ink. Dialog rings: 2px ink, 4px sheet, 5px ink. Focus token rings: 2px sheet and 4px accent. Text chromatic shadow uses accent-fill at 82% alpha, offset 2×2 or 3×3.

Typography families: VT323 for pixel UI, Bungee for heavy section titles, Newsreader for book text/prompts, Yellowtail for script accents, Oswald for selected postcard/display text. Tracking steps .04/.08/.12/.16em; display scale 75/62.5/50px, figure25px; book17.5px, book-small15.5px, book-fine13.5px.

Measured z-order roles: streets0, chart1, marks2, entrance3, spotlight5, under-page8, page9, screen12, frame13, plate14, instruments15, over-instruments16, title20, flyer25, under-menu29, menu30, title-over-menu31, grain40, over-grain41, words42, cover45, desk46, embed-line60, carried70, dim80, toast90, tool95. These establish layering relationships; our independent code need not preserve arbitrary numeric gaps if rendering order is equivalent.

## 8. Motion and feedback

Measured named easings: out cubic-bezier(.22,1,.36,1); in/out (.65,0,.35,1); snap (.34,1.56,.64,1); land (.2,1.5,.4,1); thud (.2,.9,.3,1); press steps(2,end).

Reference spring responses are physics-derived, not a generic CSS ease. Parameters: glide nominal700ms/bounce0; pull500ms/.2; settle550ms/.25; pop450ms/.4; toss600ms/.16. Their sampled CSS durations are respectively1040/736/784/816/864ms. Sampling uses 16ms intervals and stops at positional error <.001 and velocity <.01. The underlying angular frequency is 2π/nominal-duration, damping ratio1−bounce. Fallback easing is cubic-bezier(.2,.9,.3,1.15). An independent implementation must reproduce the response, not substitute the nominal duration for the actual sampled CSS duration.

| Trigger/effect | Duration, delay, easing and shape |
| --- | --- |
| Scope page enters | 500ms out; from translateX(100%) |
| Scope page exits | 380ms in/out; toward −100%, or +100% for desktop back |
| Scope card entry | 784ms settle; delay220ms + card-index×35ms; starts y14px/scale.96/opacity0 |
| Card press | 90ms steps(2,end) for transform/shadow; active translates down3px, removes drop; active itself has no transition |
| Scope card focus | Immediate 2px accent/4px offset outline |
| Prompt replacement | 784ms settle; starts y9px/opacity0; opacity becomes1 at8% |
| Wrong feedback text | 420ms cubic-bezier(.36,.07,.19,.97); x−1 at10/90%, +3 at20/80%, −5 at30/50/70%, +5 at40/60% |
| Correct ripple | 700ms (.15,.7,.3,1); opacity.95→0; scale.3→4.2; second850ms with100ms delay |
| Correct specks | 750ms (.12,.75,.3,1); start opaque and scale1.2×base; opacity held through70%; end scale.2 with y+14 |
| Miss rings | 600ms (.15,.7,.3,1); scale.4→2.6, opacity1→0; second delay160ms |
| Plaque entry | 816ms pop; start y10px/scale.4/opacity0; opaque by60% |
| Plaque context fading | 1040ms glide, opacity |
| Progress bar fill | 816ms pop; scaleY0→1, origin bottom |
| Hint silhouette/dot | 816ms pop; scale.3/opacity0→normal |
| Direction arrow draw/tip | 420ms (.2,.8,.25,1); line starts scaleX.08; tip starts −.85×length and transparent, opaque by40% |
| Arrow idle | Default1800ms ease-in-out, delay600ms, infinite; x+4px midpoint |
| Location ring entry | 816ms pop; starts scale2.4/opacity0 |
| Location ring idle | 1100ms ease-in-out, delay500ms, infinite; midpoint scale1.14/opacity.55 |
| List row addition | 816ms pop; starts x−8px/opacity0 |
| Streak stamp | 816ms pop; starts rotate−14deg/scale2.4/opacity0; opacity1 by55%; rest rotation−3deg |
| Gold confetti | Elements fall to105vh, opaque through85%, cubic-bezier(.25,.5,.5,1); cleanup3200ms; per-particle duration pending |
| Result controls | 816ms pop; y30px/scale.86→rest; opacity1 by22%; action delays indexed80ms plus sequence start |
| Completion map | Sink starts60ms and lasts600ms; lift starts120ms; colour wave starts300ms; fold beat180ms |
| Paper folds | First fold100ms; second500ms; each400ms, impact at80%; postcard flight begins895ms relative to fold-sequence start |
| Region camera home | 700ms for new region; 400ms when returning to same region; distinct from CSS page slide |
| Keyboard pan | General map path180ms for90px; Learn Countries may intercept arrows to choose countries instead |

These are verified timing inputs, not a complete reconstruction of the postcard timeline. Exact postcard trajectory, camera interruption dynamics, confetti distribution, hover-triggered audio, and every globe transition remain pending. The old alpha's 500ms postcard entrance is not the measured full Farflung fold sequence.

Reference reduced-motion CSS disables transitions and animations broadly; backdrop still has200ms fade. JavaScript spring/camera paths also inspect reduced motion. Proposed globe must avoid forced spinning/zooming under reduced motion. Completion and progress must remain usable without decorative motion.

## 9. Sound map

Source-inspected; **not listened to through the browser tool**. The reference synthesizes oscillator/noise cues. Independent Web Audio equivalents require no purchased/sample library; exact auditory equivalence remains a listening check.

| Event | Inspected sound construction / independent equivalent target |
| --- | --- |
| New prompt | 100ms filtered noise plus1568Hz triangle beginning50ms later,160ms duration |
| Correct first-go | 60ms rising420→1400Hz accent plus two ascending notes15/85ms after input; pitch increases with run; additional sparkle from run3 |
| Correct assisted/later | Quieter accent;392Hz then523.25Hz at15/100ms |
| Distinct wrong country | Two dissonant120ms clusters at0/150ms; square146.8/155.6Hz and saw73.4Hz |
| Outside scope/repeated wrong/already found | Triangle660→620Hz over60ms |
| Silhouette hint | 160ms filtered-noise movement plus784Hz note at60ms |
| Location ring |1046.5/1318.51/1567.98Hz tones,700ms each, stagger50ms |
| Streak milestone | Four rising notes stagger70ms from160ms; sparkle from420ms; low110→55Hz accent; larger treatment at10+ |
| Completion colour wave | Short ascending note per wave step; cycle derived from the learning-note sequence |
| Map lift |523.25/659.25/783.99Hz stagger25ms, plus filtered noise and131→196Hz bass |
| Paper fold/open/slap | Layered short low pitch thud and filtered noise synchronized to fold contacts; 70ms slap and45/12ms noise layers |
| Stamp |150→58Hz160ms impact plus90/25ms noise; small trailing noise100ms later |
| Perfect result | Ascending chord/arpeggio synchronized to tally and stamp |
| Nonperfect completion |783.99Hz and1046.5Hz tones at100/200ms |
| Result button clicks | Brief triangle/noise cues; exact generic UI/hover event coverage pending |
| Mute | All game cues suppressed; persisted across reload (played) |

Proposed: unlock audio after the first user gesture, use a single mute preference across screens, cancel obsolete scheduled sounds when leaving/replaying, and avoid overlapping stale celebrations. Browser autoplay, hidden-tab suspension, and device output must be tested in implementation. Do not invent a sound on every hover merely because the brief requests selected hover sounds.

## 10. Map, responsiveness, and data architecture requirements

### Map appearance and input

Measured reference 2D projection is Web Mercator: longitude normalized linearly; latitude clamped ±85.05112878 before projection. The learning map is north-up. Geographic wrapping and country bounding boxes are handled across the antimeridian. The world initial frame and complete geometry are not identical: initial world framing uses approximately22°W–62°E/64°N–38°S, with a broader completed view reaching78°N–56°S. Regional framing uses main-land shapes and explicit display bounds for countries such as Russia, USA, Japan, Indonesia, Philippines, New Zealand, Malaysia, and Italy. Do not confuse framing with roster membership or discard remote polygons.

Measured custom-chart coast width interpolates1.2px at zoom1,1.5px at6,2.2px at12. Inland border width1.25px with dash pattern[4,1.6,1,1.6] multiplied by that width (5,2,1.25,2px). Separate coastal bands use radii10/6.5/3.5px in shallow/sea/shoal colours. Band transition zoom6.25–7; land-detail transition7–7.75. Thumbnail land/borders use .8px non-scaling strokes; small-island rings1.3px.

The MapLibre underlay has its own widths: coast .8/1.4/2.2 at zoom1/6/12; border .6/1.1/1.8 at1/6/12; opacity.9. Rivers .6px at zoom4 to2.5px at10. Major roads .6px at5 to3px at12; minor roads .5px at10 to2px at14. These are underlay inputs, not replacements for custom-chart coast styling. The atlas restyler replaces some generic palette values with chart tokens and hides terrain detail. Detail tiles are optional; local geometry must remain sufficient for answers.

Observed renderer arrangement: MapLibre canvas underlay, custom interactive chart canvas, frame canvas, DOM feedback/labels, and a separate completion-depth canvas. Underlay interaction is disabled; antialias false; fadeDuration0; pixel ratio capped at2. Implementation may choose another arrangement after stack approval if it can meet the experience without misaligned interaction geometry.

Country plaques follow the camera and avoid collisions; unplaceable labels can be hidden while the list retains their names. No unanswered country labels should spoil Find/typing tasks. Graticules and coordinate edge labels must represent geographic positions and move synchronously with the map. Sparse horizontal waves stay geographically stable across camera movement. Full wave-density/grid-spacing algorithms remain pending independent measurement/verification.

Small-place source aid radius is11px mouse/16px touch; eligibility includes a projected shape-size threshold13px. Do not reuse the alpha's18/26px hit radii as reference measurements. Exact conflict resolution among nearby aids requires test cases.

Completion depth:5px down/right below700px map width,7px at/above700px; fill accent at.82 alpha; subtract original answered-land union plus1.4px clearance. Preserve in postcard captures.

Played: left click answers; dragging pans without answering; Whole sheet refits; hint does not submit. General reference map supports pointer-anchored wheel zoom, pinch, double-click±1 zoom (Shift reverses), keyboard±.75 zoom, and keyboard90px pan. Learn Countries intercepts arrows/Enter for country selection. Drag threshold and inertial response remain to be documented precisely.

**Right-click discrepancy:** the inspected current reference rejects non-left mouse pointer-down; the attempted right click did not zoom. Right-click-to-zoom is nevertheless an explicit pinthatshi requirement, so it remains a documented extension. Proposed increment .75 around pointer, matching keyboard/control zoom; final increment needs approval. Touch equivalents: tap answer, one-finger drag pan/rotate, pinch zoom, explicit +/− and Fit area. Real touch verification is pending.

3D required extension: plain atlas globe, same fills/outlines/labels/answer state, sphere rotation instead of flat-map pan, target visibility and fit rules, seam/pole/horizon-safe picking, and unchanged round state when switching view. A country on the far side must become reachable without guessing. Initial camera, spin inertia, back-side hint behavior, and post-answer rotation are open.

### Responsive measurements

The tested dimensions include height because the reference uses aspect ratio as well as width. Wide side-panel mode requires aspect ratio ≥3:2 and height ≥600, with browser support for CSS round(); short-landscape mode uses height≤500 and width≥540. Thus a1280×720 view can differ from1280×900. Font/scope-card desktop rules also use width900.

Measured Find Countries rectangles (x,y,width,height), with the92px ad strip present:

| Viewport | HUD | Prompt | Bottom dock | Lists |
| --- | --- | --- | --- | --- |
|375×812 |12,104,351,46 |12,150,351,73 |12,662,351,138 |Hidden |
|768×1024 |12,104,744,46 |12,150,744,73 |12,874,744,138 |Hidden |
|1280×900 |12,104,1256,46 |12,150,1256,82 |12,802,1256,86 |Hidden |
|1920×1080 |1434,104,474,46 |1434,150,474,82 |1434,983,474,85 |1434,232,474,751 |

Hint boxes measured328×58 at375,721×58 at768,1233×50 at1280,96×58 at1920. Browser frame/dock rules account for the remaining border/shadow pixels. Remove advertising offsets deliberately, not by guessing a new map-to-sidebar ratio.

At375 the scope picker becomes a full-width paper list, while the desktop picker remains right-sided from900px. Keep mobile map/globe access from the wireframe requirement without pretending the reference mobile picker shows the same large left panel. At375/768 play, preserve access to hidden progress through the proposed progress sheet. At all widths test menu scrolling, long names, world197 progress, tiny islands, notches/safe areas, reduced motion, and zoomed text.

For typing, use the visual viewport/available height so input stays above the actual software keyboard. The wireframe's250px keyboard is illustrative, not a universal keyboard height. Test real iOS/Android keyboard, browser chrome, orientation, IME, and safe-area changes. Desktop resizing alone does not verify this.

### Required data contract, independent of stack

Each place needs: stable id; display/short names; ISO identifiers when available; answer aliases with ambiguity/normalization policy; country/territory/disputed classification; sovereign/source metadata kept separate from administrative parent; continent/subregion membership; geometry with islands/holes and antimeridian handling; main shape and full bounds; representative point/label anchors; data version and provenance.

Each scope needs: stable id, group, ordered card position, unique place ids per coverage, framing bounds/overrides, preview bounds, and data version. Every displayed count is derived from that pool. Borders/coastlines, graticules, and land geometry must align; raster decorative artwork never defines hit testing.

Future subjects need separate prompt content: capitals as city entities (including multiple/administrative seats and alias policies), flags as proportion-preserving assets with attribution/version, and divisions as versioned country/level packs with hierarchy. Do not encode these into the country-name field or require a renderer rewrite to add them.

Round state needs: round id; variant; scope; coverage; rules/data versions; stable shuffled order; target index; resolved classifications; distinct wrong attempts per target; hint stage; elapsed active milliseconds; current/longest run; missed/assisted place ids; completion status and timestamp. Rendering/camera state, input interpretation, scoring, and persistence must remain distinct responsibilities.

Records need separate keys for variant, scope, coverage, data/rules version and any gameplay-affecting assistance option. Keep fastest-time and first-go records distinct. Review runs identify their subset and cannot impersonate a full sheet. Persist user view/mute/reduced-motion preferences independently. Saving must tolerate unavailable storage and malformed/older saves without losing the running session.

Backend assessment is reserved for Phase2. The specified private local play, aliases, preferences, review and records do not inherently require accounts or a server; cross-device synchronization is not currently requested.

## 11. Delegated gameplay decisions

The user approved this spec and delegated remaining choices to reduce planning time. These decisions resolve the questions below:

- Accept reviewed aliases after case, whitespace, accent and punctuation normalization. Do not accept fuzzy typos. Empty/unknown input gives correction feedback without a scored mistake; a recognized wrong in-scope country does count as a mistake. Reject ambiguous aliases.
- Find retains silhouette then location hints. Highlighted/Outline naming uses first-letter then explicit answer reveal. Name All hints choose an unresolved country and mark it assisted. Keep Reveal & Skip; skipped places are missed, never Found. Hints do not submit answers.
- Outline uses a north-up Mercator silhouette with every geographic piece, fitted without distortion. No random rotation. Tiny/remote pieces remain part of the shape; no country-name labels.
- Find preserves globe orientation between prompts; location hints can rotate toward a hidden target. Highlighted naming centers the highlighted country so the naming prompt is visible. Initial scope selection and Fit area may reposition the view.
- Retain the existing 197-country/56-area roster and 22 measured sheets. No additional North America sheet now. Keep political source metadata separate from learning inclusion.
- Automatically save/resume unfinished rounds by variant/scope/coverage. Keep fastest full-round completion time independently from first-go/perfect performance; preserve old perfect-only records under their original rules key. Review never replaces a full-round record.
- Completion includes postcard, missed-place review and local image saving. Souvenir collectibles are deferred beyond this Learn Countries delivery; no account or external sharing.
- Right-click zooms by .75 around the pointer. In Find, arrows choose countries and Enter answers, matching the reference's learning controls. Drag pans/rotates; wheel, pinch and explicit controls zoom. In typing modes arrows retain text editing behavior while the input is focused.
- Keep future subject entries visible and clearly disabled. Their gameplay remains out of scope.

The original questions are retained below as a decision audit trail, not pending requests.

Already settled: Farflung layout priority, plain globe, and exact measured dimensions. Do not ask those again.

1. **Typing acceptance:** strict reviewed aliases with case/space normalization, or also accent/punctuation folding and typo tolerance? Should a recognized but incorrect country count as a mistake while unknown spelling simply asks for correction?
2. **Hint/skip behavior:** retain the reference two-stage silhouette→ring ladder only for Find, and define first-letter→name reveal for typing? In Name All, should hints choose a remaining country? Is Reveal & Skip required, and is it counted as missed rather than Found?
3. **Outline definition:** north-up or randomly rotated; all island/overseas geometry or main shape; preserve equal treatment of small countries by fitting each silhouette to the same panel? Which projection should define isolated silhouettes?
4. **3D context:** should a new prompt preserve the player's globe orientation, or rotate toward the target's region? A target-centering rotation can reveal its location and alter Find difficulty. Should only hints rotate toward a hidden target?
5. **Roster/coverage:** retain the current 197-country/56-area policy, or review the exact expanded roster before implementing? Should an all-North-America card be added beyond the 22 measured sheets?
6. **Leaving and records:** automatically save/resume one unfinished round per variant/scope/coverage, or start fresh when selecting a card? Follow current Farflung's fastest completion record for all runs, with separate perfection/first-go records, replacing the alpha's perfect-only speed policy?
7. **Completion scope:** include the six country-related souvenir rewards, or just postcard/review/local records? Keep a local image-save action in place of Share, or omit it?
8. **Controls:** confirm right-click increment .75, and whether keyboard arrows in Learn select countries as the reference does or pan as the brief's general map controls suggest. Dedicated pan controls can coexist, but their bindings must be explicit.
9. **Future subjects on Home:** show disabled labelled entries now or hide them until implemented? Their gameplay remains out of scope either way.

## 12. Remaining audit and acceptance gates

Before calling Phase0 complete: export and index durable screenshots; inspect every required state at375/768/1280/1920 with stated heights; verify actual hover/pressed/focus; measure drag threshold, wheel/inertia and camera interruption; listen to cues/verify hover triggers; examine the complete postcard sequence; exercise storage/graphics/detail-tile failure states; verify native touch and real phone keyboard; reconcile source photographs if provided.

Before approving Phase1: answer §11; fill remaining measurable specification gaps; approve extension geometry/motion for globe, chooser, typing, progress and review; explicitly accept any unavailable reference state rather than fabricate it.

Phase2 then proposes tools and their roles, evaluates the existing React/TypeScript/Vite/MapLibre project, and justifies any additions. No dependency installation or code migration is authorized by this draft.

Build milestones after approvals: (1) tokens/base components; (2) static screens; (3) map/globe; (4) complete Find Countries; (5) sound/motion/mute; (6) highlighted naming; (7) outline naming; (8) Name All. Preserve correct Find behavior while refining milestone5; do not delay functional wrong/hint/completion state handling until the sound pass.

After each milestone: reference and build at the same viewport, height, DPR, scope, camera, prompt, answer state and motion preference; compare layouts/tokens/typography and map geometry; compare timed interaction recordings and sound; list differences; fix and repeat; show remaining differences and wait for user OK. Intentional extensions and omitted advertising must be identified explicitly in the diff. “Negligible” is an observed review conclusion, not a promise based on matching a palette.


## Implementation continuation — 6 December 2026

The user subsequently requested uninterrupted implementation and delegated remaining design choices. Milestone approval pauses are superseded for this build; retain audit gaps as explicit limitations. The approved spec and stack remain the target, with source-measured values taking priority where available.

Name All automatic acceptance defers an exact name that is also a prefix of another unresolved accepted name (Niger/Nigeria, Dominica/Dominican Republic, Guinea/Guinea-Bissau). Enter can explicitly submit the shorter answer. Unknown spelling gives correction feedback without a scored mistake. Typing reviews save independently from full rounds and cannot replace their times. Local result images are independent 960×640 atlas PNGs generated from bundled geometry. Keyboard country stepping is alphabetical through unresolved places; exact reference stepping order still requires an observed comparison.


Latest review direction: finish the current interrupted milestone, then pause for the user's review before beginning the next milestone. This supersedes the earlier uninterrupted-work request. No further design decisions or implementation milestones should proceed until the user gives feedback or asks to resume.

## Map and readability review — 6 December 2026

The latest supplied references supersede earlier conflicting visual choices: map surfaces have no grain or wave pattern; selection thumbnails remain flat in both views; the globe has a stationary graduated brass meridian ring, without a pedestal. The globe surface rotates and zooms within a fixed circular viewport. This is a viewport treatment rather than a physical camera simulation of Globle. The existing 2D coordinate renderer is reused with matching brass and parchment rails.

Coverage remains separate from Easy/Hard selection difficulty. Easy supplies larger small-country click areas; Hard uses country shapes only. Space gives a hint and Enter drops a pin, as explicitly confirmed by the user. Find Countries uses the supplied native 24×24 pin PNG unchanged, with hotspot (12,19). Other variant cursors are deferred as requested.

Readability changes use 20px VT323 country plaques and answer lists, a 36px desktop prompt, and a 28px phone prompt. Globe country accents use layered palette-colored outlines and cream faces. Paper texture remains on interface panels only. Map controls occupy a bordered panel away from the compass.

Validation: 48 automated tests passed; TypeScript and production build passed. Desktop and 375px responsive layouts, globe zoom, flat thumbnails, 2D coordinates, difficulty selection, keyboard pinning, supplied cursor bytes, and browser console were checked. Native phone touch and software-keyboard behavior remain unverified. The fixed globe frame and layered edges require user visual approval; exact Globle camera physics and complete Farflung parity are not claimed. Pause here for review before further milestones.


## Corrective reference pass — 6 December 2026

This section supersedes the preceding map/readability review wherever they conflict. The user clarified that Farflung waves and map grain must be present. Restore both. Remove the invented globe meridian ring and fixed viewport crop; use the renderer's actual globe horizon. Coordinates belong inside the map pane, drawn over the chart without a separate rail. Keep view switching in its own top-right control with a pixel icon; zoom and fitting are separate.

Easy means countries only. Hard means countries and territories. Small-country hit assistance is enabled by default across variants and is independent of difficulty; no user-facing shapes-only difficulty. Thumbnails must not scatter markers on ordinary countries. Hover does not color the country: use an outline. Highlighted-name targets have a bold green outline and no red fill. Answered globe countries receive the same complete color fill as 2D, with inset border accents rather than an outside halo. Cursors apply now to all four variants: supplied pin for Find, supplied locator for Highlight, one signpost for Outline, magnifier for Name All. Supplied PNGs remain unchanged; new icons are original code-drawn pixel assets.

Revisited https://farflung.game/learn-countries and a Western Europe round at desktop width. Header measurement: Back and sound cells 45px wide, header 45px high, timer/best grouped at left and progress/scope at right. The custom map/globe switch is an extension: the observed Farflung Countries UI has no 3D-globe switch to copy verbatim. Current map and globe symbols are original pixel drawings, not claimed to be extracted reference assets.


## Hover, chart ink and cursor correction — 7 December 2026

All atlas hovers use a 3px dark ink outline without a colored fill. Green is reserved for the Name the Highlighted Country target, never ordinary hover; the shared atlas rule also applies when future subjects use it. Waves use crisp 1px stepped marks and grain uses darker isolated 1–2px ink specks. The globe's surrounding paper has restrained compass roses, rhumb lines, and a double chart border, clipped outside the actual sphere. No globe stand is restored.

The selected variant cursor follows the full journey, including Home, scope selection and menus. Variant cards preview their own cursor: supplied pin, supplied locator, single signpost, and magnifier. Text input retains its text caret cursor and dragging retains a grabbing cursor. Updated stale help/selection wording from red fill to green outline. Revisited the live reference texture and checked the globe backdrop, Home cursor and all four card cursors in the browser. Native touch remains outside this desktop visual pass.


## Centered previews and editable cursors — 7 December 2026

World previews use symmetric horizontal framing and compensate for Mercator's vertical camera clamp so the world land bounds sit in the center of the panel. Globe previews retain zero padding and a centered sphere. Regional fitting now uses symmetric margins.

Inspected main: its existing oceanWaves GPU renderer differs from the subsequently added raster tile. Reused that renderer for 2D and removed its explicit fade/cutoff at zoom 7–7.75. Detailed water layers get a matching wave overlay rather than hiding all pattern marks at higher zoom. Grain opacity increased. Verified visible waves at zoom 9.44 with no browser errors; globe water retains its projection-compatible pattern.

All four native 24×24 cursor PNGs, two editable SVG originals, a 96×24 transparent sheet, an enlarged inspection sheet and a ZIP are in docs/cursor-sprites. The supplied pin PNGs are byte-for-byte copies. Cursor enlargement is deferred until the user reviews/edits these files.


## Supplied cursor update and texture polish — 7 December 2026

Use the user's latest four PNGs, including the updated signpost and magnifier, at 32×32 using nearest-neighbor scaling. Preserve their native 24×24 files. Update hotspots proportionally and refresh the cursor export ZIP and sheets. Remove the three colored country-depth line layers entirely; full answer fills and normal ink/hover borders remain.

Map grain consists of 1 CSS pixel dots, matching each wave stroke's native CSS pixel scale. Keep its 128px tile size fixed during zoom. Wave density fades in over two zoom levels; generation uses the padded camera center and extends beyond the nominal Mercator row range, avoiding an empty strip above the world. 2D minimum zoom follows viewport height with a small margin, preventing the excessively distant overview. Browser checked minimum-zoom top coverage, 32px cursor URL/hotspot, zoom in/out and globe rendering without console errors. Native touch remains unverified.


## Cursor integer scaling — 7 December 2026

The 32px display size is superseded by 48px, exactly twice each supplied 24px source. Each source pixel is a uniform 2×2 display block; all source colors and transparency are preserved. Proportional hotspots use the original native coordinates doubled. Verified every output block and palette against the original files. The 32px comparison exports remain, but no active cursor references them.


## Coastline depth, interface cursor and saved-round flow — 7 December 2026

Updated the supplied magnifier PNG, retaining exact 2× scaling at 48px. Created a native 24px paper-airplane sprite plus a 48px display copy and editable SVG pixel grid in docs/cursor-sprites. The airplane is the Home/sidebar/interface cursor, including menus, view switch, fit and zoom controls. Game cursors apply only to the Learn Countries scope/play atlas or silhouette surface; the variant chooser and its background keep the airplane. Text fields retain a text cursor.

View controls now use colored pixel map/globe icons. Label connector lines are ink black; the country marker/dot keeps its identifying color. Globe depth uses a hard red-brown physical-coastline stroke translated 3px right and 4px down, drawn behind the land. The land masks the interior side; inland country borders do not extrude. No soft glow is added. This is an illustrated coastline relief treatment, not physical terrain elevation.

Reviewed the supplied 21.74-second recording and revisited Farflung. Started Western Europe and returned: Farflung showed an In Play preview with Start Again/Resume, and omitted that scope from the ordinary list. Implemented the same controls for country variants. The preview colors found countries; Resume preserves the current round, and Start Again removes only the chosen save/review, retaining records and other scopes. Browser verified Home → Learn → Find → Resume retained 3/9 and the next prompt; Start Again reset to 0/9 at 0:00.

Observed Farflung Three in a Row after three unassisted correct answers and verified the existing build's card after three correct keyboard answers. Raised its z-order so it remains above chart overlays. Existing 3/5/10/15… rules are unchanged. Added restrained 120ms button/hover feedback, 2px card lift and pressed feedback, with fine-pointer gating and reduced-motion support. Do not animate the map/pane data as decorative hover motion.

Validation: 50 tests pass, including typed Start Again preserving best time and other scopes; TypeScript and production build pass. Browser verified coastline depth, pixel view icons, black label connector, airplane/game cursor split, streak card and Home/resume/restart flow without console errors. Native touch and exact audio comparison remain unverified.


## Correct-answer relief, typing pace and postcard correction — 7 December 2026

This supersedes the previous default coastline-depth treatment. Coastal relief is invisible until the country has been correctly answered, in globe view only. Revealed/skipped countries do not receive it. Country-owned exterior edges exclude shared inland edges and enclave boundaries; the relief layer filters by correct-answer IDs. Neutral/unanswered countries keep ordinary ink outlines.

Variant chooser cards temporarily use their own game cursor while hovered, including their child elements. Other chooser/sidebar/interface surfaces retain the airplane. Card previews show Western Europe with a France sample, a native 24px pin/locator, and a green France outline for Highlight. The original 16px notebook displays at integer 2×/3× sizes; game cursors remain exact 2× supplied artwork.

Highlight automatically fits the target country, with a minimum two-degree context window for tiny islands and nearby neighbors visible. Correct Highlight/Outline answers remain visible in a green, read-only answer box for 700ms; map target/camera and input then advance. The timer excludes the confirmation hold, repeat submissions are locked, completed results save even during that hold, and pause/menu pauses the confirmation. Name All remains immediate. Shared answerStreak and TYPED_CONFIRMATION_MS are reusable for later typing subjects. Capitals, Flags and Regions are not implemented screens yet; their streak integration cannot be claimed complete until built.

The browser reports prefers-reduced-motion: reduce. Full hover transforms remain gated for normal motion; reduced mode keeps an instant 2px card lift rather than hiding the affordance. Normal mode lifts the card 3px and its sample 2px, with 120–150ms transitions. The hover state is an ink-bordered movement, not a colored glow.

Postcards now render a standalone 800×1000 flat Mercator map from bundled geography, independently of the live globe camera and antique backdrop, with found-country colors and labels. Review uses an explicit red background and cream text; the generic button background previously made its text nearly invisible. Browser verified a globe Southern Africa round with one mistake produced a flat postcard; Review opened exactly Eswatini (1 of 1). Verified Monaco confirmation retained the correct answer read-only, then advanced to a zoomed Switzerland with neighbors visible. Name All accepted France immediately and showed Three in a Row after France/Germany/Belgium.

Validation: 53 tests and the production build pass. Added coastal shared-edge/enclave ownership and typing streak-break checks. Browser console had no errors in the tested flows. Native touch/phone keyboard and complete Farflung visual/audio parity remain unverified. Pause for user review.

## Mode polish milestone — 7 December 2026

Typed results now have mode-specific artifacts: Highlight field observations, Outline silhouette collection, and Name All memory notebook. The target highlight has layered, clipped inner green strokes without blur or outer glow. Wave marks use a much larger deterministic scattered field with position/width/opacity variation; postcard rendering uses the same tile dimensions. The wave field still tiles at a larger scale.

Outline silhouettes are centered and fitted with proportional padding, including tiny countries. Name All frames each accepted country's surrounding region (550ms normally, immediate under reduced motion), retaining immediate answer acceptance. Redundant sidebar view buttons are removed; the map-panel toggle remains. Mode selection uses a blue/cream atlas-paper background with existing four cards.

Globe coordinates remain unchanged: faint graticule. Recommendation offered: optional small pointer latitude/longitude readout rather than crowded rim labels; awaiting user preference.

Browser checked selector, centered Monaco silhouette, Switzerland inner highlight, Austria regional focus, and the Name All completion/review card. No browser console errors. 53 tests passed; production build passed before the final silhouette padding correction, then rechecked below. Pause for milestone review.

## Country naming, celebration and map workload — 7 December 2026

Common English display names are normalized once at geography loading, retaining stable country IDs and saved progress. China, Taiwan, Czechia, Micronesia and DR Congo replace long formal labels. Articles are shown for the Philippines, Netherlands, Bahamas, Gambia, United States, United Kingdom, United Arab Emirates, Maldives, Marshall Islands and Solomon Islands. Dominican Republic, Central African Republic and Republic of the Congo retain their distinguishing names. Typed answers accept optional leading “the” and historical/formal aliases.

New correct answers show a native pixel pin with a 280ms drop/settle, removed after 650ms. Streak milestones keep their card and add 48 pointer-transparent pixel confetti pieces across the viewport, lasting up to 2.6s. Reduced-motion hides falling confetti and keeps the pin still. Timers and markers clean up on state changes/unmount.

Map performance: cache country-owned coastal edge derivation across map mounts (local measurement 351.30ms first call, 0.027ms cached); skip canvas overlay redraws when camera and feedback state are unchanged; cache hover scope membership; cap hover picking to about 31Hz and skip picking while the camera moves. Disable preserved WebGL buffers when capture is disabled (current gameplay uses standalone postcard rendering). Geometry/detail resolution is unchanged. These are workload reductions, not a measured end-to-end FPS guarantee. Browser verified optional-article acceptance, updated Philippines label, three-answer streak/48 confetti nodes, ready map, and no console errors. 54 tests pass; production build passes. Pause for review.

## Shared postcard, compact play and pointer feedback — 8 December 2026

Reviewed all three supplied recordings with contact sheets (6s/4s/3s intervals) and the first recording's final sequence at 250ms intervals. Reference observations: a back-to-front paper turn before the completed front; delayed Complete/Perfect stamp; full print-proof backdrop with grid, registration crosses, crop marks and printer ink strip; compact play places the time/prompt above the map and Hint beneath it. These samples establish the sequence, not exact frame-accurate timing or audio matching.

All four country modes now use ResultPostcard: full-page backdrop, double inset ink border, red offset edge, map-filled heading, large flat map, score/time/best, review/replay/next/save/view actions and dated caption. Typed mode-specific result cards are superseded. The image is generated before the entry ceremony begins; image failure leaves usable result controls and a clear fallback. The background game is inert while the postcard dialog is open; focus moves to its heading. Entry uses a 550ms paper turn and 600ms-delayed 180ms stamp, with local synthesized paper swoosh/thud cues. Reduced motion removes the turn/impact. Export now uses the same print-proof design vocabulary and flat map at 1200×900; it omits interactive controls.

At widths up to 1100px play uses time/prompt, map, feedback, then controls without the found-list sidebar. Typing uses visual viewport height for keyboard space. At up to 899px the mode chooser omits the large decorative atlas and uses the full paper selector. The blue/cream selector background stretches through its full content rather than ending early. Native phone keyboard testing remains outstanding; 375×812 and 768×900 browser layouts were checked, alongside desktop 1280 and 1920 widths.

Buttons use dark ink/cream inversion for pressed/selected states and stronger hover contrast, retaining red only as the keyboard focus treatment. Sound icon strokes follow currentColor. Previews are simple country silhouettes with a native 24px pin, an inset green target, a plain outline, or a crisp passport. The passport, dated postmark and print-proof marks add geography/travel context without new gameplay rules.

Pin impact rings now start synchronously at the mouse click position, without a delayed country-center pin or connecting line. A short dashed trail follows the native airplane cursor on interface surfaces; no extra moving cursor replaces the pixel sprite. Trail stops/fades after 180ms and is disabled on touch/reduced motion. Native cursor rotation was deliberately omitted to preserve its pixel sharpness and platform behavior.

Validation: 54 tests, TypeScript and production build pass. Browser verified optional article labels, Find completion/Perfect card, typed Complete card and Review flow, compact layouts, image export download and decoded PNG, with no console errors. Export inspected at Downloads/pinthatshi-southern-africa (1).png. Remaining differences: timing is reconstructed from sampled footage, synthesized sounds are equivalents rather than the original recordings, and texture/font/geography details are not certified as an exact pixel match. Pause for user review.

## Individual control states and shared footer correction — 8 December 2026

Removed the blanket black/cream active and aria-pressed rules and the generic cream hover fill. Sound and header remain paper at rest, including when sound is enabled. Paper controls depress 3px; cards lift on hover and depress on press, with no hover fill change. Region cards invert only their caption strip on press. Difficulty retains its own selected navy state; red/navy actions retain their respective colors. Revisited Farflung Learn Countries in the browser: the region-card baseline measured rgb(248,240,220), an ink 2px ring plus 3px offset drop, and 90ms steps(2) transform/shadow transitions. Its observed CSS uses a 3px zoom-key depression and caption-only inversion for region-card presses; these distinctions replace the previous blanket treatment.

Added small offset/inset shadows to record badges and postcard stamps. Selector samples are Italy (Find), Australia (Highlight), Brazil (Outline), with centered pin artwork; Name All uses the user's supplied red/gold passport PNG unchanged. The selector SVG now stretches across the pane (preserveAspectRatio=none), clips inside its border, and has only a lower shoreline. The previous preserved aspect ratio caused uncovered side strips. The globe's exterior chart changes to deep desaturated teal #344f55 with muted gold navigation lines to contrast its cream land and blue ocean.

The active Highlight target has a pale green interior #dfe7ba and layered green inset strokes, with neighboring unguessed land muted #c4cbbd; no glow. Default hover remains thick ink. RoundControls is shared by all four current country modes and reusable by future subjects: left-mouse pin and right-mouse 1× zoom guides, Round Options above, full-width Hint below. Duplicate Space/Enter guide labels and Hint's Space subtitle are removed; keyboard bindings remain unchanged. Pause/restart/reveal/timer/finish controls are preserved inside the relevant Round Options menu. Popups anchor inward and remain within desktop/phone viewport bounds.

Browser verified the neutral mute background despite aria-pressed=true, green target/gray neighbors, corrected full-pane background, contrasting globe, full-width footer, and Name All options at desktop and 375×812. No console errors. All 54 tests and production build pass. Full native-device interaction and exhaustive reference hover parity remain unverified. Pause for user review.

## Applicable guides, editable sprites and starfield — 8 December 2026

RoundControls now receives the variant. Find displays pin/zoom; Highlight and Name All display type/zoom; Outline displays only typing, with no pin or map-zoom instruction. Touch copy follows the same distinction. [SPACE] is restored beneath the full-width Hint label; shortcut behavior is unchanged.

Preview pins render in the silhouette SVG at shapeMetrics' interior anchor, using the same Mercator transform as the country path. The visible pin head is aligned to that geographic point rather than the preview panel's center. Italy and Australia samples retain their distinct geometry; Brazil remains the outline sample.

Completely replaced the globe exterior's chart: no compass roses, rhumb lines or nested chart borders. Dark ink-blue #172b38 and fixed deterministic 1–2px stars are clipped outside the actual horizon. Stars do not regenerate randomly during rotation, avoiding shimmer.

Desktop postcards now render inside the map pane, preserving the visible summary/sidebar instead of covering the full page. Compact layouts retain their full-screen postcard. The desktop postcard is a nonmodal region and does not make the sidebar inert. Horizontal print overflow is clipped; margins keep the registration marks inside the pane.

Added docs/pixel-sprites.zip and its editable folder: all 12 native PNG sources verified as 24×24, matching per-pixel SVG exports and exact 4× previews. Supplied cursor pixels are untouched. Passport-native is a new crisp 24×24 red/gold interpretation of the supplied passport; the original reference remains available. The live preview displays it at exact 2×. scripts/export-editable-sprites.ps1 documents generation/export and the README explains how user edits go back into src/assets/controls. No Aseprite connector was available, so code-native aligned pixel primitives and exact file exports were used.

Browser verified Outline typing-only guide, Name All typing/zoom, Hint SPACE badge, desktop completion with sidebar, anchored previews and starfield. No console errors. 54 tests and production build pass; all 12 native sprite dimensions verified. Native phone keyboard and exact reference parity remain outside this check. Pause for user review.

## Final country UI details — 8 December 2026

Highlight chooser artwork is a solid atlas green #8cbe3b with dark green ink border. Find's sample is now India: the wider filled interior accommodates the native pin head. Preview pins remain projected onto the geometry's interior anchor, at a smaller 28% of its maximum geographic span, rather than positioned at the panel center. The redundant Home HUD view switch is removed; the map-panel switch and menu preference remain.

Back/Home header buttons, Mute, and Menu alone invert from paper/ink to ink/paper while actively pressed. Other buttons retain their distinct depression, lift or selected treatments. This does not use aria-pressed to darken the mute button at rest.

Hard-mode territory names now append source-owner abbreviations of at most three letters, in the existing Yellowtail cursive face. Shared territoryOwner/PlaceName handle prompts and found/remaining lists; interactive plaques, resolved labels and postcard exports include the same suffix. Names/aliases and saved IDs are unchanged. The mapping covers the eleven parent names present in the bundled data; unassigned/disputed source entries with no parent remain unsuffixed. Canvas labels measure cursive suffixes separately to reserve sufficient width. Browser checked Aruba NLD on the map and in the sidebar.

The postcard's opening cue is now a softly enveloped 220ms band-pass paper swish with a downward filter sweep. The previous 500ms hiss and pitched 220Hz note are removed; the delayed stamp thud is unchanged. Browser sound playback was triggered through normal interactions, but subjective listening remains for user review.

Validation: TypeScript, 55 tests (including territory-owner mapping boundaries), and production build pass. Browser verified no header view-control, filled previews, Hard-mode owner tags and no console errors. Pause for UI milestone review before starting Capitals.

## Exact supplied map-view icon — 8 December 2026

Replaced the 2D-view icon with the user's second attached PNG, byte-for-byte (SHA-256 verified identical). Display is its native 61×42 pixels with pixelated rendering; no tracing, redrawing or fractional resampling. The previous map-icon.png remains as an archived editable source but is no longer imported by ViewButton. Added the exact reference to the editable sprite bundle and documented its native-size exception. Production build passes; no broader gameplay changes.

## Control details and QA pass — 8 December 2026

Map reference displays at 40×28; matching globe source is native 16×16 displayed at 32×32. Back/Home/Mute press colors remain, with no positional movement. Difficulty buttons use explicit non-native borders, no exterior shadow, and 12px separation. Editable sprite bundle updated.

Ran the QA matrix in docs/QA-2026-12-08.md. Completed all four modes, tested review/resume, aliases/invalid answers, pause, persistence, owner labels, streak/confetti, export and responsive layouts. Fixed the short-phone typing overlap/overflow found at 375×460. One confirmed remaining issue: Find's hint statistic counts assisted countries while typing counts requests. This is recorded for review, without changing saved-stat meaning. Native touch/keyboard, injected network failure and quantitative FPS/cold-load checks remain unverified. 55 tests and production build pass. Pause for review.

## Edited sprite masters and documentation follow-up — 8 December 2026

Applied the user's edited pinthatshi-pin-preview-4x.png (96×96) and globe-map-style.png (16×16). The pin has two nonuniform 4×4 blocks, so the full source is retained as a master and used by preview artwork. Runtime 48px cursor/24px compatibility assets are generated with nearest-neighbor sampling, with no smoothing. The globe runtime PNG is a byte-for-byte copy of the edited source. Matching SVGs, previews and the ZIP were refreshed; scripts/import-user-sprite-edits.ps1 applies future edits without redrawing the masters.

Documentation release requirement recorded: before the next GitHub/release documentation pass, update README, setup/run/build instructions, how-to-play and in-app help, keyboard/mouse/touch controls, all implemented mode rules, Easy/Hard and territory tags, saving/review/best-time behavior, audio/motion preferences, sprite-editing workflow and current QA limits together. Keep Capitals/Flags/Administrative Divisions described as future until implemented. Documentation should reflect the final shipped behavior, not stale milestone descriptions. This is a follow-up requirement; no publishing/push or README rewrite was requested in this turn.


### Approved round controls — 8 December 2026

These rules supersede earlier reveal/skip, replay and fastest-time descriptions above. Apply shared controls at every resolution, including PC. Hint + Skip for now for Find/Highlight/Outline; Hint + Finish round for Name All. Skip reveals nothing, requeues the target, resets the streak and permanently flags it for round review; disable it for the final unresolved target. Round options retain Pause/Resume, Finish round and Restart. Back saves for Resume. Finish produces a partial postcard and review of unfinished/flagged countries, without Perfect or Best.

Explicit Start again / Restart / Play again confirms and clears Learned for the entire atlas, retaining records and other saves. Review never triggers that reset. One clean Best requires a complete normal full-scope round with no hints, mistakes, skips or reveals. Keep unverifiable historical records stored without labeling them clean. Invalid, duplicate and out-of-scope typing stays forgiving. Current country modes share these controls; future subjects must reuse the contract without building those subjects in this change.

Production cursor-trail detection compares the imported airplane asset URL, including Vite-inlined data URLs. Mouse/fine-pointer and reduced-motion restrictions remain. User-edited sprites are unchanged.


### Mobile typing correction — 9 December 2026

Remove restart confirmation per owner instruction; reset Learned immediately and retain records. Short labels use Skip and Finish. Mobile typing focus hides header/prompt, retains map/silhouette and a compact input/action dock fitted to visualViewport height and offset. Do not auto-focus mobile inputs on entering a round or changing targets. Footer actions preserve input focus while typing. Remove the red input focus ring across screen sizes; retain field border and caret.


### Hover, camera and print polish — 9 December 2026

The shared country renderer adds a pale hover wash while retaining the thick ink boundary. Keyboard/map resizing stops the current highlighted-country camera transition, then fits that same country without animation instead of resetting globe min zoom and fitting the region. Phone framing uses symmetric padding since the answer dock is outside the map. User pin master remains byte-identical and is used directly for the Find cursor, preserving fine pixels.

Mobile picker cards and coverage fieldset have safe inset/width constraints. Difficulty uses paper/ink ticket states. Mobile typing submit says Lock in (automatic correct-name acceptance remains). Postcard first-try score counts up, time/review/actions enter in sequence; Complete/Perfect stamps retain ink/gold identity with heavier print framing, all respecting reduced motion. Home has smoother timber, a Farflung inspiration link, a decorated Learn ticket, Country Atlas shortcut to scope selection, and Field Guide to instructions. Future Capitals/Flags/Regions are planned for the game picker; they are not implemented here.


### Flat phone atlas and cursor correction — 9 December 2026

Below 900 CSS pixels, the shared atlas view is always flat Mercator and view buttons are absent. Desktop globe/map preference stays stored and available above that breakpoint. Initialize the phone renderer in Mercator and cap its rendering pixel ratio at 2. This reduces rendering work; no measured FPS guarantee is claimed. Name All camera padding scales with actual map dimensions, including keyboard-reduced heights, and resize reframes the last named country. Home shortcut labels no longer have nested paper plates; phone shortcuts stack to remain readable. Find uses a 64px nearest-neighbor derivative of the user's unchanged master, airplane 40px from its existing 48px asset. No master artwork is edited.
