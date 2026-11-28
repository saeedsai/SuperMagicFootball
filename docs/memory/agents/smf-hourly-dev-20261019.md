# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-28

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams, 2,676 player identities/order/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Parent candidate 0.12.81.420 is promoted to main. Current candidate 0.12.81.421 adds an Agility-aware 120 ms near-goal shot-pressure read.
- Production: `src/modules/ai.js` exports `attackingShotPressureDistance`; `src/modules/engine.js` uses it only for the existing nearest-defender input to `SHOTFEEL.aiFinishingPriority`.
- A high-Agility defender turning into the shooter closes the projected gap more than a low-Agility defender carrying cross-track momentum. Turning away opens the shot window. Only live movement >=75 units/s with meaningful 2D steering is projected; neutral, invalid, slow and legacy states preserve the exact prior gap. The 120 ms lead is capped at 36 units per axis.
- No shot thresholds, 230-unit candidate radius, pass ordering, ball physics, controls, saves, rosters or persistence changed.
- Focused regressions: `tests/ai_finishing_pressure_projection.test.cjs` and actual-GameEngine desktop/simulated-touch `tests/ai_finishing_pressure_browser_qa.py`.

## Next smallest action
Run exact-head Modular QA and Full Regression Census for .421. Verify all four Node and four Chromium shards, especially the deterministic Expert shot-choice scenarios for both teams. Fix only confirmed failures without weakening assertions. Promote only through the existing QA-gated main pipeline after a green exact head; then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- Parent dev/main SHA: `5317b434bd615119057895ddc71216c51c1bcf27`.
- Parent .420 dev Census #46190444040: all preflight, preview, four Node and four Chromium jobs passed; QA-gated promotion succeeded.
- Main .420 Census #46191302319: preflight, preview, all four Node and all four Chromium shards passed; hosted-pages smoke passed.
- Pages deployment #46191296284: successful on exact SHA `5317b434bd615119057895ddc71216c51c1bcf27`.
- Latest REST Actions list inspected. GitHub REST reports `dev.protected=false` and `main.protected=false`; rulesets list is empty and branch-protection read returns 403 to the integration. #87 remains open. #86, #48, #3, #10 and #12 remain open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
