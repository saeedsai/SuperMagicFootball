# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 original teams / 2,676 players and ordering/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .449 corrects the midfield one-two's first-pass destination: the opening PASS uses the ordinary support-run receiving point; the separate diagonal return pocket is reserved only for the original passer's runtime intent. The receiver returns only after the runner arrives and existing lane safety passes.
- Candidate .448 Modular QA #46284105356 passed 3,143/3,143 Node tests and Python compileall. Its new integration test checked the receiver id but not the first-pass vector; review found the initial pass was aimed at the return pocket. .449 adds mirrored velocity assertions in Node and actual-GameEngine desktop/simulated-touch browser QA.
- .447 test-only repair commit `8bfe82ca0f5b0cf5d4b2ffb9ebca71ccb1f42114` fixed the .446 stationary-marker browser fixture. .447 Modular QA #46282833953 and Census #46282834139 passed. Main is now .447 at the same SHA; Pages deployment #46283906517 and hosted byte smoke in #46283914359 passed. Main Census remained in progress at last observation.
- .448 Full Regression Census #46284105352 was still running Node shards 0/1 and all four Chromium shards; it is superseded by .449 and is not a release certificate.

## Next smallest action
Run exact-head Modular QA and Full Regression Census for .449. Verify first-pass direction and one-two return behavior for both teams on actual GameEngine desktop/simulated-touch paths. Fix confirmed failures, require all four Node/four Chromium shards green, then allow the existing QA-gated main pipeline to promote. Independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. Do not modify active graphics and About/UI scopes (#10/#12).

## Evidence
- Main exact SHA: `8bfe82ca0f5b0cf5d4b2ffb9ebca71ccb1f42114`, version .446. Dev advances to .449; candidate not promoted or deployed.
- Branch protection remains false for main. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
