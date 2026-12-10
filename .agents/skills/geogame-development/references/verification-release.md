# Verification and release

Start from git status and inspect changed files. Run targeted checks during implementation, then `npm test` and `npm run build` for gameplay changes. Documentation-only work needs link/path and skill validation; a baseline build can establish the handoff state without claiming UI changes were tested.

For UI/gameplay verify setup -> play -> feedback -> hint/skip or Finish -> pause/resume -> result -> review/replay -> export. Check narrow phone, short viewport, keyboard-open typing, desktop 150% zoom, reduced motion and mute. Real phone keyboard/audio/native sharing require real-device evidence; browser emulation does not prove them.

Save result image exports only the postcard, not sidebar or surrounding proof sheet. Prepare the image before a phone share gesture; test direct download fallback and user cancellation without an unwanted download. Keep object URLs alive long enough for mobile saving.

Before authorized release, inspect diff, preserve unrelated work and edited sprites, update docs/credits and avoid committing private captures or secrets. Main normally triggers Vercel production; inspect GitHub CI and deployment status, then smoke-test the deployed URL. A local successful build is not proof of a successful production deploy. Never force-push main. If deployment access is unavailable, state that limit and give the actual known URL rather than inventing a preview link.

Use [QA](../../../../docs/QA.md), [development](../../../../docs/development.md) and [credits](../../../../CREDITS.md) as maintained companion documents.
