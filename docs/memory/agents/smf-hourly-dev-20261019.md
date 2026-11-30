# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.483 — AI-GOALMOUTH-PASS-FIRST-TOUCH-READINESS-01: CPU goalmouth square-pass selection skips teammates whose first-touch settling timer is active or invalid; it selects a safe ready alternative and restores the original receiver when the timer clears. Human-directed PASS is unchanged.
- The .482 Census failure was isolated to the primary pass-cover browser fixture, not production AI. Test-only repair c38b58e8b21a82c828e1bd830ade054efd52beb8 moves support start to ball-relative 230/lateral 15 and the primary to 35 behind/40 lateral; strict <45 and >80 assertions remain.
- Focused Node and actual-GameEngine desktop/simulated-touch Chromium regressions cover mirrored ready-alternative selection, live PASS dispatch and timer-clear recovery.

## Next smallest action
Verify exact .483 Modular QA and all four Node/four Chromium Full Regression Census shards. Fix only confirmed failures without weakening acceptance. Promote only a fully green exact dev head through the existing QA-gated main pipeline; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Use existing dev only; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Preserve 223 teams, 2,676 players, six formations, four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no device/online-hosting claim.

## Evidence
- Parent dev SHA: `c38b58e8b21a82c828e1bd830ade054efd52beb8`; main SHA: `d2e993472304110243ddaf39b751cb444bcbd627`.
- .482 Modular QA #46496673270 passed 3,190/3,190 Node tests. Census #46496673256 passed preflight, preview, all four Node shards and browser shards 1–3; browser shard 0 failed only the pass-cover support-placement assertion. No local Node/Chromium execution.
- Main Census #46338171839 and Pages deployment #46338163360 passed for main .463; candidate .483 is not promoted or deployed.
- GitHub REST reports `main.protected=false`; #87 remains open. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
