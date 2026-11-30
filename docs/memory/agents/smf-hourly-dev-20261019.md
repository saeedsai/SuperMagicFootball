# SuperMagicFootball — smf-hourly-dev-20261019
**Agent ID:** `smf-hourly-dev-20261019`
Updated: 2026-11-30

## Mission
Deliver player-facing football gameplay, counterplay, existing-player graphics, goalkeeper, Player Studio and Career/Cup improvements. Preserve 223 teams / 2,676 players and ordering/ratios, six formations, four actions, compatible saves and offline play.

## Current checkpoint
- Candidate 0.12.81.475 — AI-THIRD-MAN-FIRST-TOUCH-READINESS-01.
- The complementary third-man support-run selector now excludes teammates with active or invalid firstTouchControlTimer. A ready alternative can take the lane; the original player becomes eligible when the timer clears. Settling teammates remain physical occupants in lane-crowding calculations.
- .474 added first-touch readiness to non-human fallback PASS candidate selection while preserving explicit human PASS. Its exact-head Modular QA and Full Regression Census #46435912220/#46435912325 were launched; latest observed state at checkpoint update: both in progress, Census preflight running. No .474 certification yet.
- .475 adds a focused mirrored Node regression and actual-GameEngine desktop/simulated-touch browser coverage for settling-only, ready-alternative and timer-clear cases.

## Next smallest action
Inspect .475 Modular QA and exact-head Census. Fix any confirmed first-touch, through-ball, pass-cover or hosted-smoke failures without weakening acceptance criteria. Continue with the next unfinished gameplay or goalkeeper increment after the exact-head gate is green.

## Ownership and exclusions
Work directly on existing dev; no new branch, force-push, history rewrite, review/security/CI bypass or manual main promotion. Edit only permitted shared files and this agent's checkpoint. Preserve 223 teams, 2,676 players, six formations, exactly four actions, saves, offline/PWA and ten Career/Cup slots. No unapproved concept heroes, copied graphics, roster/stat edits or schema changes. No routine LAN/P2P work absent confirmed regression. Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open; no physical-device or authenticated online-hosting claim.

## Evidence
- Pre-edit dev SHA: `0b8f3c3f27105ab104866db98b32bc591825ef35`; main SHA observed: `d2e993472304110243ddaf39b751cb444bcbd627`.
- Candidate .475 is dev-only until exact-head Modular QA, all four Node/four Chromium Census shards, QA-gated promotion and independent Pages/hosted-byte verification pass.
- GitHub REST reports `dev.protected=false` and `main.protected=false`; #87 remains open. #86 and #48 remain open.

## Cleanup
Keep this checkpoint below 4 KiB and update only this agent's file.