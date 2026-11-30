# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.482 — PLAYER-OFFBALL-WALK-BALL-GAZE-01: existing off-ball players now retain a softer, speed-scaled glance toward the live ball while walking/slow-jogging through 92 units/s. Stationary gaze is unchanged; faster locomotion/action poses remain neutral. Receive priority, local-facing lead, reduced-flash gate and render-only state immutability are preserved.
- .481 Modular QA #46494127475 passed. Exact-head Census #46494127513 was in progress at last inspection: preflight/preview and Node shards 0, 2 and 3 passed; Node shard 1 and Chromium shards 0–3 were still running. No .481 promotion claim.
- .482 extends the existing ARTPOSE gaze rather than adding new art or save data. Focused Node and actual production-renderer desktop/simulated-touch Chromium regressions cover stationary/walk/brisk/sprint gates, mirrored direction, height, distance, reduced flash and live-state immutability.

## Next smallest action
Inspect .481 Census completion and .482 exact-head Modular QA plus all four Node/four Chromium Census shards. Fix only confirmed failures without weakening acceptance. Promote only a fully green exact dev head through the existing QA-gated main pipeline; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Edit only permitted shared files and this checkpoint. Preserve 223 teams, 2,676 players, six formations, exactly four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Parent dev SHA: `7816560fb445d92d3ad115a30da947993f47b384`; main SHA: `d2e993472304110243ddaf39b751cb444bcbd627`.
- .481 Modular QA #46494127475: success; Census #46494127513: preflight/preview and Node 0/2/3 passed, Node 1 and Chromium 0–3 pending at last inspection.
- .482 exact-head CI starts on the new commit; no local Node/Chromium run, promotion or deployment claim.
- GitHub REST reports `dev.protected=false` and `main.protected=false`; #87 remains open. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.