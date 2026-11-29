# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing gameplay, four-action counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and exact ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate **0.12.81.459 — AI-SPIN-SAND-GROUNDED-RESPONDER-01**. During Spin Bump/Sand Trap windups, CPU selection now skips a nearest defender airborne without an active JUMP counter and hands the existing JUMP response to the nearest eligible grounded teammate inside 82 units. An airborne JUMP and grounded SHOOT-slide still suppress duplicate responses. Selected-human control, reaction timing, resolver, possession, four actions and offline play are unchanged.
- Production source: `src/modules/engine.js`. Focused Node: `tests/magic_spin_sand_ai_counter.test.cjs`. Actual-GameEngine desktop/simulated-touch QA: `tests/magic_spin_sand_human_backup_browser_qa.py`.
- Baseline .458 is certified and promoted: dev Census #46317150384 passed preflight, preview, all four Node shards and all four Chromium shards; QA-gated promotion succeeded. Main Census #46318169181 passed all shards and hosted-pages-smoke; Pages deployment #46318161024 succeeded. Baseline dev/main SHA: `47dcfd29fa9316277ae88b1cbd49172763afbe2d`.

## Next smallest action
Run Modular QA and Full Regression Census on the exact .459 dev head. Verify the non-counter-airborne handoff on desktop and simulated touch, plus all existing Spin Bump/Sand Trap active-JUMP/slide, selected-human, resolver and four-action cases. Fix confirmed failures. Promote only through the existing QA-gated main pipeline; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. No unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. No routine LAN/P2P work absent a confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- GitHub REST currently reports `dev.protected=false` and `main.protected=false`; #87 remains open.
- Open product/acceptance issues include #3 Android double-tap, #10 existing-player graphics, #12 deployed About revision and #48 physical two-phone acceptance. #86 Render commit-trigger drift remains open.
- .459 release/deployment is pending exact-head gates; no hosted or physical-device claim is made.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
