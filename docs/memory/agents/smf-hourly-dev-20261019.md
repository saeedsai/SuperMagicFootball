# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.481 — PLAYER-OFFBALL-BALL-GAZE-01: stationary idle existing players glance subtly toward the live ball using a bounded local-facing pupil target and short velocity/height lead. Receive gaze keeps priority; moving/preview/receiving/self-owned/near/distant/invalid cases remain neutral; reduced-flash suppresses the cue. Render-only; no state, physics, save, roster or action changes.
- .480 Census #46482405262 failed only browser shard 0 in the primary-turn pass-cover fixture; preflight, preview, all four Node shards and browser shards 1–3 passed. .481 moved the support farther from the ball and uses a 64-unit test-only offset; no production threshold changed.
- First .481 Modular QA #46493667935 and Census preflight #46493667921 failed on one stale existing assertion in `characterart_idle_gaze.test.cjs`, which expected the old `receiveGaze||idleGazePose` source contract. Updated it to the new receive > ball > idle precedence and explicitly checks the reduced-flash renderer gate. No production change in this follow-up; rerun CI on the new exact head.
- .480 Modular QA #46482405057 passed. .481 exact-head gates remain pending.

## Next smallest action
Inspect follow-up .481 Modular QA and exact-head Census. Fix only confirmed failures; verify all four Node and four Chromium shards on the exact dev SHA, including the new desktop/simulated-touch off-ball gaze screenshot QA. Promote only through the existing QA-gated main pipeline after green exact-head results; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Edit only permitted shared files and this checkpoint. Preserve 223 teams, 2,676 players, six formations, exactly four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Parent dev SHA: `71880e3bd9b18413bd63d2e92fd880bdd4e6ee30`; main SHA: `d2e993472304110243ddaf39b751cb444bcbd627`.
- .480 Modular QA #46482405057: success; Census #46482405262: failure only browser shard 0.
- .481 first QA: Modular QA #46493667935 failed one stale source-contract assertion; Census #46493667921 preflight failed for same assertion; no Census shards ran. Follow-up fixes the test contract only.
- GitHub REST reports `dev.protected=false` and `main.protected=false`; #87 remains open. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
