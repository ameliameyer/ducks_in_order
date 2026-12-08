# Curriculum quality assurance

Run `python tests/validate_curriculum.py` and `node --check js/interactive-lab.js` locally. The GitHub Actions workflow runs on main pushes, pull requests and manual dispatch. It uses read-only repository permissions.

Blocking checks: unique catalog and Academy IDs, available lesson files and required fields, rubric totals, capstone prerequisites, top-level relative HTML links, actual execution of the synthetic dataset generator, expected row counts, fixture anomalies and deterministic regeneration, JavaScript syntax.

Review-only flags: invalid/missing lesson quizzes and syntax failures in Python-looking snippets. Examples may be prose, SQL, pseudocode or incomplete fragments. These flags require manual classification; they are not silently counted as passed. The validator does not execute arbitrary lesson snippets, query external links or test browser interactions. Academic correctness, model results, accessibility and cloud synchronization require separate tests.

The workflow reports failures; it does not currently gate the independent GitHub Pages deployment or enforce branch protection. No personal data or credentials are required.
