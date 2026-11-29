# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 team and 2,676 player identities/order/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .430 (.12.81.430) exact-head Modular QA #46224140133 passed; Full Regression Census #46224140145 passed preflight, preview, all four Node shards and browser shards 0/1. Browser shard 2 failed the new Wind/Mud resolver fixture because the slide physically stunned the caster before the isolated resolver call; shard 3 had the same immediate-contact issue in the Mace resolver fixture plus an older Wind perception fixture that still expected JUMP at a .50-second hold. No production failure was established in those reports.
- Candidate .431 adds MACE-SWEEP-SELECTED-HUMAN-CPU-BACKUP-SLIDE-01: when the selected human is the named Mace target but has not read/jumped/slid/dashed, the nearest ready CPU teammate within 64 units and facing the caster may start one difficulty-delayed SHOOT-slide to physically interrupt the caster. The human retains control/possession; no target reassignment, save field or new action.
- Resolver-isolation browser fixtures now make the caster invulnerable only during the resolver assertion so the active slide can be observed by the resolver; a separate actual-GameEngine backup scenario verifies the real physical slide collision interrupts the caster. The legacy Wind perception fixture now uses .56-second hold and accepts existing JUMP or SHOOT-slide.

## Next smallest action
Verify .431 exact-head Modular QA and all four Node/four Chromium Census shards. Fix only confirmed failures without weakening assertions. If green, allow the existing QA-gated main pipeline to promote; independently verify main Census, Pages deployment and exact hosted bytes. Diagnose the .429 Pages deployment failure if the new deployment also fails.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- Exact pre-run dev SHA: `e3a4291b93a4002462de5e43f9b4682c7ce8435f`; main SHA: `0c8e73905cd676dba662526b913be5d433979409`; both GitHub branch protection flags false.
- .430 Modular QA #46224140133 passed; .430 Census #46224140145 failed only browser shards 2/3. All four Node shards and preview passed.
- .429 Pages #46219323309 failed; main Census #46219328877 failed hosted smoke because hosted About remained .429. #87, #86, #48, #12, #10 and #3 remain open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
