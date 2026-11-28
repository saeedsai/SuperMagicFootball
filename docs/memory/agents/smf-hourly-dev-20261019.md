# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-28

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams, 2,676 player identities/order/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .421 (0.12.81.421) passed the exact-head full Census and was promoted to main on `f2572bf95aef09c96f38d83b01f648dfb7d54689`.
- Candidate .422 adds AI-SHOT-LANE-COVERAGE-PRESSURE-01. New `attackingShotLanePressureDistance` evaluates the same seven goalmouth targets as the real shooter. It projects live outfield blockers through the existing 120 ms Agility-limited turn and applies extra finishing pressure only when every lane has two blockers within 85 units or one tight blocker within 40 units; one central marker leaves viable far-post lanes open.
- `driveAI` combines that lane pressure with .421's nearest-defender pressure; a genuinely open lane preserves the previous pressure, while a fully covered goalmouth makes the CPU more willing to retain possession or pass. Actual shot aim scoring, keeper read, 230-unit immediate-pressure radius, accuracy/randomness, four actions, saves, rosters, persistence and offline play remain unchanged.
- Focused regressions: `tests/ai_finishing_pressure_projection.test.cjs` and actual-GameEngine desktop/simulated-touch `tests/ai_finishing_pressure_browser_qa.py`.

## Next smallest action
Run exact-head Modular QA and Full Regression Census on .422. Verify all four Node and four Chromium shards, especially open-versus-covered goalmouth decisions for both teams in desktop and simulated-touch browsers. Fix only confirmed failures without weakening assertions. Promote only through the existing QA-gated main pipeline after a green exact head; then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- .421 dev Full Regression Census #46196229791 passed preflight, preview, all four Node and all four Chromium shards; Modular QA #46196229766 passed 3,103/3,103.
- QA-gated promotion advanced main to `f2572bf95aef09c96f38d83b01f648dfb7d54689`. Main Census #46197338925 passed preflight, all four Node and four Chromium shards plus hosted-pages smoke; Pages deployment #46197332670 succeeded.
- GitHub REST reports `dev.protected=false` and `main.protected=false`; rulesets list is empty and branch-protection read returns 403 to the integration. #87 remains open. #86, #48, #3, #10 and #12 remain open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
