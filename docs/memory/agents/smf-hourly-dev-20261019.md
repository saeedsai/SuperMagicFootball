# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 original teams / 2,676 players and ordering/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .440 adds a live-momentum tie-break to CPU give-and-go return-run selection. When both diagonal pockets are safe, the passer favors the side aligned with its current 2D movement after a bounded 120 ms Agility turn; a blocked lane still loses, and neutral/invalid/slow movement retains the old ordering.
- Production correction: momentum state is now scoped inside attackingGiveAndGoRun. The .439 pre-release commit accidentally inserted it in generic attackingSupportRun; this was caught before promotion and is corrected in .440.
- Focused mirrored Node and actual-GameEngine desktop/simulated-touch Chromium regressions cover both teams, both momentum directions, blocked-lane priority and fallbacks. Browser team count now checks 223 original teams while excluding the two separately labeled concept/reference demo entries; data/teams.json remains 223.
- Parent dev SHA .439 follow-up: `be83c2e6b8b8aca989f8899113e16c2aa005076b`. Earlier .439 Modular QA/Census runs are not release evidence for .440; .439 is not to be promoted.
- Main is .437 SHA `ebacc0824f1200e3ad06c1a6fc7bf8e04ec433c3`. Main Census #46241779289 passed all four Node and four Chromium shards plus hosted-pages-smoke; Pages deployment #46241772632 succeeded. Hosted smoke matched exact main HTML/JS/CSS bytes and About .437 after two cache-propagation retries.

## Next smallest action
Run exact-head Modular QA and the full four-Node/four-Chromium Census for .440. Fix confirmed failures without weakening acceptance. If green, let the existing QA-gated main pipeline promote, then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. Do not modify active graphics or About/UI scopes (#10/#12).

## Evidence
- Parent dev SHA .439 follow-up: `be83c2e6b8b8aca989f8899113e16c2aa005076b`; .440 exact SHA is the next commit.
- GitHub REST reported `dev.protected=false` and `main.protected=false`; #87 remains unresolved. Open issues #86, #48, #12, #10 and #3 remain open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
