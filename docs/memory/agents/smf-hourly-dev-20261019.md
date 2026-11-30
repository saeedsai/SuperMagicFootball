# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.477 — HUMAN-DRIBBLE-READY-THREAT-01.
- Human and CPU dribble tricks now select the nearest genuinely contestable defender. Downed, invulnerable, shot-down/get-up, hurt-recovery and shot-impact-recovery opponents no longer suppress a human feint or steer its escape side; ready alternatives and active slides remain counters.
- .476 Modular QA #46448430810 passed 3,182/3,182. Census #46448430707 passed preflight, preview, four Node shards and browser shards 1–3; browser shard 0 failed only the primary-turn pass-cover fixture because it did not use its turnAway parameter or position the primary at the actual cover point. .477 repairs that fixture without changing production pass-cover logic or radius.
- .477 adds mirrored Node and actual-GameEngine desktop/simulated-touch Chromium regressions for human unavailable/active/no-ready defenders and preserves active second-marker/slide cases.

## Next smallest action
Inspect exact-head .477 Modular QA and Full Regression Census. Fix confirmed failures without weakening active-defender or slide counterplay. Promote only after all four Node and four Chromium shards pass on the exact dev SHA; then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. Preserve 223 teams, 2,676 players, six formations, exactly four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Parent dev SHA: `f2e9ed52ab69ddede96ba4f34e67872fbda15b3f`; main SHA: `d2e993472304110243ddaf39b751cb444bcbd627`.
- .477 remains dev-only until exact-head Modular QA, all four Node/four Chromium Census shards, QA-gated promotion and independent Pages/hosted-byte verification.
- Main protection API reports false; #87 remains open and no protection claim is made. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
