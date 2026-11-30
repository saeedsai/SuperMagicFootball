# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing gameplay, four-action counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and exact ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate **0.12.81.464 — AI-PASS-LANE-PRIMARY-TURN-COVER-01**. The second-defender pass-lane cover now respects the primary defender's bounded live Agility turn. A primary turning away no longer falsely suppresses receiver-lane cover; a primary turning into the lane still prevents duplicate marking. The 75-unit/s, 0.15 steering and complete-axis gate preserves the old linear fallback for neutral/slow/legacy movement.
- Production: `src/modules/ai.js`, `defensivePassLaneCoveredByPrimary()`. Focused Node and actual-GameEngine desktop/simulated-touch Chromium regressions added to `tests/ai_pass_receiver_cover.test.cjs` and `tests/ai_pass_receiver_cover_browser_qa.py`.
- Feature commit: current candidate commit is recorded in Git history; exact SHA is in the development run report. Exact-head QA/Census pending.

## Next smallest action
Run Modular Game Dev QA and Full Regression Census on the exact current dev head. Verify both defensive directions, primary turn-away versus turn-into, legacy/slow fallback, second-defender lane assignment and primary ball pressure in Node and desktop/simulated-touch Chromium. Fix confirmed failures, then allow only a green exact head through the existing QA-gated main pipeline. Independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. No unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. No routine LAN/P2P work absent a confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Before .464: dev/main `d2e993472304110243ddaf39b751cb444bcbd627`, candidate .463.
- .463 Modular QA #46336949982 passed 3,166 Node tests; .463 Census #46336949979 completed successfully.
- Main Census #46338171839 passed preflight, preview, all four Node shards, all four Chromium shards and hosted-pages-smoke. Pages deployment #46338163360 succeeded on the same .463 SHA.
- GitHub branch listing reports `dev.protected=false` and `main.protected=false`; #87 remains open. #86 Render commit-trigger drift and #48 physical two-phone acceptance remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
