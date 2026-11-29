# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing gameplay, four-action counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and exact ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate **0.12.81.455 — AI-HIDE-BALL-SECOND-RESPONDER-01**. Hide Ball AI no longer lets a nearer turned-away or cooldown-blocked CPU monopolize the response; the nearest grounded, facing, ready CPU teammate can supply the existing PASS poke. An already-active human/CPU poke prevents duplication and selected-human control is preserved.
- Production change: `src/modules/engine.js`, `reactToHideBallTrick`. No new actions, save fields, ball physics, roster or persistence changes.
- Added mirrored Node and actual-GameEngine desktop/simulated-touch Chromium regressions in `magic_hide_ball_ai_counter` for both teams, facing/cooldown fallback and the real resolver.

## Next smallest action
Verify Modular QA and Full Regression Census on the exact .455 dev head. Fix confirmed failures without weakening acceptance. If all exact-head gates pass, let the existing QA-gated main pipeline promote; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. No unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. No routine LAN/P2P work absent a confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- Previous candidate .454 source SHA `3ef1bde0d850ca35edfac966473c7cf6b5ae018e`; latest dev/main head before .455 was `d43e5b4bc1bff027acade0b3edfb8ce6fa7e006b`.
- .454 Modular QA #46306430588 and Full Regression Census #46306430715 passed; all four Node/four Chromium shards and the QA-gated promotion job passed.
- .454 Pages deployment #46307473123 and main Census #46307479933 passed, including all four Node/four Chromium shards and hosted-pages-smoke.
- .455 exact-head Modular QA/Census pending. #3 Android double-tap, #10 graphics seam review, #48 and #86 remain open. #87 remains a real branch-protection issue; do not describe main as protected.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
