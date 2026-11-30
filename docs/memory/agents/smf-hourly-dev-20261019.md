# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing gameplay, four-action counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and exact ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate **0.12.81.462 — AI-DIRECT-MAGIC-READ-COUNTERPRESS-01**. A CPU defender who directly reads an immediate named Magic Trick through the existing 2D closing/facing and Defence-vs-Dribbling check now receives the existing 0.42-second movement-only counterpress alongside the READ! cue. Selected-human defenders keep input control and receive no AI timer; invalid/retreating/low-Defence defenders receive none.
- Production: src/modules/engine.js. Focused regressions: tests/magic_trick_secondary_screen_read.test.cjs and tests/magic_trick_secondary_screen_read_browser_qa.py.
- .461 follow-up fixture repair: tests/magic_lightning_ai_counter_browser_qa.py now resets magicReadCounterpressTimer for each repeated 30/60/120 Hz scenario. The previous Census failure was stale state between independent cases.
- Baseline .460 exact SHA da9948b0e34b6df05b449ef95dfd8ccdc20adaad: dev Census #46327228724 and Modular QA #46327228589 passed; QA-gated promotion completed. Main Census #46328578806 and Pages deployment #46328572111 passed, including hosted-pages-smoke.

## Confirmed gate failure and repair
- .461 Modular QA #46330577459 passed. Full Regression Census #46330577425 passed preflight, preview, all four Node shards and three Chromium shards; browser shard 2 failed only magic_lightning_ai_counter_browser_qa.py: a CPU object reused for 30/60/120 Hz retained the .42-second timer after the first successful resolution. The browser fixture now clears it at each case start; production behavior was not changed by this repair.

## Next smallest action
Run exact-head Modular QA and Full Regression Census for .462. Verify direct CPU reads across both teams receive .42 seconds, selected-human direct reads receive only the READ cue, invalid/retreating/glancing cases receive neither, and the repaired Lightning browser cases pass at 30/60/120 Hz. Fix confirmed failures, then allow only the existing QA-gated main pipeline to promote. Independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. No unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. No routine LAN/P2P work absent a confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- Before .462, dev 15ff329dafbc8e9d3cb166bf80f6141cc6969d6e; main da9948b0e34b6df05b449ef95dfd8ccdc20adaad.
- GitHub REST reports dev.protected=false, main.protected=false, and no rulesets. #87 remains open.
- Open issues: #3 Android double-tap, #10 existing-player graphics, #12 deployed About revision, #48 physical two-phone acceptance, #86 Render commit-trigger drift, #87 main branch protection.
- .461 Modular QA passed 3,162 Node tests; .461 Census failure is isolated to the stale Lightning browser fixture described above. Main .460 Census, Pages and hosted smoke passed.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
