# GeoGame agent entry point

Read [project context](docs/agent-context.md) first. For future games read the [approved roadmap](docs/remaining-games-plan.md). Use the project [development skill](.agents/skills/geogame-development/SKILL.md), loading only references relevant to the task.

- Implement the owner's current request, one reviewable milestone at a time. The roadmap is not blanket authorization to implement or deploy everything.
- Preserve user-edited pixel assets. Do not redraw, regenerate or overwrite them when asked to apply or scale an edit.
- Preserve existing country saves, Best records and roster policy. Future subject histories must be separate.
- Prioritize phone map visibility, typing with the keyboard open, and desktop zoom. Do not globally restyle button states.
- Learn Countries is the shared base for all other games and modes. Reuse its existing components, textures, typography, cursors, controls, interaction states, motion, audio, results and responsive layouts. Do not invent a parallel theme or redo polished details. Change only subject data, prompts and required mechanics; any necessary layout exception must retain the shared visual treatment.
- Keep changes small; avoid new dependencies and rewrites without a concrete need. Never publish private reference captures or credentials.
- Node >=22.12.0. Run `npm ci` when dependencies need installing; `npm run dev` starts the app. Validate behavior with `npm test` and `npm run build`; see [QA](docs/QA.md).
- Inspect git status before editing. Preserve unrelated work. Use `codex/` for new branches unless requested otherwise. Commit/push/deploy only within the current request; never force-push main. Check CI and Vercel after an authorized production push.
- Report what changed, what was verified, and actual limits briefly. Do not claim native phone or agent compatibility tests that were not performed.

Historical material under docs/archive is context, not current requirements. Keep handoff docs current when architecture or approved decisions change.

Use [working-style guidance](.agents/skills/geogame-working-style/SKILL.md) alongside the project skill. See [skill toolkit](docs/skill-toolkit.md) for original Caveman/Ponytail installation pointers.

- Owner preference: never add centre crosshairs/reticles or crosshair cursor fallbacks, including future subjects. Preserve the established pixel cursors.
