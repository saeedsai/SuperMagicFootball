# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing gameplay, four-action counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and exact ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate **0.12.81.460 — AI-LIGHTNING-AIRBORNE-READ-CUE-01**. A CPU defender who successfully starts the existing JUMP counter against Lightning now receives the existing reduced-flash-safe READ! cue for 0.48 seconds. The cue remains visible during the active airborne JUMP/double-JUMP instead of disappearing above the grounded 18-unit display threshold. Failed jump dispatches, expired warnings and already-effective human counters do not create a cue. Lightning timing, target/backup selection, resolver, cost/cooldown, possession and four actions are unchanged.
- Production files: `src/modules/engine.js` and `src/modules/render.js`. Focused regressions: `tests/magic_lightning_ai_counter.test.cjs` and `tests/magic_lightning_ai_counter_browser_qa.py`.
- Parent dev/main baseline was **0.12.81.459**, SHA `ea19cd8f89d907142a7c68ae7649e9f254f15167`. Its Modular QA #46321471042 and Full Regression Census #46321471073 passed; the existing QA-gated pipeline promoted it. Main Census #46322402236 passed all four Node and four Chromium shards plus hosted-pages-smoke; Pages deployment #46322395838 succeeded.

## Next smallest action
Run exact-head Modular QA and Full Regression Census for .460. Verify successful primary and selected-human-backup Lightning JUMPs show READ! through airborne frames on desktop and simulated touch; verify failed jump, expired warning and already-effective human counter do not show it. Fix confirmed failures, then allow only the existing QA-gated main pipeline to promote. Independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. No unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. No routine LAN/P2P work absent a confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- Before .460, GitHub REST reported dev/main both at `ea19cd8f89d907142a7c68ae7649e9f254f15167`; both branches reported `protected=false`.
- .459 is now independently promoted and deployed. .460 is a dev candidate; exact-head gates and deployment are pending.
- Open issues: #3 Android double-tap, #10 existing-player graphics, #12 deployed About revision, #48 physical two-phone acceptance, #86 Render commit-trigger drift, #87 main branch protection.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
