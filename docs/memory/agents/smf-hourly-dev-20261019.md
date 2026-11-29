# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 original teams / 2,676 players and ordering/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .450 adds CPU one-touch finishing during a pressured low-pass first-touch window: within 520 units of goal, nearest-defender gap at least 72, open goalmouth lane and 48% of existing finishing-priority score. Fully screened, close-pressure and distant cases retain the settling escape; human-controlled first touches remain unchanged.
- .449 Full Regression Census #46284514648 exposed two stale browser expectations after .448 introduced midfield one-two mode giveAndGoStart. The tests now recognize that mode only when the first pass remains aimed at the ordinary support receiver, the runtime return pocket is distinct and the keeper cannot occupy it. Settling receivers and blocked through-ball cases remain strict.
- Candidate .450 adds mirrored actual-GameEngine Node and desktop/simulated-touch Chromium regressions for both teams, open/blocked lanes, range fallback and human parity.
- Exact-head Modular QA and all four Node/four Chromium Census shards are required. No promotion or deployment before green exact-head gates.

## Next smallest action
Finish the .450 exact-head QA after the compatibility-test correction. Fix confirmed failures without weakening acceptance criteria. If exact dev is green, let the existing QA-gated main pipeline promote it; independently verify main Census, GitHub Pages deployment and hosted bytes. Then move to the next unfinished player-facing item rather than repeating first-touch work.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. Do not modify active graphics and About/UI scopes (#10/#12).

## Evidence
- Main is the prior independently verified release; candidate .450 is not certified or deployed.
- Both dev and main protection must be checked from GitHub REST; main is not protected.
- Physical two-phone acceptance #48 remains open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
