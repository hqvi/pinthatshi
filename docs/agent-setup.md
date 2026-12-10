# Continue in Antigravity or OpenCode

Open this repository's root folder, not a nested src folder. Read [AGENTS.md](../AGENTS.md), then [context](agent-context.md). Use [the starter prompt](next-agent-prompt.md). No Codex account or this chat is required to read the pack.

## Shared project skill

Both agents document support for root AGENTS.md instructions and `.agents/skills/<name>/SKILL.md`. This repository keeps one shared skill at [.agents/skills/geogame-development](../.agents/skills/geogame-development/SKILL.md). Avoid duplicate copies with the same name in agent-specific folders, which can shadow updates. Confirm discovery in the installed agent; runtime compatibility has not been tested here.

Antigravity: open the repo and check Customizations / Skills for geogame-development. Its discovery rules support the shared .agents path. See [rules](https://antigravity.google/docs/rules/), [skills](https://antigravity.google/docs/skills/) and [discovery](https://antigravity.google/docs/customization-discovery/).

OpenCode: start from the repo root and verify the skill is available. No custom configuration is needed solely for the shared standard path. See [instructions](https://opencode.ai/docs/instructions/) and [skills](https://opencode.ai/docs/skills/). If automatic discovery differs in your version, explicitly ask the agent to read the skill file before changing code.

These documentation references were checked on 10 December 2026. Consult current official docs before installing or changing agent configuration.

## Required capabilities and setup

- Node >=22.12.0, npm, git; terminal and repository file access.
- Run `npm ci`, then `npm run dev`. Validate with `npm test` and `npm run build`.
- A browser with viewport resizing, screenshots and console inspection for UI work. A real phone remains necessary for keyboard, share-sheet and audio checks. If your agent lacks browser automation, use manual browser QA and report that limit.
- GitHub authentication only when an authorized push is requested. Vercel access only when deployment inspection or an authorized deployment requires it. Production normally follows main automatically.

Markdown carries project decisions, not Codex tools, MCP connections, sign-ins, API keys or paid subscriptions. Reconnect only capabilities needed for the task through the target agent's official setup. Do not put credentials in this repo. Optional MCP setup: [Antigravity](https://antigravity.google/docs/mcp/), [OpenCode](https://opencode.ai/docs/mcp-servers/).

No external skill bundle is mandatory: the project skill covers its specific workflow. Add specialized tools later only for a demonstrated need; do not install a large skills catalog or copy vendor-specific Codex skills wholesale.

## Efficient day-to-day work

Use one capable coding agent by default. Give it one concrete milestone, expected behavior, constraints and verification criteria. Use a stronger reasoning model for architecture, data migrations and stubborn bugs; use a faster model for bounded searches, documentation and routine edits. Model availability and cost depend on your provider.

Subagents help with independent research or a separate review, but add context and coordination cost. Give each a bounded question or separate file ownership; keep integration with the main agent. Do not have several agents edit the same gameplay component simultaneously. OpenCode supports per-agent model configuration; see its [agent documentation](https://opencode.ai/docs/agents/). Check actual configuration rather than assuming workers use cheaper models.

Keep replies concise, read relevant references on demand, and update context at the end of each milestone. Prefer tests and browser evidence over asking several models to agree. Start a new chat at a clean milestone with the starter prompt, not the entire old transcript.

The personal Caveman, Ponytail and other Codex skill packages were **not copied or installed**. Concise communication and small-change practices are captured here and in AGENTS.md. Those personal packages are optional and must be checked for availability, license and compatibility before reuse. The complete project-specific skill is geogame-development plus its six linked references.
