# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 original teams / 2,676 players and ordering/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .443 adds AI-SUPPORT-RUN-MOMENTUM-ARRIVAL-01: attacking support-run selection gives a bounded tie-break to a runner already moving toward the receiving lane. It uses a 120 ms Agility-limited turn projection, ±24-unit per-axis lead and ±18 score cap, only with complete finite live movement axes, speed ≥75 and meaningful input. Defender pressure, crowding and existing route/dispatch rules remain authoritative.
- Focused Node cases cover both teams/lateral lanes, high-vs-low Agility, blocked-lane priority and neutral/invalid/slow/incomplete fallback. Actual-GameEngine desktop/simulated-touch Chromium drives the selected runner through driveAI, verifies both lanes and both teams, and retains four actions.
- Parent .442 SHA: `153de122bb1c5aa4bfb9625002ea332b25f416c7`. Exact-head Modular QA and four-Node/four-Chromium Census pending.

## Next smallest action
Inspect exact-head Modular QA and Full Regression Census for .443. Fix confirmed gameplay or harness failures without weakening acceptance. If green, allow the existing QA-gated main pipeline to promote, then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. Do not modify active graphics or About/UI scopes (#10/#12).

## Evidence
- Parent dev/main SHA .442: `153de122bb1c5aa4bfb9625002ea332b25f416c7`; both branches were at this exact head before .443.
- Modular QA #46256070969, Full Regression Census #46256070970, Pages deployment #46256960520 and main Census #46256966412 passed on .442; main Census included successful hosted-pages-smoke.
- Open issues include #87, #86, #48, #12, #10 and #3. Branch REST reports dev/main unprotected; #87 is not resolved.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
