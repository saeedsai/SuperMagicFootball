# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 team and 2,676 player identities/order/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .431 (.12.81.431) is on dev. Modular QA #46228491927 passed; Full Regression Census #46228491893 passed preflight, preview and all four Node shards but browser shard 3 failed only because the Mace browser test used JavaScript `.length` on a Python list. The confirmed harness defect is corrected in candidate .432; no production failure was established.
- Candidate .432 adds MAGIC-WIND-MUD-SELECTED-HUMAN-CPU-BACKUP-SLIDE-01: when the selected human is the nearest readable marker and has not already countered, the second CPU responder within 64 units may use the existing SHOOT-slide after difficulty reaction and at/after .55 seconds. The human retains control; already-countering human, far/cooldown/failed-dispatch cases retain JUMP; the third responder remains outside the two-defender budget.
- Added mirrored Node and actual-GameEngine desktop/simulated-touch Chromium coverage for both tricks, both defending sides, 30/60/120 Hz, reaction profiles, possession and human/third-responder authority.

## Next smallest action
Verify candidate .432 exact-head Modular QA and all four Node/four Chromium Census shards. Fix only confirmed failures without weakening assertions. If green, allow the existing QA-gated main pipeline to promote; independently verify main Census, Pages deployment and hosted bytes. Diagnose the .429 Pages deployment failure if the new deployment also fails.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- Pre-candidate dev SHA: `ec816eca9ab0623b1385eb6ef448939d7f3d0236`; main SHA: `0c8e73905cd676dba662526b913be5d433979409`; both GitHub branch protection flags false.
- .431 Modular QA #46228491927 passed; .431 Census #46228491893 failed only the Mace browser script's Python list assertion after all four Node shards and preview passed.
- Main .429 Pages #46219323309 failed; main Census #46219328877 failed hosted smoke because hosted About remained .429. #87, #86, #48, #12, #10 and #3 remain open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
