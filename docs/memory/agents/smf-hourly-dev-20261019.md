# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .438 improves CPU give-and-go return-run selection: defenders are projected through their bounded Agility-limited turn during the existing run/return lookahead. A high-Agility marker turning into the upper pocket can force the passer to choose the lower lane; low-Agility cross-lane momentum does not falsely close the upper lane. Active slides retain their prior linear pocket read and existing swept PASS-lane handling.
- Production change is in `src/modules/ai.js`; focused mirrored Node coverage and actual-GameEngine desktop/simulated-touch Chromium coverage are added. The browser test drives the real goalmouth PASS and checks the runtime-only return-run target, 223 teams and four actions.
- .437 Modular QA #46241035819 passed 3,129/3,129. Dev Full Regression Census #46241035776 passed at exact SHA `ebacc0824f1200e3ad06c1a6fc7bf8e04ec433c3`; the QA-gated pipeline promoted .437 to main. Pages deployment #46241772632 succeeded.
- Main Census #46241779289 initially failed only browser shard 1 in the existing `lan_auto_two_browser_qa.py` 10-second wait. Failed-job-only retry was requested for job 141280205147; verify its result before treating main Census as green.

## Next smallest action
Run exact-head Modular QA and the full four-Node/four-Chromium Census for .438. Fix confirmed failures without weakening acceptance. If green, allow the existing QA-gated main pipeline to promote, then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. Do not modify active graphics or About/UI scopes (#10/#12).

## Evidence
- Parent dev/main SHA .437: `ebacc0824f1200e3ad06c1a6fc7bf8e04ec433c3`.
- .437 Modular QA #46241035819 passed 3,129/3,129; dev Census #46241035776 passed exact-head.
- .437 Pages deployment #46241772632 succeeded; main Census #46241779289 initially failed only the existing LAN browser timeout; failed-job-only retry requested.
- GitHub REST reports `dev.protected=false` and `main.protected=false`; #87 remains unresolved. Open issues #86, #48, #12, #10 and #3 remain open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
