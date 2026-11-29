# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 team and 2,676 player identities/order/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .427 (0.12.81.427) feature commit `78765171d4558f9f8e768cf9f9c91fd0ce0dff2a`; fixture correction head `d7cb34e4e35645f04ed5765323508e49e7d24710`. Modular QA #46216956362 passed 3,112/3,112 and Census #46216956314 passed preflight/preview; Node shards 2/3 passed while shards 0/1 and four Chromium shards were still running at last observation. Do not claim .427 Census certified.
- Candidate .428 adds KEEPER-NEUTRAL-MOMENTUM-OUTLET-READ-01 in `src/modules/engine.js`: for neutral-input receivers moving at least 75 units/s, short keeper throws/ground rollouts now use actual 2D movement momentum to assess orientation to the incoming ball before falling back to last face. Live dx/dy remains authoritative; slow/invalid/stationary and point-only targets retain prior fallback.
- Focused mirrored Node score tests and actual-GameEngine desktop/simulated-touch distribution acceptance cover both goal directions, momentum toward/away, live-input precedence and the existing four-action contract.

## Next smallest action
Verify .428 exact-head Modular QA and all four Node/four Chromium Full Regression Census shards. Confirm the keeper chooses the momentum-toward receiver when two outlets have identical safety, while live input, slow/invalid movement, stationary facing and point-only fallback remain unchanged. Fix only confirmed failures without weakening assertions. Promote only through the existing QA-gated main pipeline after a green exact head; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- .426 was promoted to main SHA `daf7c85aa554e9b9b71a7d28efd0d6d799d89084`; Pages deployment #46216280636 and exact hosted-byte smoke passed. Main Census #46216286579 was still running (all four Chromium shards and Node 0/2/3 passed; Node 1 running).
- .427 Modular QA #46216956362 passed 3,112/3,112 on `d7cb34e4e35645f04ed5765323508e49e7d24710`; Full Regression Census #46216956314 was still running after preflight/preview and Node shards 2/3 passed.
- GitHub REST reported dev/main unprotected and no active rulesets; #87 remains open. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
