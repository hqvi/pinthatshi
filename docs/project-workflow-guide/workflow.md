# Workflow: idea to release

## 1. Discover the smallest useful product

Describe who it serves, what they need to accomplish, and why. Supply references with annotations: layout, motion, colors or behavior you want. Ask the agent to expose important unknowns before writing code.

Output: a one-page brief with first-release scope, postponed features, assumptions and success criteria. Avoid designing every future feature in advance.

## 2. Inspect and choose a technical baseline

For existing projects, inspect code, git status, dependencies, current tests and deployment setup first. For new projects, choose the simplest stack that meets the first release. Ask why each dependency is needed. Make sure you can run the app and know how to revert a change.

Output: run/check/build instructions and a working checkpoint. Do not build an elaborate framework for hypothetical future modes.

## 3. Plan vertical milestones

Prefer one complete user journey over many disconnected screens. A game slice might be choose a scope -> answer -> feedback -> finish -> result. Each milestone needs acceptance checks, constraints and a small release boundary.

Output: ordered milestones plus a backlog. Record decisions separately from unresolved questions. Approval of the roadmap alone does not authorize every future change or publication.

## 4. Settle one representative design

For visual work, review one screen with desktop and phone layouts before copying it everywhere. Include hover, pressed, selected, disabled and focus states. Specify what each reference contributes. Do not request a global restyle to fix one control.

Output: an accepted example and a few reusable design rules. A visual prototype may be disposable; say so before it becomes production code.

## 5. Implement one milestone

Ask the agent to inspect relevant callers and follow existing patterns. Set behavior that must remain unchanged. Add appropriate tests; keep scope bounded. If a new requirement appears, decide whether it belongs in this slice or the backlog.

### Where TDD helps

Use tests first for clear business rules: scoring, aliases, save migration, skip behavior and record eligibility. For a reproducible logic bug, first create a regression test that fails for the expected reason, then fix it. Review that the assertion reflects intended behavior, not implementation details.

For layout, animation feel or uncertain product behavior, use a small prototype and visual review. Automated checks can follow once the expected outcome is settled. Do not mock away the bug or weaken a test to make it pass. TDD cannot tell you whether the product requirement itself is right.

## 6. Review in controlled passes

First verify behavior and data safety, then visual/interaction polish. Classify feedback as Bug, Design adjustment or New feature. Supply steps, viewport/device, expected result, actual result and evidence. Avoid sending a changing list of unrelated fixes without a checkpoint.

Output: acceptance results, remaining failures and explicitly unverified behavior. Real-device keyboard/audio/sharing needs real-device evidence.

## 7. Release an accepted checkpoint

Inspect the diff and unrelated changes, run relevant tests/build, inspect a preview and check phone behavior when affected. Commit and publish only to the authorized target. Verify CI, deployment status and a deployed smoke test. Have a rollback plan; do not assume a push succeeded because a local build passed.

Output: commit, actual deployment link, verification summary and known limits.

## 8. Preserve continuity

Update a short context file: current state, decisions, commands, next milestone, known issues and limits. Keep sensitive captures and credentials out of the repository. Start a new chat from this context at a clean milestone instead of pasting the entire old conversation.

## A typical working session

- Choose one outcome and read the current checkpoint.
- Agree on acceptance checks and constraints.
- Let the agent implement and verify the bounded change.
- Personally try the affected flow and review the diff.
- Accept or report a precise failure; commit when ready.
- Update context and choose the next task.
