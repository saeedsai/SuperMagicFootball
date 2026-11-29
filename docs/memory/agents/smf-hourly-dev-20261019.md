# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 original teams / 2,676 players and ordering/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .451 adds AI-GIVE-AND-GO-PASS-FLIGHT-RUN-01: the original CPU passer starts its reserved return run while the opening midfield PASS is travelling, rather than waiting for the receiver to control it. Existing runtime-only intent, receiver arrival, defender/teammate/corridor checks and interception/expiry cancellation remain authoritative.
- .450 Full Regression Census #46286510377 passed preflight, preview and all four Node shards; browser shard 3 exposed two fixture defects. The finishing test leaked a stubbed `g.shoot` into the first-touch scenario; the support test measured the return pocket against the carrier instead of the receiver. Both are corrected without weakening assertions.
- Modular QA #46286510391 passed on the preceding exact head. .451 requires fresh exact-head Modular QA and all eight Census shards.

## Next smallest action
Verify .451 exact-head Modular QA and Full Regression Census. Fix confirmed failures without weakening acceptance criteria. If exact dev is green, let the existing QA-gated main pipeline promote it; independently verify main Census, Pages deployment and hosted bytes. Then move to the next unfinished player-facing item.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. Do not modify active graphics and About/UI scopes (#10/#12).

## Evidence
- Current dev head before .451: `4d18b2d98cea24ea5473b61fa0d788bdab369076`.
- Main prior release head: `8bfe82ca0f5b0cf5d4b2ffb9ebca71ccb1f42114`; its Pages deployment and hosted smoke passed.
- GitHub REST reports both `dev.protected=false` and `main.protected=false`; #87 remains open.
- Physical two-phone acceptance #48 remains open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
