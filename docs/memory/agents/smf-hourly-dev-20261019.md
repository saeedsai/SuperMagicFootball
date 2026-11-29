# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 team and 2,676 player identities/order/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .425 (0.12.81.425) is now the shared dev/main SHA `904a6c286fc4e568e94dd6b544dff34cf9cec812`. Exact-head Modular QA #46212456113 and Full Regression Census #46212456165 passed, including all four Node and four Chromium shards; QA-gated promotion succeeded. Pages deployment #46213455669 succeeded. Main Census #46213460802 passed preflight, preview, hosted smoke and Node shard 2/3; remaining Node and Chromium shards were still running at last observation.
- Candidate .426 adds AI-FIRST-TOUCH-OUTLET-ESCAPE-ROOM-01 in `src/modules/ai.js`: pressured first-touch outlet selection now gives a bounded tie-break to a receiver with at least one open next-touch lane, using projected defenders at pass arrival plus a 0.16-second Agility turn. Unpressured receivers keep the previous score; pass-lane eligibility and receiver lead are unchanged.
- Focused mirrored Node and actual-GameEngine desktop/simulated-touch Chromium regressions are in `tests/ai_first_touch_retain_possession.test.cjs` and `tests/ai_first_touch_retain_possession_browser_qa.py`.

## Next smallest action
Verify .426 exact-head Modular QA and all four Node/four Chromium Full Regression Census shards. Confirm both teams select the receiver with an open next-touch corridor over an equally safe fully screened receiver. Fix only confirmed failures without weakening assertions. Promote only through the existing QA-gated main pipeline after a green exact head; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- .425 dev Modular QA #46212456113 and Full Regression Census #46212456165 passed on `904a6c286fc4e568e94dd6b544dff34cf9cec812`.
- QA-gated promotion and Pages deployment #46213455669 succeeded; main Census #46213460802 was still in progress at last observation.
- GitHub REST reported both branches unprotected at the .425 head; #87 remains open. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
