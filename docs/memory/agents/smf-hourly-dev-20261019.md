# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.484 — KEEPER-CROSS-FIRST-TOUCH-READINESS-01: high- and low-cross claim logic now ignores grounded or airborne challengers still settling a previous touch. An unavailable named receiver falls back to the conservative unassigned-cross envelope; a ready alternate challenger still wins. Existing catch, flight, reach and arrival checks are unchanged.
- QA-only commit 03b9f725d8e86024a9b741de9c30328f0bf29b90 repairs two confirmed .483 browser fixtures: pass-cover now compares against its live ordinary baseline, and online-account QA no longer waits twice for the same held loading state.
- Candidate .484 includes mirrored Node and actual-GameEngine desktop/simulated-touch browser regressions for both goal directions and both cross heights.

## Next smallest action
Verify exact .484 Modular QA and all four Node/four Chromium Full Regression Census shards. Fix only confirmed failures without weakening acceptance. Promote only a fully green exact dev head through the existing QA-gated main pipeline; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Use existing dev only; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Preserve 223 teams, 2,676 players, six formations, four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no device/online-hosting claim.

## Evidence
- Parent candidate .483 SHA: ecc345be4ab6c142f1c7ada42994e67babd89943; QA-only repair commit: 03b9f725d8e86024a9b741de9c30328f0bf29b90; main SHA: d2e993472304110243ddaf39b751cb444bcbd627.
- .483 Modular QA #46502649776 passed 3,191/3,191 Node tests. Census #46502649802 passed preflight, preview and all four Node shards; browser shards 1/3 passed, browser 0 failed the pass-cover baseline fixture, and browser 2 failed the duplicated online-account loading wait. .483 is not certified.
- Main Census #46338171839 and Pages deployment #46338163360 are historical .463 evidence only; current main remains .463 and requires fresh independent verification after any future promotion.
- GitHub REST reports `main.protected=false`; #87 remains open. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
