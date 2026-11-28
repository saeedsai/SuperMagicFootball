# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-28

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams, 2,676 player identities/order/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Parent candidate .420 is promoted to main. Candidate .421 adds an Agility-aware 120 ms near-goal CPU shot-pressure read.
- Production: `src/modules/ai.js` exports `attackingShotPressureDistance`; `src/modules/engine.js` uses it only for the existing nearest-defender input to `SHOTFEEL.aiFinishingPriority`.
- Only grounded outfield defenders in ordinary locomotion with movement >=75 units/s and meaningful 2D steering are projected through the existing Agility turn model, capped at 36 units per axis. High-Agility turn-in closes pressure more than low-Agility cross-track momentum; turn-away opens the shot window.
- Goalkeepers, downed/airborne players, slides, jumps and recovery actions retain current-distance pressure. Neutral, invalid, slow and legacy movement also retain the exact previous gap.
- No shot thresholds, 230-unit candidate radius, pass ordering, ball physics, controls, saves, rosters or persistence changed. Service-worker cache suffix rotated to v2 for this runtime correction.
- Focused regressions: `tests/ai_finishing_pressure_projection.test.cjs` and actual-GameEngine desktop/simulated-touch `tests/ai_finishing_pressure_browser_qa.py`.

## Next smallest action
The prior .421 head passed Modular QA 3,102/3,102 and Census preflight/preview; its full Census is now superseded by this grounded-outfield correction. Run fresh exact-head Modular QA and Full Regression Census. Verify all four Node and four Chromium shards, especially deterministic Expert shot-choice and locked-state fallback cases. Fix only confirmed failures without weakening assertions. Promote only through the existing QA-gated main pipeline after a green exact head; then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- Parent before .421: `5317b434bd615119057895ddc71216c51c1bcf27`; first .421 commit: `5f5c1303cebc1efb21a8fa20b4ee4f286e8dcd17`.
- First .421 Modular QA #46195945177 passed 3,102/3,102, including all four new focused Node assertions; Census preflight and preview passed, Node shards 2/3 passed, remaining Node/Chromium shards were running when the locked-state review found the keeper/locked-action projection edge.
- Parent .420 dev Census #46190444040 passed all four Node and four Chromium jobs and promoted; main .420 Census #46191302319 passed all shards and hosted-pages smoke; Pages deployment #46191296284 succeeded.
- GitHub REST reports `dev.protected=false` and `main.protected=false`; rulesets list is empty and branch-protection read returns 403 to the integration. #87 remains open. #86, #48, #3, #10 and #12 remain open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
