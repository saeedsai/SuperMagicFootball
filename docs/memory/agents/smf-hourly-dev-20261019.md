# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.476 — KEEPER-UNAVAILABLE-CROSS-RECEIVER-CLAIM-01.
- High/low cross claim now falls back to the existing conservative unassigned-cross envelope when the named attacker is missing or unavailable; other active attackers/jumpers still contest the landing.
- First .476 Modular QA #46447955765 and Census #46447956517 failed Node preflight: duplicate unavailable receiver const prevented the high-cross test from parsing; two release-contract assertions found the stale .475 service-worker header. The low-cross new Node regression passed. Follow-up fixes rename the high-test local and update the sw.js comment to .476. No production assertion failed in that attempt.
- .475 had 3,181/3,181 Modular QA Node passes; its Census failed only the pass-cover browser fixture ReferenceError already recorded in MASTER_BACKLOG.

## Next smallest action
Inspect corrected .476 Modular QA and exact-head Census. Fix any confirmed failure without weakening keeper reach or arrival-race acceptance. Promote only after all four Node and four Chromium shards pass on the exact dev SHA; then independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. Preserve 223 teams, 2,676 players, six formations, exactly four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Pre-edit dev SHA: `f0c6c643c1e2b495186152fae6c0e728cf640180`; main SHA: `d2e993472304110243ddaf39b751cb444bcbd627`.
- .476 remains dev-only until exact-head Modular QA, all four Node/four Chromium Census shards, QA-gated promotion and independent Pages/hosted-byte verification pass.
- Main branch protection API read returned 403; #87 remains open and no protection claim is made. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
