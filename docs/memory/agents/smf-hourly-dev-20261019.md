# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 original teams / 2,676 players and ordering/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .442 adds AI-GIVE-AND-GO-DEFENDER-TURN-COVER-01: the second defender's give-and-go screen now projects the carrier's 80 ms start and reserved runner's 100 ms arrival through the existing bounded Agility turn when live steering is meaningful. Existing ±18/±22-unit per-axis caps, lane gates and cover midpoint remain; neutral, invalid, slow and incomplete movement keeps exact linear fallback.
- Focused Node cases cover both defending directions, high/low carrier turns, high/low runner turns and invalid-steering fallback. A new actual-GameEngine desktop/simulated-touch browser regression drives the second defender through driveAI and compares the high/low carrier-turn cover point.
- Parent dev/main SHA .441: `246a3961232c268e4fd592f66fd25defc42a7e90`. Modular QA #46252099209 passed; Full Regression Census #46252099225 passed preflight, preview, all four Node and all four Chromium shards. QA-gated promotion completed; Pages deployment #46253147725 succeeded; main Census #46253153053 passed all four Node/four Chromium shards and hosted-pages-smoke verified exact main bytes.

## Next smallest action
Run exact-head Modular QA and the full four-Node/four-Chromium Census for .442. Fix confirmed failures without weakening acceptance. If green, let the existing QA-gated main pipeline promote, then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. Do not modify active graphics or About/UI scopes (#10/#12).

## Evidence
- Parent dev/main SHA .441: `246a3961232c268e4fd592f66fd25defc42a7e90`; candidate .442 awaits exact-head CI.
- GitHub REST open issues include #87, #86, #48, #12, #10 and #3. Main protection API remains unavailable to this integration (403); #87 is not claimed resolved.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
