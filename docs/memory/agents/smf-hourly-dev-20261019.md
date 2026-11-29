# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing gameplay, four-action counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and exact ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate **0.12.81.453 — AI-GIVE-AND-GO-PASS-FLIGHT-RETURN-SCREEN-01**. During a validated CPU one-two's opening targeted ground PASS flight, the second defender screens the receiver's reserved return lane before reception while the primary keeps pressing the live ball. The cover requires a ready receiver and matching live runtime intent; ordinary pass-lane/support behavior remains the fallback.
- Production commit: `fdecaab543c90f636ced9d079796146f0945e201`. Added mirrored actual-GameEngine Node and desktop/simulated-touch Chromium regressions for both attack directions and primary/support role separation.
- Repaired .452 browser fixture Python syntax at line 183 (`for(const row ...):` → `for row ...:`). .452 Modular QA #46297202128 and Census #46297202142 both failed compileall there; Node tests had reported 3,148/3,148 passing.
- Modular QA #46299669173 passed **3,149/3,149** on source commit fdecaab. Exact-head QA #46299785977 and Census #46299785988 exposed one memory-contract failure: this checkpoint's Agent ID line lacked required backticks and required section headings. This update restores the indexed format; rerun exact-head gates.

## Next smallest action
Verify exact-head Modular QA and Full Regression Census after this checkpoint correction. Fix confirmed failures without weakening assertions. If all gates are green, let the existing QA-gated main pipeline promote .453; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint; do not edit other agents' private checkpoints. No unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Do not resume routine LAN/P2P work absent a confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- Current main: `8bfe82ca0f5b0cf5d4b2ffb9ebca71ccb1f42114` (.447). Main Census #46283914359 passed all four Node and four Chromium shards plus hosted-pages-smoke. Pages deployment #46283906517 succeeded; hosted byte smoke matched exact main HTML/JS/CSS after two cache-propagation retries.
- Source Modular QA: https://github.com/saeedsai/SuperMagicFootball/actions/runs/46299669173
- Exact-head Modular QA (memory-format failure): https://github.com/saeedsai/SuperMagicFootball/actions/runs/46299785977
- Exact-head Census (preflight stopped by same failure): https://github.com/saeedsai/SuperMagicFootball/actions/runs/46299785988
- REST reports `dev.protected=false`, `main.protected=false`; #87 remains a real open security issue. #3 Android double-tap, #10 graphics seam review, #48 and #86 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
