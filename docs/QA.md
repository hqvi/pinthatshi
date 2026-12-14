# Release QA — 9 December 2026



Release: `0.6.0-alpha.4`, Learn Countries only.



## Checks



Automated tests cover country/territory coverage, aliases, detailed outlines, scoring, skip/review, saves and clean Best records. Rendering regression checks cover unchanged GPU state updates and thumbnail culling at edges/world wrap. TypeScript and the Vite production build are required before release.



76 automated tests pass; TypeScript and production build pass. Current documentation links were checked for missing local targets.



| Browser check | Result |

| --- | --- |

| Phone pickers: Highlight / Outline / Name All | Caribbean image top gap = 0px in all three; no horizontal overflow |

| Hard selected state | Red background (`#b8322b`) with light text |

| Short-phone typing, 375×380 | Map and input/actions remain visible; invalid submission and Skip work |

| Highlight | Both hint stages and accepted typed answer work; phone remains 2D |

| Name All | Full 5-country round, Perfect postcard and immediate Play again work |

| Desktop Find | Full 5-country keyboard round produces Perfect and correct 5/5 score; globe retained |

| Home Field Guide | CSS transform is none; slanted frame is vector-rendered |

| Console | No application errors observed in the tested rounds |



The picker now contains 2,906 thumbnail country paths instead of roughly 11,000 from the former all-geography-per-card renderer. Country-state tests confirm unchanged values do not invalidate either GPU source. Optional detail tests confirm no detail source is initialized before zoom 5. Find’s display/save tick is once per second; answer/pause/leave handlers retain elapsed-time flushing.



Removed three unimported prototype components, byte-identical runtime sprite duplicates and stale ZIP exports. Historical documents and alternate edited pins were archived, not discarded. Local review inputs were kept under ignored `.preview/user-references/`. The owner-edited 48px pin is used directly and the importer cannot overwrite it.



Production deployment is triggered by the authorized main push and checked separately after this commit.



## Known limits



- Native phone keyboard behavior and hardware FPS need real-device feedback; a resized browser is not an actual handset.

- Find counts hinted countries; typing modes count hint requests. This statistics difference remains compatible with earlier saves.

- The map renderer has a large build chunk. It loads separately from the initial UI; this release reduces rendering work without claiming a measured FPS guarantee.

- Progress is per browser/origin; previews and production do not share saves. No cloud sync exists.

- Optional network detail tiles may be unavailable; local quiz geography remains usable.



## Labels and motion follow-up



- Easy selection is blue; Hard stays red. Rejected explicit answers show red input feedback with a short shake. Recognized wrong countries also show feedback after a 600ms pause; this preview adds no scoring penalty. Partial unknown text does not shake on every keystroke.

- Labels retain valid anchor-relative positions, use 30-degree candidate directions, avoid unresolved anchors and land, and use black leader dots. The existing crowded/zoomed-out label omission remains.

- Postcards reveal the paper reverse, front, image, score, stamp, time, statistics and actions in sequence. Perfect adds a finite confetti burst. Reference audio follows mute/visibility; reduced motion skips positional effects and count-up.

- Browser checks: desktop Perfect completion and replay; phone postcard at 390×844; focused typing at 390×430; Caribbean 12/13 with Barbados unobstructed in the globe view; 2D rendering; no application console errors. Sampled overlay: last 2.0ms, p95 5.6ms in that desktop session, not a device-wide performance guarantee.

- New regression checks cover stable label offsets, protected unresolved anchors/land, enclosing polygons and diagonal gaps. Owner-edited 48px pin SHA256 unchanged.



The animation is a recreation from the supplied recordings, not a claim of frame-identical timing on every device. Native keyboard/audio listening and physical handset performance still need real-device confirmation.



## 10 December: viewport and record follow-up



- Resume cards show an existing clean Best in all four modes, including Everything / The World. Typing reads the Best independently of missing/corrupt round data and accepts valid sub-second records consistently with Find. Records remain separate by mode, scope and difficulty.

