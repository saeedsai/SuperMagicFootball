# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-29

## Mission
Deliver player-facing gameplay, four-action counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and exact ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate **0.12.81.458 — KEEPER-DIVE-VECTOR-ANIMATION-01**. A follow-up test-contract correction now checks the signed mirrored depth-angle delta rather than assuming rearward lean is smaller for both team facings. The procedural goalkeeper dive now scales torso lean to the actual lateral shot offset and forward/depth vector. Gloves extend progressively, use less reach for central shots, and draw back during a caught-dive settle; recovery starts at the exact vector-aware dive endpoint.
- Production changes: `src/modules/artpose.js` and `src/modules/render.js`. Renderer-only: no reaction timing, dive reach/contact, ball/save/parry physics, hitboxes, player positions, actions, saves, rosters, persistence or offline behavior changed.
- Focused Node tests cover both goal facings, narrow/wide lanes, center/forward/rearward depth, glove extension and catch closure. Actual-renderer Chromium gallery checks 210 samples per device across five existing projections, both lateral lanes, three depth vectors and dive/catch/recovery phases.
- Previous .457 UI fix `f9ca7bea858d1aa442f998afcd3573cc3ef7937d`: the accessible confirmation after four server-confirmed interrupted IDs are cleared remains visible on Online Match. It fixes the confirmed .456 Census failure at `online_account_ui_browser_qa.py:619`; exact .457 Modular QA/Census were started and must be checked.

## Next smallest action
Run Modular QA and Full Regression Census on exact .458 dev head. Verify the repaired interrupted-result UI and new keeper Node/desktop/simulated-touch Chromium gallery. Fix confirmed failures. Promote only through the existing QA-gated main pipeline after all exact-head gates pass; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. No unapproved concept heroes, copied graphics, roster/stat edits, save-schema changes or fifth action. No routine LAN/P2P work absent a confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical LAN certification or authenticated online-hosting claim.

## Evidence
- The first .458 Node attempt exposed an assertion-direction mistake in the new test: a rearward depth vector reverses its angle delta when the keeper faces the opposite goal. The production pose formula is unchanged; the focused test now checks the signed mirrored delta.
- .456 Modular QA #46314500983 passed 3,154 Node tests. Full Regression Census #46314500999 had preflight/preview, all four Node shards and three browser shards pass; browser shard 0 failed only the cleared-pending recovery status visibility assertion at line 619.
- .457 exact-head Modular QA #46316712527 and Full Regression Census #46316712551 were in progress when .458 was prepared. .457 UI fix is included in .458.
- Previous production main SHA `d43e5b4bc1bff027acade0b3edfb8ce6fa7e006b`, version .454. Main Census #46307479933 and Pages deployment #46307473123 passed, including hosted-pages-smoke.
- #3 Android double-tap, #10 existing-player graphics, #48 physical two-phone acceptance, #86 Render drift and #87 main protection remain open. No branch protection or physical-device certification is claimed.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
