# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing gameplay, four-action counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and exact ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate **0.12.81.465 — AI-SUPPORT-RUN-RECOVERY-ELIGIBILITY-01**. CPU support-run selection now skips outfield players still in hurt/slide or shot-down/get-up recovery after stun/impact timers clear; recovering defenders no longer falsely block support lanes. Existing support scoring, turn model and no-run fallback remain.
- Production: `src/modules/ai.js`, `attackingSupportRun()`. Focused mirrored Node regression added to `tests/ai_attacking_support_run.test.cjs`.
- The .464 Census failure was a browser fixture boundary: its turn-away primary remained within the 44-unit radius. The actual-GameEngine fixture now uses a calibrated 62-unit offset; production .464 logic is unchanged.
- Exact .465 dev SHA is in the development run report; no main promotion is claimed.

## Next smallest action
Run exact-head Modular QA and Full Regression Census. Verify the four Node and four Chromium shards, especially support-run recovery eligibility and primary turn-away/turn-into lane cover. Fix confirmed failures without weakening acceptance criteria. Only a green exact head may proceed through the existing QA-gated main pipeline. Independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. No unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. No routine LAN/P2P work absent a confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Before .465: dev `a5a423befc9c0931ebfefd3ace56733c60c3edd5`, main `d2e993472304110243ddaf39b751cb444bcbd627`.
- .464 Modular QA #46342478858 passed 3,167 Node tests. Full Regression Census #46342478901 passed preflight, preview, all four Node shards and browser shards 1–3; browser shard 0 failed only the calibrated primary-turn fixture, now corrected.
- .463 production main Census #46338171839 and Pages deployment #46338163360 passed; hosted-pages-smoke verified the exact five production bytes.
- GitHub REST reports `dev.protected=false` and `main.protected=false`; #87 remains open. #86 Render commit-trigger drift and #48 physical two-phone acceptance remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
