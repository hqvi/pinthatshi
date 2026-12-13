# pinthatshi

A personal geography project for learning countries, inspired by [Farflung](https://farflung.game). I love Farflung’s style of learning and am building this to practise geography and game development.

**Four playable collections:** [Countries](https://pinthatshi.vercel.app/#/learn-countries), [Capitals](https://pinthatshi.vercel.app/#/capitals), [Flags](https://pinthatshi.vercel.app/#/flags) and [Philippine Regions/Provinces](https://pinthatshi.vercel.app/#/philippines). Open them directly from Home. All reuse the Countries design and shared round controls.

Some of the pixel sprites were created by [hqvi](https://github.com/hqvi).

[Play the game](https://pinthatshi.vercel.app) · [Credits](CREDITS.md) · [Development](docs/development.md) · [QA](docs/QA.md)

## Continue development

Start with [the agent handoff](docs/agent-context.md), [approved roadmap](docs/remaining-games-plan.md) and [agent setup](docs/agent-setup.md).

## Play

Choose a mode, a map and a difficulty.

| Mode | What to do |
| --- | --- |
| Find Countries | Read the name and tap the country. |
| Name the Highlighted Country | Type the country shown in green. |
| Name the Outline | Identify the silhouette. |
| Name All | Recall countries in any order. |

Easy uses countries; Hard adds territories. Small-place selection aids are standard. Phones use the flat map; desktop also offers a globe.

For the Philippines, choose **Regions or Provinces → game mode → scope** (All Philippines, Luzon, Visayas or Mindanao). There are 18 region and 82 province targets. Independent cities and other non-province areas are neutral context. Philippines uses the flat map, with separate progress and records from Countries. Restart clears only the current subject’s Learned history.

Completed rounds can save a postcard-only PNG; supported phones open the native share sheet.

Correct typed names submit automatically. **Lock in** on phones / **Enter** on desktop submits manually. Common aliases work. Unknown, duplicate and out-of-scope names are forgiving.

- **Hint** gives staged help. Desktop: Space hints when the answer field is empty; spaces inside names work normally.
- **Skip** returns to the prompt later, resets the streak and keeps it flagged for review. Skipping the last unresolved prompt finishes the pass and opens the postcard. A full pass also finishes when every place has been answered or skipped.
- **Finish** ends early and sends unfinished places to review. Name All uses Finish instead of Skip.
- **Round options** has Pause/Resume, Finish and Restart. Back saves an unfinished round.
- **Start again / Restart / Play again clears Learned across the current subject immediately.** Best records and other saved rounds remain. Review does not clear Learned.

One clean Best requires a full normal round with no mistakes, hints or skips. Progress is saved in this browser only; there is no account or cross-device sync.

Drag to explore; pinch, wheel or +/− to zoom. In desktop Find, arrows select a country and Enter drops the pin. Mute persists, and reduced-motion preferences are respected.

## Run locally

Use Node.js 22.12+ and npm:

```sh
npm ci
npm run dev
```

```sh
npm test        # game/data regression checks
npm run build  # TypeScript + production build
npm run preview
```

The main branch deploys to Vercel production. Other branches receive previews. See [development notes](docs/development.md) for files, editable cursors and release checks.

## Inspiration

This is an independent fan-made study project, not an official Farflung game and not affiliated with or endorsed by Farflung. No ownership of Farflung’s name or creative work is claimed. Third-party names, reference artwork, data and fonts remain their respective owners’ work. See [credits and licenses](CREDITS.md).

## Capitals and Flags

Capitals has Find its Country, Pin the Capital, Name the Capital and Name All Capitals. Pin within **150 km**, with **three attempts**. The third miss reveals the city, then advances; that place stays in Review and cannot earn clean Best. Hints and skipped answers also remain flagged. See [capital sources and exceptions](docs/capitals.md).

Flags has Map the Flag, Name the Flag and Match the Flag. Everything is a scope inside Name the Flag, not a separate mode. Shared designs accept any matching unfinished place. Easy covers 197 countries; Hard covers 251 supported places with two documented exceptions. See [flag conventions, artwork and limitations](docs/flags.md).

Each subject keeps its own Learned history and records. Postcards can be saved even after skips or early Finish. Field Guide is in the menu.

## Current release

Version **0.7.0-alpha.1** brings Flags, Capitals, direct Home game selection and shared performance improvements to main. Automated checks and deployment verification are recorded in [QA](docs/QA.md). Native phone keyboard/audio and final visual verification remain outstanding; this alpha is not a claim of bug-free behavior.


## Worldwide Subdivisions development

The `codex/world-subdivisions` branch adds `#/subdivisions`: choose a country by map or search, then choose a reviewed pack's level, mode and scope. USA (50 states), UK (4 constituent countries) and Indonesia (38 provinces) are implemented together on this branch, alongside Philippines and Canada. All use the four shared modes. Other selections show an isolated country and “Not available yet.” Existing `#/philippines` links and saves are preserved. See the [implementation and coverage plan](docs/world-subdivisions-plan.md) and [reviewed import pipeline](docs/subdivision-data.md).
