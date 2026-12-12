# pinthatshi

A personal geography project for learning countries, inspired by [Farflung](https://farflung.game). I love Farflung’s style of learning and am building this to practise geography and game development.

**Learn Countries and [Learn the Philippines](https://pinthatshi.vercel.app/#/philippines) are playable.** Philippine Regions and Provinces reuse the four Countries modes. Capitals, flags and other countries’ subdivisions remain planned.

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
- **Skip** returns to the prompt later, resets the streak and keeps it flagged for review. The last unresolved prompt cannot be skipped.
- **Finish** ends early and sends unfinished places to review. Name All uses Finish instead of Skip.
- **Round options** has Pause/Resume, Finish and Restart. Back saves an unfinished round.
- **Start again / Restart / Play again clears Learned across the entire atlas immediately.** Best records and other saved rounds remain. Review does not clear Learned.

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

## Flags review branch

`codex/learn-flags` adds Map the Flag, Name the Flag and Match the Flag at `#/flags`, reusing Countries setup and game components. Correct answers reveal country flag fills and shared postcards. Easy covers 197 countries; Hard covers 251 supported places with two explicitly documented exceptions. See [Flags conventions, assets and review limits](docs/flags.md). This branch is for testing; it has not been promoted to main.
