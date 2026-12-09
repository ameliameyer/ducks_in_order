# Academy syllabus and preliminary coverage audit

Reviewed 2026-12-08. This is a topic-level comparison, not a verification of every lesson's accuracy or depth.

Sources: [Berkeley Data 100](https://ds100.org/), [ISL Python](https://www.statlearning.com/), [scikit-learn MOOC](https://inria.github.io/scikit-learn-mooc/toc.html).

Berkeley: question framing, cleaning, EDA, inference and prediction mapped to stages 1–5. ISL: regression, classification, resampling, regularization, trees, SVM, unsupervised learning, survival and multiple testing mapped to stages 3–10. scikit-learn MOOC: preprocessing, evaluation, model selection and interpretation mapped to stages 1, 4, 5 and 7.

Gaps requiring explicit lessons or depth checks: data collection and measurement error; distance metrics and feature scaling; numerical and categorical preprocessing pipelines; loss functions and bias–variance; learning curves and nested cross-validation; nonlinear regression and splines; Gaussian mixture models; end-to-end independent capstones. Do not claim mastery from a completion flag.

Lesson acceptance standard: objectives, prerequisites, concept, mathematical intuition, worked example, step-by-step explanation, code where relevant, assumptions, failure modes, independent practice, reference solution, transfer exercise and written sources. No required videos or paid reading. Preserve existing lesson IDs and cloud storage keys. Existing content is available but not individually audited.

## Corrective coverage update

88 core lessons and 17 optional specializations; 205 reference catalog entries. Added nonlinear regression and splines (including additive models), LDA/QDA, and bias–variance and learning/validation curves. Existing cross-validation lesson includes executable nested-CV example; existing feature engineering lesson includes mixed numeric/categorical ColumnTransformer example. Their presence is verified by inspection, not execution. Six capstones, nine Academy mastery assessments and thirteen interactive demos have been authored. Independent mathematical, execution, accessibility and live-browser verification remain open. Counts describe content availability, not certification.

## Instructional quality standard — worked-example revision

The first framing lesson now uses a decision-first worked case, with explicit questions, reasoning, operational definitions, calculation, method selection and a distinct transfer problem. For subsequent lesson audits, require explanation of why each step matters, what can go wrong, and how to choose a method, not just an algorithm or list of terms. Use readable prose for non-code examples. This is the first revised lesson, not a completed whole-curriculum depth audit.

## Project lifecycle organization
The 88 core and 17 optional lesson IDs are preserved and reordered by project lifecycle. Stage-specific tool refreshers link to existing catalog entries and do not count as additional core requirements. Mathematics is introduced near its application. Reporting and privacy are considered from the start, and the process is iterative. Personal resources are saved by stable stage ID and optional lesson ID via the existing account-scoped store. Individual lesson depth remains subject to review.
