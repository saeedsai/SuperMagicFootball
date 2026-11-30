# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.480 — AI-DRIBBLE-PRIMARY-STATIC-EXIT-BLOCK-01.
- Human-selected dribble tricks now receive a capped lane penalty when the nearest ready defender physically occupies the chosen escape path/end pocket, even without closing velocity. Ordinary proximity remains in existing duel odds; deliberate human direction, CPU side selection, ten styles and all four actions remain.
- .479 exact-head Modular QA #46473589098 passed (3,184 Node tests; source/data validation passed). Census #46473589082 failed browser shard 0 in ai_pass_receiver_cover_browser_qa.py (turn-away vs turn-into target identical) and browser shard 2 in ai_dribble_trick_ready_threat_browser_qa.py (failed close second-marker trick correctly spilled possession but fixture expected ownership retained). .480's primary-marker test separately uses a marker outside the 60-unit spill radius and therefore retains possession.
- .480 added the primary static-exit body-block penalty and mirrored tests. Modular QA #46481940650 found one assertion error: the blocked trick correctly failed but retained possession because the marker was outside the existing 60-unit spill radius. The Node and browser assertions now expect possession retained for that case; the separate close second-marker scenario still expects a spill. The pass-cover turn fixture uses an elite 220-unit/s marker to distinguish aligned versus away-turning coverage. Exact-head rerun pending.

## Next smallest action
Inspect exact-head .480 Modular QA and Full Regression Census. Fix confirmed failures without weakening dribble counterplay, human direction, pass-cover radius, or live-engine acceptance. Promote only after all four Node/four Chromium shards pass on exact dev SHA; then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. Preserve 223 teams, 2,676 players, six formations, exactly four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Parent dev SHA: 603ce4995e82077e611179c0cde1444c82f2f8ac; main SHA: d2e993472304110243ddaf39b751cb444bcbd627.
- .479 Modular QA #46473589098 passed 3,184/3,184; Census #46473589082 failed only browser shards 0 and 2 as described above. .480 is not certified, promoted or deployed.
- GitHub REST confirms dev.protected=false and main.protected=false. Branch-protection read returns 403 to this integration; #87 remains unresolved. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
