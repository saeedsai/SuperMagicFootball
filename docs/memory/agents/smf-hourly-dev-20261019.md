# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 original teams / 2,676 players and ordering/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .439 adds a live-momentum tie-break to CPU give-and-go return-run selection. When both diagonal pockets are safe, the passer favors the side aligned with its current 2D movement after a bounded 120 ms Agility turn; a blocked lane still loses, and neutral/invalid/slow movement retains the old ordering.
- Production change: `src/modules/ai.js`. Focused mirrored Node and actual-GameEngine desktop/simulated-touch Chromium regressions cover both teams, both directions, blocked-lane priority and fallbacks.
- .438 Modular QA #46247089459 succeeded. Its Census #46247089488 failed only browser shard 0: the test counted `app.teams.length` (225 runtime choices) as the 223 original teams. The runtime list contains the 223 original data teams plus two separate demo/reference entries; data/teams.json remains exactly 223. The regression now counts original teams while excluding those two explicitly labeled demo/reference entries; no team or roster data changed.
- .439 feature commit: `3116ab1a4876d76c2543d62ca2005ed530086cd1`. Its Modular QA #46248657691 and Full Census #46248657744 were still running at last inspection; this follow-up changes only the stale browser assertion and checkpoint.
- Main is .437 SHA `ebacc0824f1200e3ad06c1a6fc7bf8e04ec433c3`; Pages deployment #46241772632 and main Census #46241779289 succeeded.

## Next smallest action
Verify the corrected exact dev head through Modular QA and all four Node/four Chromium Census shards. Fix confirmed failures without weakening acceptance. If green, let the existing QA-gated main pipeline promote, then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. Do not modify active graphics or About/UI scopes (#10/#12).

## Evidence
- Parent dev SHA .438: `21f6acb26a8060380fd579f94515ed8243ebce27`; feature commit .439: `3116ab1a4876d76c2543d62ca2005ed530086cd1`.
- GitHub REST reported `dev.protected=false` and `main.protected=false`; #87 remains unresolved. Open issues #86, #48, #12, #10 and #3 remain open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
