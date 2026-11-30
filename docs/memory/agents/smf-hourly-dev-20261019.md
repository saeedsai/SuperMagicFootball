# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.479 — AI-DRIBBLE-PRIMARY-CLOSING-EXIT-READ-01.
- CPU dribble tricks now project the nearest ready defender's 120 ms closing/swept path against both exits, including when it is the only active opponent. A moving primary can close the preferred exit and force a safer CPU redirect; stationary/retreating primary pressure is not double-counted. Secondary static/closing reads, committed slides and human direction remain.
- .478 Modular QA #46467807436 passed. Census #46467807334 preflight, preview and Node shards 0/2/3 passed; browser shard 2 failed only ai_dribble_trick_ready_threat_browser_qa.py because field-center x/y were scoped inside run(). .479 moves those coordinates to the enclosing team loop and adds the lone-primary Node/desktop/simulated-touch regressions.
- .479 Modular QA #46471296151 exposed two test-contract failures (3,182/3,184 passed); the new primary-closing regression passed. The Rainbow 2D-facing fixture correction passed on rerun #46473151007 (3,183/3,184); the only remaining failure was this checkpoint's literal backslashes before the required Agent ID code ticks. Those backslashes are now removed. Exact-head rerun is pending.

## Next smallest action
Inspect exact-head .479 Modular QA and Full Regression Census. Fix confirmed failures without weakening active defender, slide, static secondary-marker or human-direction counterplay. Promote only after all four Node/four Chromium shards pass on the exact dev SHA; then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. Preserve 223 teams, 2,676 players, six formations, exactly four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Parent dev SHA: a551ee92faf6a9518d97211edb269b32e2bb9edd; main SHA: d2e993472304110243ddaf39b751cb444bcbd627.
- .479 remains dev-only until exact-head Modular QA, all four Node/four Chromium Census shards, QA-gated promotion and independent Pages/hosted-byte verification.
- #87 remains open; the branch-protection API is not accessible to this integration, so no protection claim is made. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