- Elapsed and Best share tabular numbers and a baseline. Regression checks exercise every typing mode with world, Caribbean and Europe scopes in both difficulties; existing Find record tests still pass.

- Name All centers the country's interior anchor, reserves the actual desktop typing panel, and recenters after viewport resizing. Browser checks: Bhutan on desktop and Brazil in a 390×380 focused-typing viewport; both remained clear of the input dock. The dock ended 10px above the viewport edge, with 6px below its buttons.

- Desktop postcard sizing is height-limited, its mode label no longer steals title width, and short-screen typography/actions are compact. A 1180×590 CSS viewport (equivalent available size to the supplied 150% screenshot) displayed the postcard and actions without clipping.

- Android uses `interactive-widget=resizes-content`; the VisualViewport fallback remains for other browsers. The keyboard-only safe-area padding was removed. Browser viewport checks cannot reproduce a physical phone keyboard's accessory bar; native-device confirmation remains necessary.

- General pixel-sprite credit for hqvi appears in README, Credits and runtime attribution, without listing particular sprites.



## Postcard image saving



The PNG is 1000×670 and contains only the postcard border, artwork and results, without the surrounding print-proof grid, sidebar or controls. The image is prepared before enabling Save. File-capable browsers can open native sharing directly from the tap; unsupported/blocked sharing falls back to a PNG download, and cancelling sharing does not trigger a download. Unit checks cover immediate share invocation, cancellation and fallback. The downloaded PNG was opened and visually checked: postcard-only, complete border, 1000×670. Native phone share sheets still require real-device confirmation.



## Philippines preview — 12 December 2026



- 81 automated tests pass (76 existing + 5 Philippines data/loader checks); TypeScript and production build pass.

- Browser: 390x844 and 320x568 phone viewports, 844x390 landscape and 1180x590 short desktop. After fixes, no page overflow at 320x568, 844x390 or 1180x590; map remains visible. Compact detail panes scroll internally when needed.

- Regions/Provinces switching, Visayas filtering (16 provinces), full-country fit, Batanes/Siquijor/Guimaras lookup, NCR/NIR selection, hover, actual map click and menu/Home return checked. Promoted IDs keep leading-zero PSGC features selectable and highlighted.

- Console: no preview application errors or warnings observed after interaction. Owner pin SHA256 unchanged. Country routing and menu entry were smoke-checked; all existing automated Countries tests pass. A full manual replay of every Countries mode was not repeated.

- Data payloads load only on the preview: approximately 600 kB regions, 605 kB provinces and 12 kB context before HTTP compression. No new dependency or upstream runtime requests. Existing large MapLibre chunk warning remains; no hardware FPS claim.

- Native phone touch gestures, physical-device performance and exhaustive visual inspection of every boundary remain unverified. Community-derived geometry is for learning; limitations and city-envelope distinctions are documented in the preview and provenance guide.



### Philippines appearance alignment



Replaced the preview photo texture and separate cartography with the existing Learn Countries styles. Shared layer definitions retain Countries paint values; shared geometry helpers only broaden their TypeScript input type. 81 tests and production build passed after extraction. Browser checks: both Countries globe/setup and Philippines map render without console errors; 390x844 and 320x568 preview fits, and computed styles confirm chart-grain panels, the edited 48px pin on the map and 40px airplane on controls. No sprite files changed. Native device checks remain outstanding.



## Philippines four-mode release — 12 December 2026



- 87 automated tests passed, including 18/82 roster/scopes, aliases, independent-city masks, detailed framing, subject storage isolation, clean Best and mode/level/scope resume slots. TypeScript and production build passed. Existing large MapLibre chunk warning remains.

- Local browser: Regions → Find → Visayas accepts a map pin; zoom button changes zoom without the preview’s repeated camera reset. Region Highlight accepts Eastern Visayas with the existing confirmation delay; region Outline accepts Central Visayas.

- Phone viewports: 390×844 province Name All accepts Cebu/Bohol and frames the named area, then Finish opens the shared mode-labelled postcard with review and prepared image-save link. 320×568 province scope picker and outline round remain usable. At 390×420, hint, rejected typing, Lock in and Skip remain reachable with visible silhouette. Back preserves the round and exposes Resume.

