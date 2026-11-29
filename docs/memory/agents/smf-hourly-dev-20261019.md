# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams, 2,676 player identities/order/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .422 (0.12.81.422) passed exact-head Modular QA and all four Node/four Chromium Census shards, then was promoted to main on `e719fffe7a1c65574850d087c0f868101421fc63`. Main Census #46201189770 and Pages deployment #46201183832 passed; hosted-pages smoke passed.
- Candidate .423 adds KEEPER-PARRY-TEAMMATE-OUTLET-01. The existing goalkeeper parry still selects the safer corridor against active opponents first. When both sides are within 24 units of equal clearance, it may prefer a ready grounded teammate within 170 units of the projected second-ball pocket, only when that teammate is at least 45 units closer than support on the selected side.
- Teammate movement is projected for 0.42 seconds through the existing Agility-limited turn and capped at ±150 units per axis. The forward eligibility band is 35–420 units. No reachable teammate preserves the shot-angle fallback. Catch/parry thresholds, ball velocity, rebound metadata, dive recovery, four actions, saves, rosters, persistence and offline play are unchanged.
- Focused regressions: `tests/keeper_parry_lane.test.cjs` and actual-GameEngine desktop/simulated-touch `tests/keeper_parry_lane_browser_qa.py`.
- First exact-head Census #46205043995 passed fixture build, all **3,108 Node tests** and roster contracts, then failed Python compilation because the new browser assertion used JavaScript `assert.equal` syntax. Corrected it to native Python `assert`; no production code or acceptance condition changed. Fresh exact-head gates are required.

## Next smallest action
Run exact-head Modular QA and Full Regression Census after the browser-test syntax correction. Confirm both the outlet preference and safety-over-outlet scenarios execute in desktop and simulated-touch Chromium. Verify all four Node and four Chromium shards, especially both goal directions, outlet preference and safety-over-outlet priority in actual desktop/touch gameplay. Fix only confirmed failures without weakening assertions. Promote only through the existing QA-gated main pipeline after a green exact head; then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- .422 Modular QA #46200291049 passed; Full Regression Census #46200291069 passed preflight, preview, all four Node and all four Chromium shards, and QA-gated promotion succeeded.
- Main .422 Census #46201189770 passed preflight, preview, all four Node and all four Chromium shards plus hosted-pages smoke; Pages deployment #46201183832 succeeded.
- Candidate .423 focused Node/Chromium execution is not yet observed; exact-head CI is pending.
- GitHub REST reports `dev.protected=false` and `main.protected=false`; #87 remains open. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
