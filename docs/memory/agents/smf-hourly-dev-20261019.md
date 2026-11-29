# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 original teams / 2,676 players and ordering/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .444 adds AI-SUPPORT-COVER-TURN-ARRIVAL-01: when a validated support point exists, defensivePressers projects the second defender's own complete live movement through the existing 120 ms Agility-limited turn. It applies only with finite moveVX/moveVY, speed ≥75 and directional input magnitude ≥0.15; the turn-aware score remains bounded by the existing ±24-unit delta and 0.55 weight. Neutral, invalid, slow and incomplete movement keeps the previous linear projection and cross-track reserve. Primary pressing and support-role geometry remain unchanged.
- Focused Node regressions cover both defending teams, high/low Agility turn-in, neutral and invalid fallback. New actual-GameEngine desktop/simulated-touch Chromium QA drives a targeted ground PASS and checks which defender receives the cover lane, while retaining 223 teams and exactly four actions.
- .443 browser Census failure was a fixture-role mismatch, not a production failure: blocked-upper used two eligible runners, so the tested player received the third-man target while the assertion expected the primary support target. The corrected fixture uses one eligible runner and retains the blocked-lane expectation.

## Next smallest action
Run exact-head Modular QA and Full Regression Census for .444. Fix confirmed code/test failures without weakening assertions. If green, allow the existing QA-gated main pipeline to promote, then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. Do not modify active graphics and About/UI scopes (#10/#12).

## Evidence
- Parent dev SHA .443: `23f90c55bdec17b5e664b9226b1d1f7634c8b58f`; parent main SHA .442: `153de122bb1c5aa4bfb9625002ea332b25f416c7`.
- Modular QA #46261473662 passed 3,136 Node tests.
- Full Regression Census #46261473735: preflight/preview and Node shards passed; browser shard 0 failed only the blocked-upper fixture-role assertion described above. .443 is not certified or promoted.
- Open issues include #87, #86, #48, #12, #10 and #3. Main protection remains unresolved.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
