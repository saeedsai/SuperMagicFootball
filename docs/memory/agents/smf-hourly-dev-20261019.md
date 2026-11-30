# smf-hourly-dev-20261019 checkpoint

## Mission
Feature-first work on saeedsai/SuperMagicFootball. Prioritize real player-facing gameplay, graphics/animation, Player Studio, goalkeeper, Magic Trick counterplay, then Career/Cup. Avoid test-only/doc-only churn. If a release gate blocks, repair confirmed failures promptly and continue an independent player-facing increment on existing dev.

## Hard constraints
- Read AGENTS.md, docs/VERSIONING_POLICY.md, docs/memory/README.md, docs/memory/SHARED.md and only this agent checkpoint at each run start.
- Existing dev and main only. No new branches, force-push, history rewrite, review/security/CI bypass or manual main promotion.
- Preserve 223 teams, 2,676 players, order, 12-player roster ratios, six formations, exactly four gameplay actions (Pass/Shoot/Dribble/Jump), compatible saves/offline/PWA, ten Career/Cup slots and SD09.
- New art requires Studio provenance and actual game-scale QA; retain procedural fallback.
- For player-facing releases update the four-field About-only version, release notes, package.json, README heading/banner, VERSIONING_POLICY, sw cache suffix, master backlog and only this <4 KiB checkpoint.
- Require focused Node/Chromium regression and exact-head Modular QA plus four Node/four Chromium Census shards. Do not claim unobserved results.
- Promote only through the existing QA-gated main pipeline. Independently verify main Census, Pages deploy and hosted bytes.
- Keep #87 main protection, #86 Render drift and #48 physical two-phone acceptance open. Do not claim physical-device certification or authenticated online hosting. Avoid routine LAN/P2P work absent confirmed regression.

## Current state — 30 November 2026
- Candidate .469: AI-LIGHTNING-ACTION-READ-CUE-01. resolveLightningTrick shows the existing 0.48s READ cue on confirmed primary/backup JUMP or grounded SHOOT-slide counters. Selected humans retain direct control; CPU counterers use existing 0.42s movement-only follow-through.
- Current dev head: 03d539f8fd0ac17065c25e150ee99481ac587526. Main: d2e993472304110243ddaf39b751cb444bcbd627 (.463). Dev is 8 commits ahead, 0 behind.
- Modular QA #46368846188 passed 3,170 Node tests on .469 head. Census #46368846136 passed preflight, preview and all four Node shards; browser shards 2–3 passed, shards 0–1 failed.
- Browser shard 0 failure was a confirmed test-fixture mismatch: primary turn geometry/direction did not match the passing Node test. Fixture is aligned to the same projected lane point and 44-unit threshold.
- Browser shard 1 failure is selected-human Lightning setup. Its prior combined assertion hid whether activation, target identity or backup ownership failed; diagnostics are expanded. Do not assume production or fixture fault until observed.
- No .469 promotion/deployment. Production remains .463; earlier main Census #46338171839, Pages #46338163360 and hosted-byte smoke passed.
- #87: REST reports main not protected; open. #86: Render commit-trigger drift unresolved; latest live deployment remains 29 Oct API-triggered despite auto-deploy on dev. #48: physical two-phone acceptance open.

## Next action
Run exact-head Modular QA and Full Regression Census after the .469 browser fixture/diagnostic repair. Fix any confirmed failure without weakening acceptance. Then deliver an independent player-facing increment on dev before ending the run. Only promote a green exact head through the existing QA-gated main pipeline; independently verify main Census, Pages deploy and hosted bytes.
