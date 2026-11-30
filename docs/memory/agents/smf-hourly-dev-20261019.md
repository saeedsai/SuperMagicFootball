# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate **0.12.81.468 — MAGIC-ACTION-COUNTER-READ-CUE-01**. Every resolver-confirmed active action counter now shows the existing reduced-flash-safe READ! ring/label for 0.48 seconds. Selected-human defenders receive feedback without an AI timer; CPU counterers retain the existing 0.42-second movement-only follow-through.
- Production: `src/modules/engine.js`, `tryMagicTrick()`, existing `addActionCounterpress` responder registration. No new controls, persistent fields, animation system or save schema.
- Focused mirrored Node and actual-GameEngine desktop/simulated-touch browser regressions assert cue timing for both teams, all current action-counter families, selected-human control, and no cue for idle/off-lane/invalid responses.
- Repaired the .467 pass-cover browser fixture: the primary is ahead of the ball and must turn toward `-dir` (the ball-side cover point), not toward the attacking goal. The 62-unit offset keeps perpendicular turn-away outside the unchanged 44-unit radius.

## Next smallest action
Run exact-head .468 Modular QA and Full Regression Census. Inspect all four Node and four Chromium shards, especially action-counter cue rendering/state and the corrected primary-turn cover fixture. Fix confirmed failures without weakening acceptance criteria. Promote only through the existing QA-gated main pipeline after a green exact head; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. No unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. No routine LAN/P2P work absent a confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Before .468: dev `91bdae0544055e5ac91cfdf93a3e299fe2db311c`; main `d2e993472304110243ddaf39b751cb444bcbd627`.
- .467 Modular QA #46358542398 succeeded; its earlier Node run reported 3,170/3,170 passing.
- .467 Full Regression Census #46358542379 failed only browser shard 0 in `ai_pass_receiver_cover_browser_qa.py`; preflight, preview, all four Node shards and browser shards 1–3 passed. Fixture direction was wrong; corrected on .468. No .467 promotion.
- Main .463 Census #46338171839 and Pages deployment #46338163360 passed; hosted smoke verified the deployed production bytes.
- GitHub REST reports `main.protected=false`; #87 remains open. Render drift #86 and physical two-phone acceptance #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