- Province geometry excludes 22 independent cities, with 28 unscored context shapes in total. Optional close-up tiles use a smaller country-only clip; local medium geometry is sufficient offline. Foreign countries are absent.

- No physical-device keyboard, pinch latency, audio or native share-sheet claim is made. Production smoke/CI status is reported separately at release. The original Countries save namespace and owner-edited pin asset are unchanged.



## Philippines scope spacing correction — 12 December 2026



The shared mode-selector shell removes scroll-content padding, so the subdivision scope heading/cards previously touched the panel edges. Restored Countries-sized 24px desktop / 16px phone gutters, kept card wrappers flexible for aligned rows, and inset the footer note. The Regions footer now describes region practice instead of province context. All 87 tests and the production build passed. This follow-up was inspected against the owner’s screenshot and CSS; fresh browser visual verification was unavailable in this tool session.



## Flags branch — 12 December 2026



96 tests and TypeScript/production build passed locally. New checks cover all 197 Countries plus 251 supported expanded places, 233 checked SVG assets, explicit unavailable associations, equivalent unfinished answers, one correct design among four stable Match options, repeated/completed answer protection, deferred Skip/hint penalties, wrong out-of-scope Match choices, isolated progress/Best keys, retained Countries/Philippines data, merged Easy Somalia and focal-point placement without flag distortion. Existing owner pin SHA256 is unchanged.



Browser tools were unavailable during this milestone. No new interactive desktop, phone keyboard, globe texture, native image share, sound or animation validation is claimed. Test the branch preview before approving main. Full-world resolved texture memory/performance on real phones remains unmeasured. The existing large MapLibre chunk warning remains.



## Flags visual review corrections — 12 December 2026



98 tests and the production build passed. Added real-source USA date-line regression checks (canonical contiguous source bounds), main-body checks for USA/Canada (remote land cannot enlarge the emblem), and bounded aspect-preserving flag placement. Flag fill margins continue edge colours rather than stretching central details. Postcards now render the existing red coastal depth for resolved places in every subject.



Removed duplicate per-card Resume/Start again controls and their stretching wrappers, restored grain-only scope backgrounds, removed flag preview letterboxing, aligned completed-round actions and replaced only the newly created Flags cursor with a rectangular version. Existing owner-edited Countries assets were not changed. Verification is automated/source-based plus the owner's screenshots; browser/device tools remain unavailable, so no fresh interactive visual verification is claimed.



## Flags original-art correction — 12 December 2026



99 tests and the production build passed. The rejected nine-slice/focal-point fit is removed. Tests verify 175 extracted map artworks against hashes and approved quiz associations, source-coordinate registration, exceptions and date-line behavior. Reimporting the pinned owner reference produces identical manifest/assets. All extracted SVGs were rasterized in a file-based contact sheet; country assignments and historical design differences were reviewed. Older Syria, Kyrgyzstan and Mauritania fills retain the approved quiz assets. Larger atlas-mask samples checked USA, Canada, Australia, Brazil, China and Japan; the Japan mainland registration was corrected after that render exposed its misplaced red disc.



The Match-choice fix gives the flex child explicit full width and images explicit desktop/phone dimensions. This is a source/CSS fix, not fresh browser interaction evidence. Browser control is unavailable; native phone keyboard, Match tapping, globe interaction, audio and image sharing remain unverified on this revision. Existing cursors are untouched. Source-map attribution/license provenance needs review before production promotion; changes remain on the Flags review branch.



## Alaska and Flags cursor correction — 12 December 2026



100 tests and the production build passed. Alaska now registers the original SVG artwork against its own mainland bounds, including a wrapped source copy for Aleutian islands across the date line. Both map textures and postcards use this correction. A geometry regression verifies that this registration includes Alaska and excludes the contiguous US/Hawaii. A file-rendered Alaska sample confirmed full coverage; interactive browser/device verification remains unavailable.



