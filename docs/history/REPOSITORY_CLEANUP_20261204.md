# Repository organization and cleanup — 4 December 2026

## Current owner direction

Feature development and the hourly SuperMagicFootball task are paused. Work only on explicitly requested repository hygiene, organization, and behavior-preserving maintenance. Do not start new gameplay, art, roster, UI or Career features. Do not promote, deploy, or resume the schedule without new owner authorization. The current game version is unchanged.

## Active folder boundaries

| Path | Purpose | Cleanup rule |
| --- | --- | --- |
| `src/`, `index.html`, `style.css` | Runtime game and UI | Keep runtime imports and entry paths stable. |
| `assets/`, `data/`, root icons and manifest | Game assets, rosters and PWA | Preserve authored assets, provenance, identities and compatibility. |
| `scripts/` | Build, validation, network/server and data tooling | Keep entry points and schema files; check all consumers before moving or deleting. |
| `tests/` | Node and browser regression coverage | Retain active tests and fixtures; generated outputs belong in ignored locations. |
| `.github/workflows/` | Build, release and quality gates | Preserve gates and required checks. |
| `docs/` | Current contracts, backlog and documented QA evidence | Keep existing links; place new historical-only material in `docs/history/`. |
| `references/` | Source art, authoring studies and provenance | Retain until dependency and ownership checks prove safe removal. |

## Removed temporary output

Three hidden candidate Node logs (510,846 bytes) were removed from the current tree. The release validation summaries remain in `docs/`; the original raw logs remain accessible at the immutable pre-cleanup commit:

- [.candidate_012710_node.log](https://github.com/saeedsai/SuperMagicFootball/blob/7755e45b1c4bb49487544bcd4bef711807e18612/docs/.candidate_012710_node.log)
- [.candidate_012720_node.log](https://github.com/saeedsai/SuperMagicFootball/blob/7755e45b1c4bb49487544bcd4bef711807e18612/docs/.candidate_012720_node.log)
- [.candidate_012730_node.log](https://github.com/saeedsai/SuperMagicFootball/blob/7755e45b1c4bb49487544bcd4bef711807e18612/docs/.candidate_012730_node.log)

The ignore rules now cover hidden candidate logs and common editor/cache scratch files. Existing QA evidence, screenshots, manifests, tests and archived reports are deliberately retained: identical content across dated runs is not proof that the separate evidence paths are disposable. No gameplay, production assets, release metadata or CI workflow was changed. Do not delete historical evidence solely because it is old. Before further folder moves, check imports, build inputs, tests, PWA cache references, deployment paths and documentation links; run applicable checks. Use normal Git commits, never rewrite history.
