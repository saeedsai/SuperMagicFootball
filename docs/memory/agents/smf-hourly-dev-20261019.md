# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.474 — AI-PASS-RECEIVER-FIRST-TOUCH-READINESS-01.
- CPU fallback PASS selection now excludes teammates whose firstTouchControlTimer is active or invalid. A settling receiver is not offered as an ordinary AI fallback target; the player becomes eligible as soon as the timer clears. Explicit human PASS selection is unchanged.
- .473 Modular QA #46432237485 passed 3,179/3,179 Node tests. Full Regression Census #46432237448 failed browser shards 0 and 3: shard 0 used a hand-estimated cover point instead of the live projected receiver-cover point; shard 3 exposed the ordinary AI fallback PASS selecting the only teammate while its first-touch timer was active. Browser shard 3 also had an unrelated 45.77-second hosted Pages/Render readiness timeout.
- .474 repairs the pass-cover fixture using the actual engine target, extends the keeper-aware through-ball browser regression to assert possession retention, and adds a focused actual-GameEngine Node regression. Exact-head QA pending.

## Next smallest action
Inspect .474 Modular QA and exact-head Census. Verify first-touch AI pass exclusion and recovery, human PASS preservation, and both primary-turn cover outcomes in desktop and simulated-touch Chromium. Diagnose any remaining hosted Pages/Render timeout separately; do not weaken the actual hosted acceptance.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. Preserve 223 teams, 2,676 players, six formations, exactly four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Pre-edit dev SHA: `9654ed3eb7dbf926d27fa604d7fdef5f6b5c6ae5`; main SHA observed: `d2e993472304110243ddaf39b751cb444bcbd627`.
- Candidate .474 is dev-only until exact-head Modular QA, all four Node/four Chromium Census shards, QA-gated promotion and independent Pages/hosted-byte verification pass.
- GitHub REST reports `dev.protected=false` and `main.protected=false`; #87 remains open. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.