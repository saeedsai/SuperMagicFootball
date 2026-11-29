# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing gameplay, four-action counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and exact ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate **0.12.81.455 — AI-HIDE-BALL-SECOND-RESPONDER-01**. Hide Ball AI now chooses the nearest grounded, facing CPU teammate who can complete the existing PASS poke by the end of the reaction window. A closer turned-away or cooldown-blocked CPU no longer blocks a second responder; active human/CPU counters still prevent duplication and human control is preserved.
- Production change: `src/modules/engine.js`, `reactToHideBallTrick`. No new actions, save fields, ball physics, roster or persistence changes.
- Added mirrored Node and actual-GameEngine desktop/simulated-touch Chromium regressions in `magic_hide_ball_ai_counter`.
- First .455 Census preflight exposed one stale mirrored test fixture: its “not nearest” case placed the nearer defender on the wrong side for team 1, so the farther CPU correctly became the nearest counter-capable marker. Corrected the fixture to keep the nearer marker facing the carrier in both directions. No production failure was observed.

## Next smallest action
Rerun Modular QA and Full Regression Census on the corrected exact dev head. Fix any further confirmed failures without weakening acceptance. Promote only through the existing QA-gated main pipeline after all exact-head gates pass; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. No unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. No routine LAN/P2P work absent a confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- Previous candidate .454 source SHA `3ef1bde0d850ca35edfac966473c7cf6b5ae018e`; its Modular QA #46306430588 and Full Regression Census #46306430715 passed all four Node/four Chromium shards. Pages #46307473123 and main Census #46307479933 passed, including hosted-pages-smoke.
- .455 feature commit: `064b7b9ade330fe8d04efdd235449a6be977cd08`; first Census #46311621338 preflight failed at Node contracts (3,152/3,153 passed). Corrected fixture follow-up is pending.
- #3 Android double-tap, #10 graphics seam review, #48 and #86 remain open. #87 remains a real branch-protection issue; do not describe main as protected.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
