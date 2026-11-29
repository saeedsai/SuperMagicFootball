# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .435 adds KEEPER-UNTARGETED-HIGH-CROSS-CLAIM-01 in `src/modules/ai.js`: a CPU keeper may step off its line for an unassigned descending lofted PASS only inside a tighter 250-unit goal-side and goalmouth envelope. Targeted crosses retain the named receiver check; every active outfielder still participates in the existing arrival race, and normal keeper contact owns the actual catch.
- Added mirrored Node helper and actual `driveAI` regressions for both goal directions, no-receiver claim, opponent/teammate arrival priority, unavailable runners, conservative bounds and possession remaining loose before contact. Extended actual-GameEngine desktop/simulated-touch Chromium acceptance for both goals and exactly four controls.
- Candidate .434 passed Modular QA #46237860312 and Full Regression Census #46237860300, including all four Node and all four Chromium shards; Concept Hero Playable Prototype QA #46237860338 also passed. The existing QA-gated pipeline promoted .434; Pages deployment #46238873231 succeeded. Main Census #46238878265 was dispatched for the promoted head.

## Next smallest action
Verify .435 exact-head Modular QA and all four Node/four Chromium Census shards. Fix only confirmed failures without weakening acceptance. If green, allow the existing QA-gated main pipeline to promote; independently verify main Census, successful Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. Do not modify the active graphics or About/UI scopes (#10/#12).

## Evidence
- Parent dev/main SHA .434: `358fff20400f9c1501ddcf68728cd30ad0fbe32e`; branches were identical after promotion.
- .434 dev Modular QA #46237860312 and Full Regression Census #46237860300 passed; Pages deployment #46238873231 passed; main Census #46238878265 was dispatched.
- GitHub REST reports `dev.protected=false` and `main.protected=false`; #87 remains unresolved. Open issues include #86, #48, #12, #10 and #3.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
