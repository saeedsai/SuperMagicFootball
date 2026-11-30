# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.481 — PLAYER-OFFBALL-BALL-GAZE-01.
- Stationary idle existing players now glance subtly toward the live ball using a bounded, local-facing pupil target and short velocity/height lead. Receive gaze keeps priority; moving/preview/receiving/self-owned/near/distant/invalid cases remain neutral; reduced-flash suppresses the added cue. Render-only; no state, physics, save, roster or action changes.
- .480 Full Regression Census #46482405262 completed failed: preflight, preview, all four Node shards and browser shards 1–3 passed; browser shard 0 failed only the primary-turn pass-cover fixture in `ai_pass_receiver_cover_browser_qa.py`. The fixture did not separate turning-away and turning-in cases because support/press role spacing and the 55-unit offset left both cases inside the 44-unit lane radius. .481 moves support farther from the ball and uses a 64-unit test-only offset. No production threshold changed.
- .480 Modular QA #46482405057 passed.

## Next smallest action
Inspect .481 Modular QA and exact-head Census. Fix only confirmed failures; verify all four Node and four Chromium shards on the exact dev SHA. Promote only through the existing QA-gated main pipeline after green exact-head results, then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Edit only permitted shared files and this checkpoint. Preserve 223 teams, 2,676 players, six formations, exactly four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Parent dev SHA: `f9977c3a9cce75e931f5b1782ad7c73271fd2870`; main SHA: `d2e993472304110243ddaf39b751cb444bcbd627`.
- .480 Modular QA #46482405057: success. Census #46482405262: failure only browser shard 0; other seven shards passed.
- .481: committed candidate; exact-head gates pending.
- GitHub REST reports `dev.protected=false` and `main.protected=false`; #87 remains open. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
