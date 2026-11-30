# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.476 — KEEPER-UNAVAILABLE-CROSS-RECEIVER-CLAIM-01.
- CPU goalkeepers now retain a conservative high/low cross claim when the named receiver is missing or unavailable; existing geometry/reach and all other active arrival challengers remain authoritative.
- .475 Modular QA #46436397535 passed 3,181/3,181 Node tests. Census #46436397812 passed preflight, preview, all four Node shards and browser shards 1–3; browser shard 0 failed only the pass-cover browser fixture with ReferenceError: turnAway is not defined in an out-of-bounds run(isPass) scenario.
- .476 repairs that fixture, adds mirrored high/low cross Node coverage and actual-GameEngine desktop/simulated-touch Chromium cases for unavailable/missing receivers and active-challenger fallbacks.

## Next smallest action
Inspect .476 Modular QA and exact-head Census. Fix any confirmed failure without weakening the keeper's existing reach or arrival-race acceptance. Promote only after all four Node and four Chromium shards pass on the exact dev SHA; then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. Preserve 223 teams, 2,676 players, six formations, exactly four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Pre-edit dev SHA: `4ddd06df1881907850e8fea37e65d7ec21acfd50`; main SHA observed: `d2e993472304110243ddaf39b751cb444bcbd627`.
- .476 is dev-only until exact-head Modular QA, all four Node/four Chromium Census shards, QA-gated promotion and independent Pages/hosted-byte verification pass.
- Main branch protection API read returned 403; #87 remains open and no protection claim is made. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
