# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 team and 2,676 player identities/order/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .434 adds AI-THIRD-MAN-RUN-ARRIVAL-PROJECTION-01 in `src/modules/ai.js`: third-man lane arrival now uses bounded route-aligned live runner velocity and a small Agility-limited turn delay. Fast aligned movement can retain the nominal pocket before a high-Agility marker closes it; neutral/slow movement preserves the previous 420-unit/s baseline.
- Added mirrored Node and actual-GameEngine desktop/simulated-touch Chromium regressions for moving versus stationary arrivals and both attack directions.
- Fixed the .433 Mace browser harness: the selected-human backup fixture had replaced `g.emit` without forwarding to/restoring the original emitter, so the subsequent Mace read resolver assertion could not observe its event. The fixture now wraps the original emitter and restores it after each side.
- Candidate .433 Modular QA #46233059611 passed 3,123/3,123. Census #46233059662 passed preflight, preview, all four Node shards and browser shards 0–2; browser shard 3 failed only the Mace Sweep live-momentum read browser assertion because of that fixture event-capture leak. .433 is not certified or promoted.

## Next smallest action
Verify .434 exact-head Modular QA and all four Node/four Chromium Census shards. Fix only confirmed failures without weakening acceptance. If green, allow the existing QA-gated main pipeline to promote; independently verify main Census, Pages deployment and hosted bytes. Diagnose the .429 Pages deployment failure if the next main deployment also fails.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. Do not modify the active graphics or About/UI scopes (#10/#12).

## Evidence
- Parent dev SHA: `e94855677de5c33f37b0d869e06c12bc58889de6`; main SHA: `0c8e73905cd676dba662526b913be5d433979409`; GitHub protection flags false for both.
- Main .429 Pages #46219323309 failed; main Census #46219328877 failed hosted smoke because hosted About bytes did not match .429. Deployment is not verified.
- Open issues: #87, #86, #48, #3, #10 and #12.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