The Flags cursor now follows the owner's second reference: pole leaning from upper left to lower right, wavy parchment cloth and a low-resolution round-pin emblem. The editable 16×16 grid renders to 48×48 with hard pixel edges; hotspot 22,43 follows the pole tip. Existing Countries sprites are unchanged.



## Cursor pole and sidebar flag icons — 12 December 2026



100 tests and production build passed. Cursor pole now stays visible in front of the cloth and slopes from upper left to lower right, following the owner's second reference; 16×16 logical grid, 48×48 PNG, hotspot 25,44. Flags Found/Revealed rows use 18×12 flag images instead of color dots; Name the Flag Found rows use the same icons. Countries/Philippines row markers are unchanged. Sprite was inspected enlarged with hard pixel edges. Browser/device layout testing remains unperformed.



## Flags QA pass — 13 December 2026



100 automated tests and the production build passed. Coverage includes the three mode rules, distinct Match options, shared flags, progress/Best separation, source asset hashes, unsupported associations and Alaska/date-line geometry. This does not establish every interactive viewport path.



Actual desktop browser evidence: Opera at 1920×1080, Match the Flag in Caribbean Easy; all four choices loaded at normal size, answering Haiti correctly advanced the prompt, its 18×12 sidebar flag appeared and its map fill loaded. First observation showed the ordinary resolution color before the SVG texture completed; a later observation confirmed the flag fill. Earlier Map-screen inspection confirmed prompt, Hint/Skip and map display, but was an older deployment and is not a full current-mode test.



Browser automation then lost its target window. Fresh-window recovery failed twice with `could not capture accessibility state for browser window`; further UI automation stopped. Local localhost navigation also timed out. Full Name/Map interactions, desktop zoom, phone emulation, native keyboard/share-sheet/audio and all-scope visual fills remain pending. Do not report those as passed.



Fixed source findings: Match map accessibility instructions now describe flag choices rather than typing; Flags attribution correctly names Natural Earth rather than the Philippines provider. Latest cursor follows the owner's upright plain white-flag reference: 48×48 canvas, 24×24 logical grid (2×2 runtime pixels), brown pole, no emblem, hotspot 11,43. Enlarged sprite inspected. Scope is the Flags review branch; no main/production promotion authorized.



## Capitals preview — 13 December 2026



108 tests and production build passed before branch review. Added geodesic 50 km boundary/date-line/polar/antipodal checks; invalid coordinate rejection; aliases that accept capitals and reject country aliases; reviewed roster coordinates or explicit unavailable notes; pin misses/retries/clean eligibility; separate Capitals storage; distinct four-mode and 50 km record identities; and city-point disclosure only for resolved/explicitly hinted places.



All four modes reuse the current setup, Find/typing engines, controls and results. Pin uses real tap coordinates, including near-coastal water; no country centroid substitution. Name All matches one unfinished identity at a time, and country context remains visible in the keyboard-open Name input label. Shared phone CSS and flat-map policy are retained. Browser/physical-device gameplay, 150% zoom, audio and native export were not freshly verified because browser automation recovery previously failed. The large MapLibre bundle warning persists. These are branch-preview limits, not production approval.



## Scope completion with skips — 13 December 2026



111 tests and build passed. Added shared coverage-progress tests (deduplication, out-of-scope IDs, empty scopes), completion/review checks for skipped typing and Find/pin passes, and clean-Best rejection for unfinished/skipped rounds. Shared components automatically finish a pass once all identities are answered or skipped, including restored rounds that previously became stuck. The last unresolved item can be skipped. Skipped places stay in Review; progress counts do not convert them into correct answers.



Every shared gameplay mode has a live top-bar covered/total line and found/skipped breakdown. Finish and Skip remain available when a flag fails; Retry flag reloads its asset. Find postcards open immediately on completion while their map image prepares. Native phone/browser visual testing is still pending; no fresh device verification is claimed.



## Shared answer-row layout — 13 December 2026



