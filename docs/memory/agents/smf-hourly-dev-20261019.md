# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.473 — AI-SUPPORT-RUN-FIRST-TOUCH-READINESS-01.
- CPU attacking support-run selection now excludes teammates whose `firstTouchControlTimer` is active. A player still settling a pass cannot be selected as the next support runner; once control settles, they become eligible again.
- Settling teammates remain in the physical allies list used for lane-crowding penalties, so occupied receiving pockets are not treated as empty.
- Repaired the confirmed .472 Full Regression Census browser fixture failure: its default support home point nearly overlapped the lane-cover test position, hiding the expected role change. The fixture now uses an explicit distant home anchor; production cover logic/radius unchanged.
- .472 Modular QA #46418155243 passed 3,178/3,178 Node tests. Census #46418155319 passed preflight, preview, all four Node shards and browser shards 1–3; browser shard 0 failed only the pass-receiver-cover fixture. .472 was not certified or promoted.
- .473 exact-head gates are pending at integration.

## Next smallest action
Inspect .473 exact-head Modular QA and Full Regression Census. Verify both support-run first-touch readiness and the repaired primary-turn pass-cover browser fixture in desktop and simulated-touch Chromium. Fix confirmed failures without weakening acceptance criteria, then continue the next unblocked gameplay or existing-player graphics item.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. Preserve 223 teams, 2,676 players, six formations, exactly four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Exact pre-edit dev head: `437b71a56810786b334b31c08520e666a2f6b003`; main head observed before this increment: `d2e993472304110243ddaf39b751cb444bcbd627`.
- Candidate .473 is dev-only until exact-head Modular QA, all four Node/four Chromium Census shards, QA-gated promotion and independent Pages/hosted-byte verification pass.
- GitHub REST reports `dev.protected=false` and `main.protected=false`; #87 remains open. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
