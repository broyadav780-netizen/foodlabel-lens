# FoodLabel Lens

**Live demo:** https://broyadav780-netizen.github.io/foodlabel-lens/

A responsive, manual-entry prototype for comparing sample or user-entered nutrition values. It does not scan or verify product packaging.

## Test the demo

1. Select **Try sample values**, then choose a sample product.
2. Review the explicitly illustrative indicator and the values used.
3. Enter manual nutrient values and compare them on a consistent per-serving basis.
4. Try a blank, negative, or out-of-range value; the app should show an error and clear stale results.
5. Resize to a narrow viewport and check that navigation and comparison cards fit.

The browser smoke test is a manual-entry UI check, not a product-label or medical accuracy test.

## Current scope

- Inputs: product name, calories, total sugar, sodium, and fibre per serving. Blank, negative, non-numeric, and out-of-range nutrient values are rejected.
- Sample values are examples, not verified current product labels. Manual values are not checked against a package or external database.
- There is no image upload, OCR, ingredient parsing, additive detection, allergen detection, AI model, or external analysis API.
- The displayed indicator and thresholds are unvalidated prototype calculations. Profile selections only add reminders based on entered numbers; they do not assess medical suitability.
- Preference data stays in this browser's local storage. Do not enter sensitive health details.

## Run locally

Open `index.html` in a browser or serve this folder with a static file server. No build step or external runtime dependency is required.

## Safety

This prototype does not diagnose, prescribe, or replace advice from a qualified clinician or dietitian. Always check the full package label, especially for allergies, additives, and serving sizes.