Shared AnswerEntry now lays out markers, a name block and a compact status independently. Capital is a separate Yellowtail line; rows wrap at word boundaries with no stretched gaps or letter splitting. Adaptive columns reserve at least 190px per entry, collapsing to one column in narrow sidebars. Retry is an accessible looping-arrow icon. Centre reticle markup/CSS and all crosshair cursor fallbacks were removed; a source search found none remaining. Shared Find/typing usage covers all four subjects. Existing gameplay tests pass; browser/native-device layout checks remain unverified.



## Capital pin feedback and cursor routing — 13 December 2026



Successful city pins hold their tap/city markers and dashed connector for 1400 ms. The clock stops during this forced reading delay, and the final postcard waits for it. The line uses the shortest wrapped longitude path. It reveals the actual city only after a successful answer, preserving the rule against leaking unresolved targets. Restart/Finish clear the transient line. No centre crosshair is restored.



Shared Find/typing roots now set their own cursor variant rather than inheriting the outer route default. Capitals country/city finder modes and their selector cards use the Farflung highlight cursor. Countries/Philippines Find retain the owner's round pin; Highlighted/Outline/All use their corresponding cursors; Flags retain the custom flag cursor. Tests cover this mapping and wrapped trace geometry. Automated checks passed; browser/phone visual verification remains pending.



## Capitals and Home review — 13 December 2026



Checked shared round code for all four Capitals modes: country Find, city Pin, sequential capital typing and Name All. Added persistence regression for three failed city pins: completion, Review membership, no Learned/clean Best, review record isolation and subsequent clean success. Existing automated suites cover postponed/resumed attempts, scope completion with skips, aliases, typed round restart/resume, subject histories and feedback traces. Cursor regression distinguishes Country Find (round pin) from City Pin (Farflung); typing retains its mode cursor.



Home now links directly to Countries, Capitals, Flags and Philippines using the existing tickets. Country Atlas was removed from Home; Field Guide remains in the menu. Short-height Home can scroll rather than clipping tickets. Capitals document title is plain text again.



116 tests and the production build pass. Visual QA is blocked: Windows browser capture failed with `could not capture accessibility state for browser window 132318`, including fresh window selection and screenshot-only recovery. No desktop screenshot, mobile emulation, native keyboard, postcard screenshot or cursor appearance sign-off is claimed for this change. Shared stamp sizing was inspected in code, not visually verified. Continue visual checks on the preview before main promotion.


## Production promotion and optimization — 13 December 2026

Owner authorized main promotion of the Capitals branch, including Flags, Philippines and direct Home entry. Added cached-alias invalidation/subject separation regression. Shared answer lists and typing lookup no longer rebuild on every timer/input render; normalized aliases are reused. Local alias benchmark: 253,000 comparisons, identical 750 matches, 490 ms before and 36 ms after. This is a CPU microbenchmark, not a measured map FPS improvement.

117 tests and the 0.7.0-alpha.1 production build pass. Verify GitHub CI and Vercel after main push. Browser automation remains blocked by capture failures. Final desktop/phone visuals, keyboard, sharing and audio are not newly verified. Preserve source notices and outstanding provenance limitations from the subject docs. Two mixed-encoding text files were normalized to UTF-8 without changing test behavior or artwork.

## Release recheck — 13 December 2026

Re-ran all 117 tests and the production build successfully before the authorized promotion. The large lazy map chunk warning remains. The current in-app browser was discovered and retried: localhost returned connection refused, and 127.0.0.1 timed out after starting Vite. This is a current local connectivity blocker, not the previous Windows capture failure. Desktop/mobile visuals, native keyboard/audio/sharing and postcard clipping remain unverified.


## Release deployed and Subdivisions W1/W2 — 13 December 2026

