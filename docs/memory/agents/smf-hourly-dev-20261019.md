# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.482 — PLAYER-OFFBALL-WALK-BALL-GAZE-01: existing off-ball players now retain a softer, speed-scaled glance toward the live ball while walking/slow-jogging through 92 units/s. Stationary gaze is unchanged; faster locomotion/action poses remain neutral. Receive priority, local-facing lead, reduced-flash gate and render-only state immutability are preserved.
- .481 Modular QA #46494127475 passed. Census #46494127513 completed with one failure in browser shard 0: `ai_pass_receiver_cover_browser_qa.py` turning-away fixture started 51.2 units from its expected fallback target versus a strict <45 bound; all Node shards and Chromium shards 1–3 passed. Production behavior was not implicated. .482 follow-up moves only that fixture 15 units toward its expected target (190→205), retaining both <45 and >80 assertions.
- .482 extends the existing ARTPOSE gaze rather than adding new art or save data. First .482 Modular QA #46496316216 failed 2/3,190 Node tests (3,188 passed): one self-owned-ball fixture used a cloned player identity, and an older test still rejected 40-unit/s walking. Both test contracts are corrected without changing production behavior. The inherited pass-cover browser fixture is also moved 15 units toward its expected fallback point while keeping strict <45/>80 bounds.

## Next smallest action
Verify the .482 inherited pass-cover fixture correction and finish .482 exact-head Modular QA plus all four Node/four Chromium Census shards. Fix only confirmed failures without weakening acceptance. Promote only a fully green exact dev head through the existing QA-gated main pipeline; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Edit only permitted shared files and this checkpoint. Preserve 223 teams, 2,676 players, six formations, exactly four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Parent dev SHA: `7816560fb445d92d3ad115a30da947993f47b384`; main SHA: `d2e993472304110243ddaf39b751cb444bcbd627`.
- .481 Modular QA #46494127475: success; Census #46494127513: all Node shards and Chromium 1–3 passed; Chromium 0 failed only the primary-turn support fixture. The .482 fixture-only follow-up retains strict acceptance.
- .482 first CI: Modular QA #46496316216 failed 2/3,190 Node tests; Census #46496316420 failed preflight for the same two tests, so no browser shards ran. The follow-up fixes only those fixtures/contracts plus the inherited pass-cover browser placement. New exact-head CI is required; no local Node/Chromium run, promotion or deployment claim.
- GitHub REST reports `dev.protected=false` and `main.protected=false`; #87 remains open. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.