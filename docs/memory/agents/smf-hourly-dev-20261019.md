# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.478 — AI-DRIBBLE-STATIC-EXIT-COVER-01.
- A ready second defender already occupying the 120 ms projected dribble exit segment/endpoint now counts as counterplay even when stationary or retreating. CPU redirects to the safer exit; human direction remains deliberate but receives a bounded success penalty. Primary passive pressure is not double-counted; active slide sweeps and closing reads remain.
- .477 Modular QA #46461898618 passed. Census #46461898892 passed preflight, preview, four Node shards and browser shards 1–3; browser shard 0 failed only an out-of-scope `turnAway` reference in the projected-edge pass-cover fixture. .478 removes that reference and applies turn-away/aligned steering in the dedicated primary-turn fixture; production pass-cover logic is unchanged.
- .478 adds mirrored actual-GameEngine Node and desktop/simulated-touch Chromium regressions for both teams, stationary second-marker occupancy, human direction retention, clear exits and off-lane fallback.
- First .478 Modular QA/Census preflight: 3,182/3,183 passed; the one failure was an existing stationary second marker ~19 units from the Rainbow exit, which the first occupancy envelope treated as a body block. Follow-up narrows the envelope to 18 path / 26 endpoint units and moves the new Lightning Cut blocker fixture onto the projected endpoint. No primary odds or active-slide logic changed.

## Next smallest action
Inspect exact-head .478 Modular QA and Full Regression Census. Fix confirmed failures without weakening active defender, slide or primary-marker counterplay. Promote only after all four Node/four Chromium shards pass on the exact dev SHA; then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. Preserve 223 teams, 2,676 players, six formations, exactly four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Parent dev SHA: `520fb5196affaf2788d453647ee55312d287ca18`; main SHA: `d2e993472304110243ddaf39b751cb444bcbd627`.
- .478 remains dev-only until exact-head Modular QA, all four Node/four Chromium Census shards, QA-gated promotion and independent Pages/hosted-byte verification.
- Main protection API reports false; #87 remains open and no protection claim is made. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
