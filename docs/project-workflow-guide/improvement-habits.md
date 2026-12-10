# Habits to improve as an agent-assisted builder

You can practice these while prompting; you do not need to write an entire application yourself. The goal is to judge the work more reliably.

## Highest-value habits

| Habit | Small practice |
| --- | --- |
| Separate discovery from delivery | Decide what “done” means before asking for implementation. |
| Describe behavior precisely | Include action, environment, expected result and actual result in one bug report. |
| Separate feedback types | Label Bug, Design adjustment or New feature; put unrelated ideas in the backlog. |
| Understand a change | Ask for the changed files and a plain explanation of why each was needed; inspect the diff. |
| Ask for evidence | Request exact checks and observed results, not just “QA passed.” |
| Test important edges | Try empty input, repeated taps, wrong answers, refresh/resume and a short phone viewport where relevant. |
| Measure performance | Define an interaction and compare before/after under the same conditions. Do not approve vague “optimized” claims. |
| Preserve reversibility | Keep small checkpoints and learn status, diff, branch and revert before risky experiments. |
| Protect data and ownership | Identify saves/assets that must survive; check provenance and licenses for imported material. |
| Close the loop | After release, try the real URL and record remaining limits. |

## Improve how you use the agent

Ask it to identify the assumptions most likely to be wrong. Ask what observation would disprove its diagnosis. Give it permission to disagree with an inefficient approach while keeping your product goal. After a failed fix, request a revised diagnosis with evidence rather than another speculative patch.

Use one main agent until an actual independent task warrants another. More models agreeing is not the same as correctness. Skills cannot substitute for tests, a usable interface or source review.

For visual requests, annotate references: “use this spacing and pressed behavior; preserve our colors.” Specify the target device or viewport. Settle one representative example before applying changes globally.

## A manageable practice routine

For each milestone, choose one learning exercise:

- Explain one changed function or event flow in your own words.
- Predict one test result before running it.
- Inspect one diff and ask about a line you cannot explain.
- Reproduce one bug without the agent's help.
- Verify one deployed behavior personally.

Keep a short lesson log: what failed, why, and what check would catch it next time. Do not turn every small task into a large documentation exercise.

## Prompts for better judgment

```text
Before implementing, name the assumptions most likely to be wrong.
Which ones can you verify from code or a small experiment?
Ask me only about decisions that materially affect the outcome.
```

```text
The last fix did not solve the reported behavior. Stop speculative edits.
Compare expected and observed results, inspect the relevant diff, and give
an evidence-based diagnosis. What would disprove it? Propose the smallest
experiment before another fix. Preserve unrelated work.
```

```text
Help me review this change. Explain why each changed file was needed,
identify the main risk, and show the checks that address it.
Ask me one question to check whether I understand the behavior.
```

Avoid treating speed, token count or a model's confidence as the only success metric. A small change that works, preserves data and is easy to verify is a better checkpoint than a large impressive-looking rewrite.
