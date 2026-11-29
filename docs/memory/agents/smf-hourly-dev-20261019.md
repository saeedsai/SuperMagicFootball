# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .439 adds a live-momentum tie-break to CPU give-and-go return-run selection. When both diagonal pockets are safe, the passer favors the side aligned with its current 2D movement after a bounded 120 ms Agility turn; a blocked lane still loses, and neutral/invalid/slow movement retains the old ordering.
- Production change: `src/modules/ai.js`. Focused mirrored Node and actual-GameEngine desktop/simulated-touch Chromium regressions cover both teams, both directions, blocked-lane priority and fallbacks.
- Parent dev SHA .438: `21f6acb26a8060380fd579f94515ed8243ebce27`. .438 Modular QA #46247089459 succeeded; Full Regression Census #46247089488 is still running (preflight/preview, Node shards 0/2/3 and browser shard 3 passed at last inspection; Node 1 and browser 0/1/2 were running).
- Main is .437 SHA `ebacc0824f1200e3ad06c1a6fc7bf8e04ec433c3`; Pages deployment #46241772632 and main Census #46241779289 succeeded.

## Next smallest action
Run exact-head Modular QA and the full four-Node/four-Chromium Census for .439. Fix confirmed failures without weakening acceptance. If green, let the existing QA-gated main pipeline promote, then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. Do not modify active graphics or About/UI scopes (#10/#12).

## Evidence
- Exact parent dev/main heads and CI above; .439 exact SHA is the new dev commit.
- GitHub REST reported `dev.protected=false` and `main.protected=false`; #87 remains unresolved. Open issues #86, #48, #12, #10 and #3 remain open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
