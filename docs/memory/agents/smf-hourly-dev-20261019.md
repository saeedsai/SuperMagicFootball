# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate **0.12.81.467 — AI-FIRST-TOUCH-OUTLET-FACING-READ-01**. Pressured CPU first-touch outlet selection now gives an otherwise-equivalent receiver facing the attacking goal a bounded ±4-point tie-break. A receiver already moving forward at ≥110 units/s overrides stale facing. Spatial/slide safety, next-touch room and control scoring remain dominant.
- Production: `src/modules/ai.js`, `attackingFirstTouchOutlet()`. Added mirrored helper and actual-GameEngine desktop/simulated-touch browser regressions.
- Also repaired the .466 Census browser fixture: the 58-unit primary offset still left aligned turn-in outside the 44-unit cover radius; 70 units now distinguishes turn-away from turn-into without changing production logic.

## Next smallest action
Verify exact-head .467 Modular QA and Full Regression Census. Inspect all four Node and four Chromium shards, especially first-touch outlet facing and primary pass-lane turn coverage. Fix confirmed failures without weakening acceptance criteria. Promote only through the existing QA-gated main pipeline after a green exact head; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. No unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. No routine LAN/P2P work absent a confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Before .467: dev `7e533b92fc35bd73d402b995019a263784d86ec0`; main `d2e993472304110243ddaf39b751cb444bcbd627`.
- .466 Modular QA #46351899385 passed 3,169 Node tests.
- .466 Full Regression Census #46351899322: preflight, preview, all four Node shards and browser shards 1–3 passed; browser shard 0 failed only the primary-turn fixture in `ai_pass_receiver_cover_browser_qa.py`. The keeper outlet browser regression passed in that shard. No .466 promotion.
- .463 production main Census #46338171839 and Pages deployment #46338163360 passed; hosted smoke verified the five production bytes.
- GitHub branch-protection endpoint returned 403 to this integration; #87 remains open and no protection claim is made. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
