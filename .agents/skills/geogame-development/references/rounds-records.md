# Rounds and records

Inspect session.ts, typing-round.ts, storage.ts and variants.ts before changing persistence. Preserve existing country saves and key compatibility. New collection records must distinguish subject, interaction, scope, coverage and rules/data version.

Current Skip postpones the prompt, resets streak and permanently flags it for round review. Last unresolved prompt cannot Skip. Name All uses Finish; early Finish cannot earn Best. Unknown/duplicate/out-of-scope typed answers are forgiving. Correct typing auto-submits; manual submission remains useful for feedback.

Current country Restart clears its whole Learned atlas immediately, not Best or unrelated saved rounds; no confirmation dialog. Review does not clear Learned. Planned new collections isolate Learned by subject, so restarting Capitals clears Capitals only. Do not silently apply a global cross-subject wipe.

One clean Best requires a full normal unassisted, mistake-free and skip-free round. Read Best separately from progress validity and test Everything in every mode. Keep timer formatting and pause/resume accounting consistent. Do not assume hint statistics have identical semantics in Find and typing modes.

For new subjects, add meaningful tests for data identity, accepted aliases, eligibility, resumed state and review queues. Avoid tests that only duplicate implementation wording.
