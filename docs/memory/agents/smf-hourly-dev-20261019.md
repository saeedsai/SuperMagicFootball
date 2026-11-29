# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 original teams / 2,676 players and ordering/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .448 adds AI-MIDFIELD-GIVE-AND-GO-ONE-TWO-01: outside the goalmouth window, CPU open-play support passes can start a safe one-two when the existing give-and-go helper finds a clear forward-diagonal return pocket. The original passer's intent is runtime-only; the receiver returns the pass only after the runner arrives and existing return-lane safety passes.
- .447 test-only repair commit `8bfe82ca0f5b0cf5d4b2ffb9ebca71ccb1f42114` fixes the .446 browser fixture by supplying the intended -300 units/s closing marker and live steering. Modular QA #46282833953 passed; Census #46282834139 passed preflight/preview, all four Node shards and browser shards 1–3; browser shard 0 was still running at last observation. No production failure was observed.
- .446's one Census failure was the stationary-marker mismatch in its browser fixture; no production goalkeeper distribution failure was established.

## Next smallest action
Run exact-head Modular QA and Full Regression Census for .448. Verify the new midfield one-two in both teams on actual GameEngine desktop/simulated-touch paths, fix only confirmed failures, and require all four Node and four Chromium shards green before the existing QA-gated main promotion. Then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. Do not modify active graphics and About/UI scopes (#10/#12).

## Evidence
- Current main remains .442 `153de122bb1c5aa4bfb9625002ea332b25f416c7`; latest verified Pages deployment and hosted smoke remain the .442 release.
- Candidate .448 is not promoted or deployed. Main protection is still unresolved; #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
