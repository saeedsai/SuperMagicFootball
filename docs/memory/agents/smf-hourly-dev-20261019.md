# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.485 — KEEPER-ROLL-TURN-AWARE-RECEIVER-LEAD-01: human keeper DRIBBLE rolls now use the shared 140 ms Agility-limited receiver turn projection. The exact lead is reused for lane safety and launch; high-Agility receivers cutting forward receive a more forward pass than low-Agility receivers. Existing readiness, interception, roll physics, saves, rosters and four actions are unchanged.
- Gate repair commit 3ac5028e50d899246affa3aafba331596295cac5 fixes the .484 pass-cover browser fixture's undefined baselineSupportTarget by returning the already measured coverPoint. This changes test data only.
- Feature commits: 81cec159436662f0f29934bb33d74add5578758a (engine), c0c4bfb2e6543a439486a131332fa6b747f0b7e3 (Node), c786928a649207b26121c40aff36c9ed72f17b7d (actual-GameEngine browser QA). Release metadata synchronized to .485.

## Next smallest action
Run and inspect exact-head Modular QA plus all four Node/four Chromium Full Regression Census shards for .485. Fix only confirmed failures without weakening acceptance. Promote only a fully green exact dev head through the existing QA-gated main pipeline; independently verify main Census, Pages deployment and hosted bytes.

## Ownership and exclusions
Use existing dev only; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Preserve 223 teams, 2,676 players, six formations, four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no device/online-hosting claim.

## Evidence and blockers
- Pre-feature dev head: 3ac5028e50d899246affa3aafba331596295cac5; main: d2e993472304110243ddaf39b751cb444bcbd627.
- Previous .484 Modular QA #46513018209 passed 3,193/3,193 Node tests. Census #46513018223 had a confirmed browser-0 fixture failure at the undefined baselineSupportTarget; repaired on dev by 3ac5028. Other exact .484 shards were not certified as a complete Census.
- Current .485 exact-head Actions results must be inspected. The available connected GitHub Actions wrapper exposes run jobs by run ID and PR-filtered commit runs, but not the repository-wide REST actions/runs listing; do not claim a complete run-list audit from it.
- GitHub REST previously reported `main.protected=false`; #87 remains open. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.
