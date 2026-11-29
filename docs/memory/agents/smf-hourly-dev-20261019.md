# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .436 extends CPU keeper claims to unassigned descending high and low PASSes. High claims are restricted to 250 units goal-side and a tighter goalmouth; low claims retain the 56-unit intercept plane and are restricted to 230 units goal-side plus a tighter mouth. Targeted passes keep named-receiver readiness. Both paths still yield to any ready outfielder projected to arrive first; normal keeper contact owns the catch.
- Added mirrored Node helper and actual `driveAI` regressions for both goal directions, no-receiver claim, opponent/teammate arrival priority, unavailable runners, conservative bounds and possession remaining loose before contact. Extended actual-GameEngine desktop/simulated-touch Chromium acceptance for unassigned low claims and four controls.
- .435 Full Census #46239480139 and Modular QA #46239480141 failed Node preflight because an old invalid-ball assertion still expected `passTarget:null` to reject. That conflicts with the intentional unassigned-high-cross feature; the stale expectation is removed in .436 and explicit positive/negative cases remain. No production failure was observed in the reported preflight output.
- Parent .434 passed Modular QA #46237860312 and Full Regression Census #46237860300, including all four Node and all four Chromium shards. The QA-gated pipeline promoted .434; Pages deployment #46238873231 and hosted-pages-smoke in main Census #46238878265 passed. Main Census #46238878265 completed successfully.

## Next smallest action
Verify .436 exact-head Modular QA and all four Node/four Chromium Census shards. Fix only confirmed failures without weakening acceptance. If green, allow the existing QA-gated main pipeline to promote; independently verify main Census, successful Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. No broker runtime change was made, so #86's next legitimate commit-trigger check remains pending. Do not modify the active graphics or About/UI scopes (#10/#12).

## Evidence
- Parent dev SHA .435: `bb7260d457809861f0487814c5745d7de78b4d3a`; main SHA .434: `358fff20400f9c1501ddcf68728cd30ad0fbe32e`.
- .434 Pages deployment #46238873231 succeeded; main Census #46238878265 passed preflight, preview, hosted-byte smoke and all four Node/four Chromium shards.
- GitHub REST reports `dev.protected=false` and `main.protected=false`; #87 remains unresolved. Open issues include #86, #48, #12, #10 and #3.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
