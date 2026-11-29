# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing gameplay, four-action counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and exact ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate **0.12.81.454 — AI-FIRST-TOUCH-ONE-TOUCH-OUTLET-01**. A CPU receiver may release a safe support PASS in the final 80 ms of a pressured low-pass first-touch window when no validated give-and-go return exists. Existing shot/return priority, lane/slide/next-touch safety and Passing/tactic chance remain; early, blocked and selected-human cases retain control.
- Production commit: `3ef1bde0d850ca35edfac966473c7cf6b5ae018e`. Reused `attackingFirstTouchOutlet` with a final-80-ms-only mode; no new state/save fields or controls.
- Added mirrored actual-GameEngine Node and desktop/simulated-touch Chromium regressions in `ai_first_touch_retain_possession` for both directions, safe/blocked/early and selected-human cases.

## Next smallest action
Verify Modular QA and Full Regression Census on the exact current dev head after this checkpoint update. Fix confirmed failures without weakening acceptance. If all exact-head gates pass, let the existing QA-gated main pipeline promote .454; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. No unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. No routine LAN/P2P work absent a confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- Previous candidate .453 exact dev SHA `e8a097b6122bbbcc163af0ac6e3fbd03139561c2`; Modular QA #46300005808 and Full Regression Census #46300005856 passed, including all four Node and four Chromium shards; QA-gated promotion job passed.
- Previous .453 main Census #46300976404 passed preflight, all four Node/four Chromium shards, preview and hosted-pages-smoke. Pages deployment #46300969278 succeeded.
- Candidate .454 source SHA `3ef1bde0d850ca35edfac966473c7cf6b5ae018e`; exact-head Modular QA/Census pending.
- #3 Android double-tap, #10 graphics seam review, #48 and #86 remain open. #87 remains a real branch-protection issue; do not describe main as protected.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
