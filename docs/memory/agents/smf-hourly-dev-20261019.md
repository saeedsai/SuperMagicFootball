# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate **0.12.81.467 — AI-FIRST-TOUCH-OUTLET-FACING-READ-01**. Pressured CPU first-touch outlet selection gives an otherwise-equivalent receiver facing the attacking goal a bounded ±4-point tie-break. A receiver already moving forward at ≥110 units/s overrides stale facing. Spatial/slide safety, next-touch room and control scoring remain dominant.
- Production: src/modules/ai.js, attackingFirstTouchOutlet(). Mirrored Node and actual-GameEngine desktop/simulated-touch browser regressions added.
- The .466 primary-turn Census fixture is corrected from 58 to 70 units so turn-in enters and turn-away stays outside the 44-unit cover radius.
- First .467 QA attempt #46358232228 and Census preflight #46358232119 passed all 3,170 Node tests; Python compileall caught an extra indentation level in the new browser scenario at line 286. Fixed the test fixture only; no production assertion failed.

## Next smallest action
Run fresh exact-head Modular QA and Full Regression Census after the browser indentation repair. Verify all four Node and four Chromium shards, especially first-touch outlet facing and primary pass-lane turn coverage. Fix confirmed failures without weakening acceptance criteria. Promote only through the existing QA-gated main pipeline after a green exact head; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. No unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. No routine LAN/P2P work absent a confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Before .467: dev 7e533b92fc35bd73d402b995019a263784d86ec0; main d2e993472304110243ddaf39b751cb444bcbd627.
- .466 Modular QA #46351899385 passed 3,169 Node tests. .466 Census #46351899322 passed preflight, preview, all four Node shards and browser shards 1–3; browser shard 0 failed the primary-turn fixture only. No .466 promotion.
- .467 initial Node suite: 3,170/3,170 passed; browser Python compile failed on indentation, now repaired. Fresh exact-head gates pending.
- .463 production main Census #46338171839 and Pages deployment #46338163360 passed; hosted smoke verified the five production bytes.
- Render service config: autoDeploy=yes, trigger=commit, branch=dev; latest live deploy still runs 3da2f0c77957706dadc562c5ac7e28f91551a134 (API-triggered 29 Oct). The 30 Nov .467 push has not appeared in Render deploy/event history; #86 remains open.
- GitHub branch-protection endpoint returned 403 to this integration; #87 remains open and no protection claim is made. #48 remains open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
