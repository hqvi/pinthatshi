# Sessions and handoffs

Start a new session at a clean milestone, not after a fixed number of messages. Long sessions do not automatically make a model less intelligent. Large contexts with irrelevant logs and superseded decisions can make the right information harder to retrieve. Summaries can help but may omit details; see [context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents). There is no universal safe message count or context percentage.

## Stay or restart?

| Stay in the current session | Prepare a handoff and restart |
| --- | --- |
| Debugging the same issue with useful evidence already gathered | A milestone is accepted and the next one is distinct |
| Agent follows current constraints accurately | Switching subjects or responsibilities |
| Reviewing the latest changes | Repeatedly forgetting constraints or reviving rejected approaches |
| Important unfinished reasoning would be expensive to reconstruct | Many abandoned approaches and contradictory revisions clutter the chat |

Do not restart between every tiny fix. Rebuilding context also costs time and tokens. A new session alone cannot fix an unclear requirement, broken code or inaccurate documentation. First restate the current objective or ask the agent to distinguish current decisions from old proposals. If confusion persists, checkpoint and hand off.

For GeoGame: one planning chat for a collection, bounded implementation chats per milestone, and a release review when useful. This is a starting convention, not a requirement to abandon a productive debugging session.

## Before switching

1. Finish a small working checkpoint if practical. If work is unfinished, record it honestly rather than claiming completion.
2. Save important evidence and decisions in project files. Keep secrets and private captures out of published docs.
3. Inspect branch, commit and uncommitted changes. A handoff does not require committing broken work or discarding anything.
4. Record checks actually run, failures, limitations and the next exact step.
5. Review the summary yourself. Verify especially “complete,” “tested,” “deployed” and data-loss claims.
6. Stop overlapping writes: ensure the old agent is no longer editing before the next begins.

## End-of-session prompt

```text
Prepare a handoff for a new session. Do not start more implementation.
Update the project's context with:
- Current objective and agreed acceptance checks.
- Completed work and unfinished work.
- Branch, latest commit and uncommitted files.
- Important decisions and constraints.
- Tests actually run and their results.
- Known failures and unverified behavior.
- Relevant files and the exact next step.
Separate facts, assumptions and proposals. Link evidence where useful.
Preserve unrelated changes. Do not commit or push unless already authorized.
Keep it compact and link existing docs instead of duplicating them.
Give me a short continuation prompt.
```

## New-session prompt

```text
Continue [project] from the repository handoff. Orientation only for now.
Read AGENTS.md, the current project context, relevant skills and the handoff
for [milestone]. Inspect git status, latest commit and relevant source.
Verify the handoff against the repository; do not assume the summary is exact.
Briefly report the current objective, acceptance checks, discrepancies,
uncommitted work and next proposed step. Don't edit, install, commit, push,
deploy or launch workers until I approve the next step.
```

## Mid-task recovery prompt

```text
Pause new changes. Restate the current objective, latest accepted decisions
and remaining acceptance failures. Separate these from rejected approaches.
Inspect the diff and tell me whether we can finish a small safe checkpoint.
If not, prepare an honest handoff with unfinished work and reproduction steps.
Do not discard changes, reset files or publish anything automatically.
```

## Useful handoff fields

```text
Updated:
Objective / acceptance checks:
Current branch / baseline commit:
Completed and verified:
Changed but unverified:
Uncommitted files / ownership:
Commands run and results:
Decisions / rejected approaches worth remembering:
Known failures and reproduction:
Relevant source and evidence:
Next exact step:
Authorization boundaries:
```

Keep one current context entry point. Archive older handoffs when useful, clearly label them historical, and avoid contradictory copies. The repository records actual changes; chat summaries explain decisions and unfinished work. A successful push is not proof of successful deployment.
