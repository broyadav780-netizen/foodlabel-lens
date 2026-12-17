# FoodLabel Lens

FoodLabel Lens is an educational prototype for comparing packaged-food nutrition labels. It accepts sample data or per-serving values entered by a user, shows the inputs behind a simple comparison score, and adds reminders for selected priorities.

**Try on a phone or laptop:** [Open the live FoodLabel Lens demo](https://broyadav780-netizen.github.io/foodlabel-lens/)
**Status:** Frontend prototype; no OCR, medical advice, diagnosis, allergen detection, or food database.

## Features

- Three built-in sample foods and manual per-serving entry.
- Finite-number, required-field, nonnegative, and upper-bound validation.
- Explainable comparison heuristic with visible sugar, sodium, and fibre flags.
- Optional browser-local profile reminders for blood sugar, heart health, kidney care, and allergy label review.
- Side-by-side sample comparison section and illustrative alternatives.
- Interactive per-serving comparison of sample foods with profile-aware nutrient summaries and corrected source values.
- Responsive layout and accessible form errors.
- No account, backend, tracking, external API, or nutrition data upload.

## Run locally

Requires Node.js 20 or newer.

```sh
npm ci
npm test
npm run check
python -m http.server 8000
```

Open http://localhost:8000. The app is static and can also be hosted from the repository root on GitHub Pages.

## How the score works

The score is a small deterministic heuristic that weighs calories, sugar, sodium, and fibre for a single entered serving. It is not a validated nutrition rating. The app does not infer health outcomes and does not replace comparing products on an equal serving basis.

Health-profile settings remain in the current browser's local storage. They are optional display preferences, not a medical profile. The allergy setting only reminds users to check the package; it does not identify allergens.

## Project structure

- `index.html`, `styles.css`, `app.js`: responsive browser interface.
- `nutrition.js`: input validation, profile normalization, and score/flag rules.
- `tests/nutrition.test.js`: offline unit tests for validation and comparison behavior.
- `.github/workflows/ci.yml`: syntax and unit checks on pushes and pull requests.
- `.github/workflows/pages.yml`: GitHub Pages deployment.

## License

MIT. See `LICENSE`.