Release `ceb78004f8f550fa558a69fd75b8554b2e8655a1` was fast-forwarded to main and pushed without rewriting history. [Main CI](https://github.com/hqvi/pinthatshi/actions/runs/49098710172) completed successfully. Vercel production deployment `dpl_4LCehRCbNMWLRV9yNEPwsjNXdBe4` reached READY for the same SHA; the production Home and Capitals entry were smoke-tested in the in-app browser.

The local connectivity blocker was resolved by restarting Vite outside the restricted sandbox. Browser checks on the new Subdivisions branch covered: Philippines chosen by map click and search; shared level/mode/scope setup; Luzon Find; Skip followed by resume through the legacy `#/philippines` route with the same target and 1/8 covered; Indonesia unavailable state with only its archipelago visible; Change country; 390×700 and 390×450 viewport layouts; and an 853×480 CSS viewport representing the space available at 150% zoom on a 1280×720 screen. The latter is viewport emulation, not a native browser zoom test. A clipped country after resize was found and fixed by refitting setup geography on resize. Compact picker controls avoid the menu on short maps.

120 tests and the production build passed after the final resize correction. New regressions cover complete polygon retention for PHL/IDN/USA/RUS/FJI, full-country framing, foreign-feature removal, coast ownership/shared-border exclusion and honest pack availability. No pixel asset files changed. Native phone keyboard/audio/share, every mode's completion/postcard export and exhaustive foreign-detail/picking checks are still open. This is not worldwide playable coverage.

## Canada vertical slice and data pipeline — 13 December 2026

Added the second reviewed pack on `codex/world-subdivisions`: Canada, 13 provinces and territories, all four shared modes, whole-country scope. Sources, licences, the upstream Quebec-code correction and snapshot-age discrepancy are documented in [the import audit](subdivision-data.md). No other country is claimed playable. No Subdivisions work has been promoted to production.

The checksum-pinned offline importer rejects changed input before writing, verifies complete unit identity and metadata, preserves all 35,861 source polygons and holes, normalizes winding and validates shared polygon coverage after simplification. Independent per-unit simplification produced small overlaps during review and was replaced by coverage simplification; that abandoned output was never committed. Final output is 6,858,232 bytes, 2,459,714 bytes under a local gzip measurement. These are file-size measurements, not map FPS or native-phone performance results. Source metadata and geometry mirror CORS HEAD responses both returned `*`; runtime uses local bundled output.

Browser QA verified Canada level/mode/scope setup, a correct Manitoba map click in Review, Find Skip and reload/resume, completion of a full skipped pass, 0/13 first-try result with 13 review places, entry to Review, and a successful downloaded postcard-only PNG. The saved file was inspected: 1000×670, no sidebar, readable stamp and attribution, and only Canadian geography. Name All accepted `Québec` and `PEI`; Outline accepted Saskatchewan; Highlighted accepted `NWT`. A 390×700 typing viewport retained the map above the dock. Country label/Change country remain visible in phone mode setup. This does not exercise a real keyboard, native audio/share sheet, every result stamp or all possible viewport/outline combinations.

After the shared setup was generalized, the old Philippine Luzon route still resumed MIMAROPA with its earlier progress; both Philippine level choices remain available. Automated tests cover per-country/version Learned isolation, preserved PH prefixes, pinned output checksum, polygon retention, territory count, corrected IDs, aliases and silhouette winding. Final checks after the setup navigation and availability text changes passed 122 tests and the production build; the large map bundle warning remains. Native-device checks and broader country rollout remain open.

## USA, UK and Indonesia combined batch — 13 December 2026

The owner explicitly requested these three together. Added all three in one implementation batch on `codex/world-subdivisions`: USA States (50 targets; DC neutral), UK Constituent Countries (4), Indonesia Provinces (38). The picker places them first. Every country uses the existing Find, Highlighted, Outline and Name All engines and whole-country scope. Existing packs, saves and pixel assets remain unchanged.

Source checks: USA/UK metadata and geometry are pinned to the geoBoundaries mirror with recorded SHA-256 hashes and explicit licence notices. USA retains Alaska, Hawaii and both sides of the Aleutians; the five separately selectable territories are excluded from States, and the upstream South Dakota code is corrected. UK contains only England, Scotland, Wales and Northern Ireland. Indonesia's old 34-province dataset was rejected. The reviewed source uses the October 2026 OSM snapshot: 38 original province files, 514 unique district identities and verified source province assignments. Their deterministic province unions form valid coverage before shared-edge simplification. Re-running the preparation helper reproduced the reviewed checksum. Every source polygon and hole is retained. CORS HEAD checks returned `*` for USA/UK metadata and geometry, and for Indonesia's manifest and a representative original province file; gameplay uses bundled local assets.

Browser checks covered level/mode/scope setup and correct scoring in all four modes for each of the three countries. USA accepted Alaska and HI in Name All, Oregon in Outline and Nebraska in Highlighted; Find retained hint/miss state on return and accepted New Jersey through the accessible map keyboard selector. UK accepted Wales by map click, Wales in Outline, Scotland in Highlighted, and a full clean Name All pass including Cymru, producing 4/4 and a clean Best. Indonesia accepted Southwest Papua by map click, Maluku in Outline, Papua in Highlighted, all six Papua-region native names plus Jawa Barat/Bali in Name All, and retained 7/38 across reload before the eighth answer.

Downloaded and visually inspected postcard-only PNGs for all three: 1000×670, only selected-country geography, readable mode badge/stamp and attribution. USA's early Finish showed 2/50 and 48 review places, with Alaska/Hawaii and the Aleutians retained in the exported geography. Indonesia's early Finish showed 8/38 and 30 review places; Review opened a 30-place round. UK showed the Perfect stamp. A 390×700 typing viewport retained the map and input; a 390×450 viewport retained a usable map and actions. The UK phone postcard could scroll and kept the save action accessible. An 853×480 CSS viewport was also checked; browser zoom shortcuts did not change the viewport, so this is not a native 150% browser-zoom sign-off.

Final automated checks: **125 tests passed; production build passed**. New regressions verify all three target counts, neutral DC and territory exclusion, six Papua provinces, unique IDs and unambiguous aliases, pinned output checksums, d3 winding, polygon retention and the short longitude framing interval. The existing large-map-chunk warning remains. New data files are lazy assets, not included eagerly on Home. File-size measurements and licences are in [the source audit](subdivision-data.md).

Native phone keyboard/audio/sharing, exhaustive visual combinations and map FPS remain unverified. This batch adds three real playable packs; it does not claim every country worldwide is complete. The Subdivisions branch has not been promoted to production.

## Final layout QA and progress-bar overflow — 14 December 2026

Local in-app browser checks used an 800×654 window and a same-origin iframe harness at 390×560, 390×360, 790×470 and 1000×640 CSS pixels. This is viewport emulation, not native browser zoom or a handset.

- USA, UK and Indonesia setup maps fit their complete geometry; USA Find at 790×470 kept Alaska, Hawaii and the full map above HINT/SKIP with no page overflow.
- Subdivision scope cards kept 16px phone gutters at 390px and 24px desktop gutters at 1000px; the panel scrolled internally at 790×470 without page overflow.
- Mobile Flags at 390×560 and a 390×360 focused/typing state showed only the flag: no map canvas, and the input, Lock in, HINT and SKIP stayed inside the viewport. The shorter state was produced by iframe resizing plus programmatic focus; no physical keyboard was involved.
- Desktop Flags at 1000×640 retained the map and flag prompt.

The audit found `.scope-progress progress` inheriting `position:absolute` from the hidden top-bar progress rule together with `width:100%`, giving a 1409px document width at 1000px. Main progress styling now targets `.question-block > progress`, and the top-bar accessibility progress keeps its hidden 1px box. Document width returned to 1000px with no horizontal overflow.

127 tests and the production build pass after the CSS correction. Native keyboard, audio, share sheet, native 150% browser zoom and device FPS remain unverified.

The branch was fast-forwarded to main as `51e3a53` and pushed without rewriting history. [Main CI](https://github.com/hqvi/pinthatshi/actions/runs/49271748465) passed, and Vercel production reported success for the same SHA. Production smoke checks confirmed five playable countries in the picker and a USA Find round at a 1000px viewport with map visible and no horizontal overflow.
