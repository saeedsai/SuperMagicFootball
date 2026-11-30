# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.470 — KEEPER-ROLL-RECOVERY-RECEIVER-ELIGIBILITY-01.
- Human keeper DRIBBLE roll now uses the shared receiver-readiness gate. Shot-down/get-up and shot-impact knockdown/rise recovery teammates cannot receive; a ready teammate is selected, or the keeper retains possession if no outlet remains. The historical 20-unit rollout height limit is explicitly preserved; ordinary throws keep 18.
- Focused Node and actual-GameEngine desktop browser regressions cover both team directions and unavailable/ready receiver fallback. Exactly four gameplay actions; no save/schema/roster/physics changes.
- .469 Census #46368846136: preflight, preview, all four Node shards and browser shards 2–3 passed; browser shards 0–1 failed. Shard 0 was a confirmed stale fixture geometry/direction mismatch, corrected in dev. Shard 1's selected-human Lightning assertion now reports activation, target/backup, owner and nearby defender state on failure; production cause not yet classified.
- .469 rerun #46382734867 / #46382734809 failed before browser execution because a checkpoint edit omitted the indexed-agent identity and required section headings. This checkpoint restores the exact memory contract; do not weaken that contract.
- Current dev before .470: 24a0be85fde36fa3635a1b3b6b73c4e5a845b9be. Main: d2e993472304110243ddaf39b751cb444bcbd627 (.463). No .469 promotion/deployment.

## Next smallest action
Run exact-head Modular QA and Full Regression Census on .470. Verify the keeper-roll recovery tests, corrected primary-turn browser geometry and expanded Lightning diagnostic. Fix confirmed failures without weakening acceptance, then continue with an independent player-facing feature on dev. Promote only a green exact head through the existing QA-gated main pipeline; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. No unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Main .463 Census #46338171839 and Pages deployment #46338163360 previously passed; hosted smoke verified production bytes. No .470 deployment is claimed.
- GitHub REST reports main.protected=false; #87 remains open. Render drift #86 remains open; latest observed live deployment was 29 October API-triggered despite auto-deploy on dev. Physical two-phone acceptance #48 remains open.
- Modular QA #46368846188 passed 3,170 Node tests on .469. Exact-head .470 tests have not yet completed.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
