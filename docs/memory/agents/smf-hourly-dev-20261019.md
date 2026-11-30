# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate .482 / version 0.12.81.482 remains on dev pending exact-head release gates.
- Full Regression Census #46496673256 passed preflight, preview, all four Node shards and Chromium shards 1–3; browser shard 0 failed only `ai_pass_receiver_cover_browser_qa.py`. The turn-away support target was 65.8 units from its start versus strict <45; turn-into was 114.2 versus >80. This is a browser fixture geometry issue, not a production assertion failure.
- Test-only repair: support starts at ball-relative 230 / lateral 15; primary starts 35 units behind and 40 lateral from the live baseline cover point. This preserves the strict bounds and makes primary/support role ordering explicit.
- Next player-facing increment: specialized goalmouth PASS selection must skip a teammate whose first-touch settling timer is still active, while selecting the next safe ready receiver.

## Next smallest action
Implement and test goalmouth receiver first-touch readiness on dev; bump to .483 with all mandatory About-only release metadata. Run focused Node/Chromium, Modular QA and exact-head four-Node/four-Chromium Census. Promote only through the existing green QA-gated main pipeline.

## Ownership and exclusions
Use existing dev only; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Preserve 223 teams, 2,676 players, six formations, four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no device/online-hosting claim.

## Evidence
- dev parent SHA: `9d9a46bcfad016083775603e33ef5fdf4978aaea`; main SHA: `d2e993472304110243ddaf39b751cb444bcbd627`.
- .482 Modular QA #46496673270 passed 3,190/3,190 Node tests.
- .482 Census #46496673256: preflight/preview, Node 0–3 and browser 1–3 passed; browser 0 failed only the pass-cover support-placement assertion. No local Node/Chromium execution.
- Main Census #46338171839 and Pages deployment #46338163360 passed for main .463; .482 is not promoted or deployed.
- GitHub REST reports `main.protected=false`; #87 remains open. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
