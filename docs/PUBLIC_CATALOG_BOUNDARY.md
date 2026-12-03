# Public catalog security boundary

The public site communicates the scope of a 36-lab curriculum without shipping the private implementation of the 33 locked labs.

## Published for every catalog entry

- Stable public catalog ID
- Learning track and module
- Title and public learning objective
- Estimated duration and difficulty
- Short skills list
- Availability state

## Published only for the three free demos

- Guided step definitions
- Target controls and pacing
- Contextual explanations
- Deterministic execution recipes and bundled synthetic demo data
- Interactive simulator routes

## Never included for locked labs

- Steps, instructions, target selectors, or explanations
- Simulation state transitions or execution logic
- Private datasets or curriculum source files
- Learner records, databases, backups, or private Git history

`app/catalog.js` is the metadata boundary. `app/labs.js` is the executable boundary and must contain exactly three labs. Browser tests assert 36 catalog entries, 3 demo mappings, 33 locked entries, and the absence of unapproved fields in every public catalog object.

Before deployment, also inspect the tracked source and generated artifact for database, backup, private-path, and private-curriculum references. The Pages workflow builds a minimal `dist` directory from an explicit runtime allowlist; tests, documentation, package files, and Git metadata are excluded from production.
