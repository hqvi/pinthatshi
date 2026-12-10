# Agents, skills and cost

## Default setup

Use one capable main coding agent. Give it a bounded outcome, relevant context and observable checks. Use stronger reasoning for architecture, migration and stubborn failures; faster models can handle bounded searches or routine docs. Actual cost and capability depend on the provider and task; no model is automatically best.

Subagents help with independent research or separate review when authorized. They also consume context and coordination. Give workers bounded questions or separate file ownership; keep integration and verification with the main agent. Avoid multiple agents editing the same component simultaneously. Check configured worker models rather than assuming they are cheaper.

## Context and skills

Keep a short project context and AGENTS.md. Load only relevant skill references. Skills are instructions, not guaranteed expertise, tools or authentication. Inspect third-party source, license and required resources before installing. Avoid duplicate skill copies and contradictory style rules.

Useful optional sources:

- [Caveman](https://github.com/JuliusBrussee/caveman): concise communication.
- [Ponytail](https://github.com/DietrichGebert/ponytail): small complete coding changes.
- [Impeccable](https://impeccable.style/): visual critique and polish when needed.

Use current official installation instructions. Do not enable hooks, proxies or broad plugins just to obtain a writing style. A plain instruction to be concise is a valid starting point. These packages are not bundled here, and no specific token-saving result is promised.

## Common traps

- Huge initial prompts that specify every future feature.
- “QA everything” with no concrete acceptance criteria.
- Combining visual redesign, game logic and performance work in one task.
- Adding agents or skills before identifying a real bottleneck.
- Treating tests, screenshots or agent confidence as proof of every aspect.
- Changing requirements during implementation without acknowledging scope change.
- Pushing directly to production before reviewing a preview and diff.

## Learning sources

- [MIT Missing Semester: Debugging and Profiling](https://missing.csail.mit.edu/2020/debugging-profiling/).
- [Effective context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents).
- [Software Is Changing (Again), Andrej Karpathy](https://www.youtube.com/watch?v=LCEmiRjPEtQ).

Apply one lesson to your current project before collecting more tools or tutorials.

For session timing and context recovery, follow [sessions and handoffs](sessions-and-handoffs.md). There is no fixed message limit that guarantees quality; checkpoint around meaningful work boundaries.
