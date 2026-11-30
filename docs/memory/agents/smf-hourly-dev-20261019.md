# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate **0.12.81.469 — AI-LIGHTNING-ACTION-READ-CUE-01**.
- `src/modules/engine.js`, `resolveLightningTrick()`: every resolver-confirmed active primary/backup JUMP or grounded SHOOT-slide counter now starts the existing reduced-flash-safe 0.48-second READ! cue. Selected humans retain direct control and get no CPU timer; CPU responders retain the existing 0.42-second movement-only follow-through.
- Mirrored Node and actual-GameEngine desktop/simulated-touch browser regressions cover both teams, selected-human JUMP/slide and existing CPU primary/backup response.
- First .469 QA exposed two stale Node source contracts that explicitly prohibited the new JUMP/slide cue; updated them to assert resolver-owned cue for actual primary/backup counters. No gameplay failure reported.
- Fixed the .468 release-gate failure: README banner/package/About/cache were .468 but the separate project heading still said .467. Four Node contract failures shared this heading mismatch; no gameplay assertion failed.

## Next smallest action
Rerun exact-head .469 Modular QA and Full Regression Census after the stale Lightning source-contract corrections. Verify all four Node and four Chromium shards, especially selected-human Lightning JUMP/slide cue visibility, CPU backup follow-through and the .468 README release contract. Fix confirmed failures without weakening acceptance criteria. Promote only through the existing QA-gated main pipeline after a green exact head; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. No unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. No routine LAN/P2P work absent a confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Parent dev: `f82cfa0ed4e0115a07458498c578a15f191da38c`; main: `d2e993472304110243ddaf39b751cb444bcbd627`.
- .468 Modular QA #46365594743 failed 4/3,170 Node contracts; all four traced to README heading still .467. Census #46365594708 stopped at preflight on the same four failures. No browser shards ran and no .468 promotion occurred.
- .469 first Modular QA #46368364194 / Census preflight #46368364327: 2 stale Lightning Node contracts failed; one required the old source regex, the other expected JUMP/slide cue timer 0. Both are corrected in the current dev descendant; exact-head reruns required.
- Main .463 Census #46338171839 and Pages deployment #46338163360 previously passed; hosted smoke verified the deployed production bytes. No .469 deployment is claimed.
- GitHub REST reports `main.protected=false`; #87 remains open. Render drift #86 and physical two-phone acceptance #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
