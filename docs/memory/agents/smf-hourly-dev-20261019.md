# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 original teams / 2,676 players and ordering/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .446 adds KEEPER-RELEASE-REACH-PRESSURE-01: a keeper only abandons a safe short outlet for an immediate long clearance when an active grounded opponent is projected within 112 units during the 180 ms release window. The projection uses the existing Agility-limited turn when complete movement and meaningful steering are present; neutral/invalid/legacy paths remain linear.
- .446 also repairs two observed .445 Census test blockers: counterpress expiry now compares the expired ordinary-cover displacement against the fresh trap with a 40-unit margin (observed ordinary cover was 69.52 units); support-run browser QA uses a JavaScript comment inside its evaluated JavaScript instead of a Python `#`.
- Added mirrored helper tests and actual-GameEngine desktop/simulated-touch keeper distribution acceptance for both goal directions, including stationary, closing and retreating challengers.

## Next smallest action
Run exact-head Modular QA and Full Regression Census for .446. Fix only confirmed failures; require all four Node and four Chromium shards green before the existing QA-gated main promotion. Then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. Do not modify active graphics and About/UI scopes (#10/#12).

## Evidence
- Parent dev SHA .445: `0ca5de328591d355787d120cdf89b26e02bba12e`; main SHA .442: `153de122bb1c5aa4bfb9625002ea332b25f416c7`.
- Modular QA #46277185003 passed at .445. Full Regression Census #46277184781 failed only browser shard 1 (embedded JavaScript syntax error) and browser shard 3 (69.52 versus >70 test boundary); preflight, preview, all four Node shards and browser shards 0/2 passed.
- Candidate .446 exact-head CI, browser QA, promotion and deployment are pending.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
