# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate **0.12.81.466 — AI-KEEPER-OUTLET-RECOVERY-AWARENESS-01**. Keeper outlet lane safety now ignores opponents in active hurt, shotDown/shotGetUp and shot-impact pending/rise recovery. Active idle defenders and live sliding challengers still block short throws/rolls.
- Production: `src/modules/ai.js`, `keeperOutletLane()`. Focused mirrored Node and actual-GameEngine desktop/simulated-touch browser regressions added.
- .465 Modular QA #46346498805 passed 3,168 Node tests. Full Census #46346498744 failed only browser shard 0: the .464 turn-in fixture's primary projection remained 45.06 units from the lane point, just outside the 44-unit cover radius. Calibrated its start offset from 62 to 58; no production .464 failure established.
- .466 also fixes that confirmed fixture boundary while adding the independent keeper gameplay improvement.

## Next smallest action
Run exact-head Modular QA and Full Regression Census. Verify all four Node and Chromium shards, especially keeper recovery-aware distribution and the .464 primary turn-away/turn-into browser regression. Fix confirmed failures without weakening acceptance criteria. Promote only through the existing QA-gated main pipeline after a green exact head; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. No unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. No routine LAN/P2P work absent a confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Before .466: dev `b900f1f73b73b0c27e204db8cef3d85d7b9b1ccf`; main `d2e993472304110243ddaf39b751cb444bcbd627`.
- .465 Modular QA #46346498805: 3,168/3,168 Node tests passed; Python compilation and data checks passed.
- .465 Census #46346498744: preflight, preview, all four Node shards and browser shards 1–3 passed; browser shard 0 failed the 45.06/44-unit fixture boundary. No .465 promotion.
- .463 production main Census #46338171839 and Pages #46338163360 passed; hosted smoke verified the five production bytes.
- GitHub branch-protection endpoint is unavailable to this integration (403); #87 remains open and no protection claim is made. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
