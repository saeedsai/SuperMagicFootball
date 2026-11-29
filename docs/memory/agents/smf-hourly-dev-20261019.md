# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing football AI, counterable Magic Tricks, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 original teams / 2,676 players and ordering/ratios, six formations, four actions, saves and offline play.

## Current checkpoint
- Candidate .441 adds AI-GIVE-AND-GO-RETURN-TURN-LEAD-01: the returning give-and-go runner's target is projected through the existing 80 ms Agility-limited turn instead of stale straight-line velocity. The ±18-unit per-axis lead cap and all return-lane/defender/teammate safety checks remain; neutral, invalid and slow input retains the prior linear lead.
- Candidate .441 also fixes a confirmed .440 browser Census harness KeyError: the run-turn scenario asserted momentumRows but omitted it from its return object. The field is now returned; no gameplay assertion was weakened. The first .441 SHA exposed three version-contract failures because the service-worker header still said .440; it now says .441. A duplicate browser-scenario closing delimiter was also removed before Python compilation.
- Parent dev SHA .440: `d2ee3ef334fe24d76cffdaa5a8496881ee1f6f66`. Modular QA #46249369476 passed; Census #46249369444 passed preflight, preview, all four Node shards and browser shards 1–3, but browser shard 0 failed only on the missing momentumRows result property. .440 is not certified or promoted. The first .441 SHA `0cd07be1ffc3312450c831a6663f9f1e31d4f6a2` failed only three stale service-worker-header version assertions; the current follow-up contains the matching .441 header.
- Main is .437 SHA `ebacc0824f1200e3ad06c1a6fc7bf8e04ec433c3`; Pages deployment #46241772632 succeeded and main Census #46241779289 passed all four Node/four Chromium shards plus hosted-pages-smoke.

## Next smallest action
Run exact-head Modular QA and the full four-Node/four-Chromium Census for .441. Fix confirmed failures without weakening acceptance. If green, let the existing QA-gated main pipeline promote, then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing `dev`; no new branch, force-push, history rewrite, security bypass, unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. Update only this checkpoint. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim. Do not modify active graphics or About/UI scopes (#10/#12).

## Evidence
- Parent dev SHA .440: `d2ee3ef334fe24d76cffdaa5a8496881ee1f6f66`; .441 exact SHA is the next commit.
- GitHub REST reports `dev.protected=false` and `main.protected=false`; #87 remains unresolved. Open issues #86, #48, #12, #10 and #3 remain open.

## Cleanup
Keep this checkpoint below 4 KiB. Leave all other agent checkpoints untouched.
