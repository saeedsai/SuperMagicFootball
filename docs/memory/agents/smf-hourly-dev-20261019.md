# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 original teams / 2,676 players and ordering/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .450 adds a CPU one-touch finish during a pressured low-pass first-touch window. It is allowed only within 520 units of goal, with at least 72 units to the nearest defender and an open goalmouth lane; chance is 48% of the existing finishing-priority score. A blocked goal, tighter pressure, distant receiver or absent escape intent keeps the settling touch. Human-controlled first touches remain unchanged.
- The new path uses the existing shoot() lane selection and ball physics. It adds no action, persistent field, roster/stat edit or human-input redirection.
- Mirrored actual-GameEngine Node and desktop/simulated-touch Chromium regressions cover both teams, open/blocked lanes, range fallback and human parity.
- Candidate .450 exact-head Modular QA and Full Regression Census are required. No promotion or deployment until all four Node and four Chromium shards pass on the same dev SHA.

## Next smallest action
Finish .450 exact-head Modular QA and Full Regression Census. Fix only confirmed failures without weakening acceptance criteria. If exact dev is green, let the existing QA-gated main pipeline promote it; independently verify main Census, GitHub Pages deployment and hosted bytes. Then move to the next unfinished player-facing item in the master backlog rather than repeating first-touch work.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. Do not modify active graphics and About/UI scopes (#10/#12).

## Evidence
- Main remains the independently verified prior release; dev candidate .450 is not certified or deployed.
- Branch protection must be checked from GitHub REST and never described as enabled without evidence.
- Physical two-phone acceptance #48 remains open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
