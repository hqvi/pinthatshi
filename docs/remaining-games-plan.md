# Approved future games roadmap

Approved by the owner on 10 December 2026. This file is the portable implementation brief; the [planning record](https://chatgpt.com/space/page_5d01a6ab6fa88191b6d7e0a4286be087) is supplementary. Current implementation status (13 December 2026): Countries, Capitals, Flags and the Philippines pack are implemented. This document retains the approved design brief; other country subdivision packs remain future work. Native-device and visual acceptance checks remain outstanding. Implement only the milestone requested by the owner.

## Shared foundation

Retain Learn Countries' setup, scopes, familiar controls, hints, skip/review, streaks, local resume, one clean Best and mode-labelled postcards. Learn Countries is the implementation and design source of truth: reuse its components and every established visual/interaction detail, including textures, fonts, cursors, button states, animations, audio, results and responsive behavior. Do not create separate themes or redo polished details for new subjects. Change only the subject data, prompts and necessary mechanics; explicit subdivision flow differences do not authorize a new visual design. Keep current country saves compatible. Separate Learned history by Countries, Capitals, Flags and Subdivisions: restarting Capitals clears only Capitals, and similarly for other subjects; Best records remain. Do not add a destructive confirmation dialog back into the established restart flow.

Records must distinguish subject, interaction, scope, coverage, dataset/rule version and country pack where applicable. Never compare different quizzes. Keep the current stack and local storage; native packaging, backend accounts and sync are later work. Phone map and keyboard usability is a release requirement.

## Capitals

| Mode | Prompt and answer |
| --- | --- |
| Find its Country | Capital name; select its country. |
| Pin the Capital | Capital name; pin the actual city position within **150 km**. |
| Name the Capital | Country name and highlighted map; type its capital. |
| Name All Capitals | Recall capitals within the selected scope in any order. |

Use one sourced standard quiz capital per country with common spelling/name aliases. Do not require all administrative seats. Document exceptional cases and resolve unsupported/disputed entries with the owner before shipping affected coverage. Use real city coordinates, never country centroids. Easy/Hard controls coverage, not distance tolerance.

Pinning reveals distance after the tap; misses allow retry and break clean eligibility/streak. Success reveals the true location. The third miss automatically reveals the city and advances after feedback, retaining it for Review without clean credit. Hints and Skip follow shared round behavior. Keep the fixed 150 km rule in the record identity. Test geodesic distance, date-line wrapping, latitude and touch behavior; do not leak the city position before answering.

## Flags

| Mode | Prompt and answer |
| --- | --- |
| Map the Flag | Flag picture; select its country/place. |
| Name the Flag | One random flag at a time; type its country/place. |
| Match the Flag | Country/place name; choose its flag from distinct choices. |

There is **no separate Name All Flags**. Everything is the full-world scope inside Name the Flag. Launch with countries **and territories**, including Easy/Hard coverage immediately.

For shared flag designs, Map/Name accepts any matching unfinished place in the selected scope. Mark only the selected/named place found; other matching places remain unfinished. Already-completed answers cannot score again. Match choices must not contain multiple equivalent correct designs; use four unambiguous choices where the roster permits.

Use accurate, proportion-preserving flag assets, with licenses and versioned place/design associations. Flags should remain full-detail images, not pixelated cursor art. Audit disputed or unsupported associations and obtain owner decisions before shipping affected cases.

## Subdivisions: Philippines first

See the [worldwide country-first implementation plan](world-subdivisions-plan.md) for pack contracts, isolation requirements, milestones and compatibility.

Flow: **Choose country (map/search) -> subdivision level -> game mode -> scope -> play**. Choosing a country focuses that country and hides every other country. Offer Regions or Provinces before choosing the mode.

Modes: Find on Map, Name Highlighted, Name Outline, Name All. For both Philippine levels, scopes are Luzon, Visayas, Mindanao and All Philippines. Do not add individual administrative-region filters for province practice in the first release. Scope remains selectable during setup: sidebar on desktop, clean step screens on phones. During play frame the selected scope, mute other parts of the selected country for context, and hide other countries. Outline mode isolates the silhouette.

Country packs define their own levels and groupings; do not force Philippine island groups or terminology onto other countries. Philippines is the first release; later-country order is undecided.

Use versioned official IDs, names, memberships and boundaries. Derive counts from data. The planning reference is 18 regions and 82 provinces; recheck the [PSA PSGC](https://psa.gov.ph/classification/psgc) when implementing. Independently administered cities must not be assigned fictitious province membership. Source-review boundary/membership exceptions before release.

## Milestones and acceptance

| Order | Deliverable | Acceptance |
| --- | --- | --- |
| 0 | Baseline and handoff | New agent runs app/checks without this chat. |
| 1 | Shared subject contracts and persistence boundaries | Country saves work; subject histories and record keys cannot collide. |
| C1 | Capital roster/aliases/coordinates | Sources and exceptions documented. |
| C2 | Find its Country | Complete setup/play/resume/review/result flow. |
| C3 | Name the Capital | Aliases, feedback and phone keyboard verified. |
| C4 | Pin the Capital | Fixed 150 km behavior and distance edge cases verified. |
| C5 | Name All Capitals | Once-per-country scoring, camera, Finish, review and resume work. |
| F1 | Flag roster and design equivalences | Licensed country/territory coverage and shared-design tests. |
| F2 | Name the Flag | Scopes including Everything and shared answers work. |
| F3 | Map the Flag | Every valid equivalent unfinished answer accepted. |
| F4 | Match the Flag | No ambiguous equivalent choices. |
| S1 | Philippine data pack | Official levels, IDs, shapes and island-group membership audited. |
| S2 | Subdivision setup | Country/level/mode/scope flow works on phones and desktop. |
| S3 | Find subdivision | Complete round and persistence work. |
| S4 | Other subdivision modes | Deliver Highlighted, Outline and Name All individually. |
| R | Release each collection | Tests/build, phone/short viewport/zoom, mute/reduced motion, postcard export, docs and credits checked. |

Order: shared support -> Capitals -> Flags -> Philippines subdivisions. Prefer small vertical slices, not a framework rewrite. New external data must have provenance, terms, version and a local correctness fallback. Unsettled capital exceptions, flag associations and administrative membership details require source review and owner decisions when material; do not invent answers or silently exclude places.

The owner authorized preparation of this handoff. Future implementation and production publication need a corresponding user request; this roadmap alone grants neither.

## Authorized Philippines preview milestone — 12 December 2026

The owner requested the isolated map foundation ahead of the original implementation order. Its versioned 18-region/82-province pack and browseable preview are now implemented; see [details](philippines-map.md). This does not complete subdivision gameplay or the full country/level/mode/scope flow. Independent-city masks and higher-detail silhouettes remain prerequisites for affected quiz behavior. The shared subject foundation and other collections remain unimplemented.

## Authorized Philippines gameplay milestone — 12 December 2026

The owner advanced Philippines gameplay. All four modes now reuse the Countries components for both levels and all four scopes. Medium-detail silhouettes and independent-city masks replace the preview prerequisites above. PH progress/records are separate from Countries; shared foundations for Capitals/Flags are still not a blanket authorization. See [implementation and limitations](philippines-map.md).

## Authorized Flags review branch — 12 December 2026

Owner advanced all Flags milestones and requested a branch preview first. Implementation is on `codex/learn-flags`, using the existing Countries flow and round engines. Includes Map/Name/Match, Easy/Hard, shared-design behavior, country flag fills, cursor, results and isolated history. The owner approved explicit conventions and unavailable Western Sahara/Siachen associations; details in [Flags](flags.md). Interactive device/globe checks remain a release gate. Do not merge to main under this branch-only request.

## Authorized Capitals preview — 13 December 2026

The owner advanced Capitals after approving the Flags review. Work remains on `codex/learn-capitals`, based on the Flags branch; main stays unchanged. The owner approved explicit capital exceptions and no invented capital for unsupported places. Four modes and sourced city data now have a branch implementation. See [Capitals](capitals.md) for actual coverage and remaining device checks.

Pin rule update (13 December 2026): allow three attempts within 150 km. A third miss automatically reveals the city, advances after the shared feedback hold, and records the place as skipped for Review, never learned or clean Best. Attempt counts survive postponing/resuming. Pin record keys include `pin-150km-3tries`; old 50 km records remain stored separately. Shared postcard stamps now size against their picture rather than the viewport to prevent text clipping.


## Worldwide Subdivisions development — 13 December 2026

On `codex/world-subdivisions`, the country-first picker and isolation are implemented. Philippines retains its legacy routes and storage. Canada is the next reviewed vertical slice: Provinces and Territories (13 targets), all four shared modes, All Canada scope, local lazy geography and isolated histories. The [source/import contract](subdivision-data.md) records pinned checksums, licences, canonical IDs and geometry checks; other countries stay explicitly unavailable. This branch work is separate from production release `ceb7800`. Continue pack-by-pack rather than claiming worldwide coverage.


## Owner-requested USA / UK / Indonesia batch — 13 December 2026

The owner explicitly prioritized all three together rather than stopping after Canada. The development branch now includes USA States (50 targets; DC neutral, detached Alaska/Hawaii retained), UK Constituent Countries (4 targets), and Indonesia Provinces (38 targets, including all six Papua-region provinces). All four shared modes, whole-country scopes and per-country/version histories are enabled for the entire batch. The picker prioritizes these three. Source manifests, licences and the original-district Indonesia import are documented in [the source audit](subdivision-data.md). Existing Philippine routes/history and owner-edited assets remain unchanged. Further worldwide coverage remains a separate pack-by-pack expansion; do not call unreviewed countries complete.
