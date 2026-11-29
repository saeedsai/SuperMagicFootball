# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 team and 2,676 player identities/order/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .429 (0.12.81.429) exact-head Modular QA #46218538455 passed; Full Regression Census #46218538453 passed preflight, preview, all four Node shards and all four Chromium shards. Its QA-gated `promote-dev-to-main` job succeeded, advancing both branches to `0c8e73905cd676dba662526b913be5d433979409`.
- Main .429 Pages deployment #46219323309 failed and main Census #46219328877 failed only hosted-pages-smoke: hosted About bytes remained at the previous version after 36 retries. All main Census Node and Chromium shards passed. Do not claim .429 hosted release certification.
- Candidate .430 adds MAGIC-WIND-MUD-CPU-CLOSE-SLIDE-COUNTER-01: nearest ready CPU responder within 64 units uses the existing SHOOT-slide only from dribbleHold >=0.55, ensuring the .48s slide remains active at the one-second resolver. A second ready defender retains JUMP; far/cooldown/failed dispatch keeps JUMP; Rookie late reaction remains no response.
- Mirrored Node and actual-GameEngine desktop/simulated-touch Chromium tests cover Wind/Mud, both teams, 30/60/120 Hz, primary slide, backup JUMP and actual resolver counter.

## Next smallest action
Verify .430 exact-head Modular QA and all four Node/four Chromium Census shards. If green, allow the existing QA-gated main pipeline to promote; then investigate the Pages deployment failure and independently verify a successful main Census, Pages deployment and exact hosted bytes. Fix only confirmed failures without weakening assertions.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- Exact dev/main head before .430: `0c8e73905cd676dba662526b913be5d433979409`; both branch protection flags false.
- .429 Modular QA #46218538455 passed; dev Census #46218538453 passed all four Node and four Chromium shards and its promotion job succeeded.
- Main Pages #46219323309 failed; main Census #46219328877 failed only hosted byte smoke because hosted About remained .428. Main Node/Chromium shards passed.
- #87, #86, #48, #3, #10 and #12 remain open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
