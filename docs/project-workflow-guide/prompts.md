# Copyable prompt templates

Replace bracketed details. Do not run every prompt for every tiny change. Separate planning from implementation when uncertainty warrants it.

## 1. Discovery: no code yet

```text
I want to build [idea] for [users]. Their main outcome is [outcome].
References: [links/images and exactly what I like about each].
Constraints: [time, budget, devices, privacy, existing tools].
Don't build yet. Help define the smallest useful first release.
Identify material assumptions and complications. Ask only questions that
change the first version. Produce a short brief with in/out of scope.
```

## 2. Orientation: existing project or new agent

```text
This session is orientation only. Do not edit, install, commit or deploy.
Read AGENTS.md and the project's context, roadmap and relevant skills.
Inspect git status, current version, run commands and relevant source.
Summarize shipped versus planned behavior, important constraints, missing
capabilities and the smallest proposed next milestone. Wait before building.
```

## 3. Milestone plan

```text
Turn the agreed brief into small vertical milestones. Each must have a
user-visible outcome, acceptance checks and important dependencies.
Deliver one complete user journey first. Mark unresolved decisions rather
than guessing. Keep later ideas in a backlog. Do not implement yet.
```

## 4. Representative design

```text
Build only [representative screen] for design review.
Follow [specific reference properties] and preserve [existing design rules].
Include [phone/desktop] and relevant interaction states. Keep it accessible.
Tell me whether this is a prototype or production implementation.
Do not spread this design to other screens until accepted.
```

## 5. Bounded implementation

```text
Implement [milestone] only.
Expected behavior: [observable result].
Acceptance checks: [specific cases].
Must remain unchanged: [constraints/assets/data].
Inspect relevant code and callers first. Use the smallest complete change.
Run appropriate checks and report remaining manual verification.
Do not commit, push or deploy in this task.
```

## 6. TDD for a defined rule

```text
Use TDD for [rule]. Before implementation, add meaningful behavior tests for
[cases and edge cases]. Confirm they fail for the expected reason, then
implement the smallest correct solution and rerun relevant checks.
Do not weaken assertions, over-mock the behavior or refactor unrelated code.
```

## 7. Precise bug report

```text
Bug: [short description].
Environment: [device/browser/viewport/zoom; keyboard state if relevant].
Steps: [minimal sequence].
Expected: [result]. Actual: [result]. Evidence: [recording/error/screenshot].
Preserve: [unaffected behavior].
Reproduce and explain the likely cause before editing. Add a regression test
where useful, fix the cause, and verify this case plus nearby behavior.
If you cannot reproduce it, say what evidence you need rather than guessing.
```

## 8. Acceptance review

```text
Review this milestone against its agreed acceptance checks.
Verify [affected flows and screen sizes]. Report pass/fail and unverified
cases separately. Fix issues within this milestone; list unrelated findings
for later. Do not add new features or publish yet.
```

## 9. Authorized release

```text
The milestone is accepted. Inspect the final diff and preserve unrelated work.
Run required checks and update docs/context/credits where affected.
Commit and push to [explicit branch/repository]. [Deploy target if authorized].
Verify CI and deployment, then smoke-test the actual URL.
Report commit, link and any checks you could not perform. Do not force-push.
```

## 10. Session handoff

```text
Update the project context with shipped state, key decisions, commands,
known issues, checks performed and the next requested milestone.
Separate approved plans from completed work. Do not include secrets or raw
private captures. Give me a short starter prompt for the next session.
```

## 11. Learn while building

```text
Don't edit yet. Help me locate the code for [interaction].
Ask me to predict what it does, then explain the relevant pieces.
Give me one small exercise and review my attempt before solving it for me.
```

## 12. Recover from an oversized task

```text
Stop adding scope. Summarize current changes, unfinished work and risks.
Separate bugs, design adjustments and new features. Propose the smallest
working checkpoint. Preserve my work; do not discard changes automatically.
Finish that checkpoint only after we agree on its boundary.
```

## Session changes and recovery

Use the [session guide](sessions-and-handoffs.md) for end-of-session, continuation and mid-task recovery prompts. Use [improvement habits](improvement-habits.md) for assumption checks, diagnosis after failed fixes and guided diff review.
