import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeFood, normalizeProfile, validateNutrients } from '../nutrition.js';

const validValues = { calories: '250', sugar: '4.5', sodium: '200', fibre: '5' };

test('accepts finite per-serving values and parses decimals', () => {
  const result = validateNutrients(validValues);
  assert.equal(result.ok, true);
  assert.deepEqual(result.values, { calories: 250, sugar: 4.5, sodium: 200, fibre: 5 });
});

test('rejects a missing field with a field-specific explanation', () => {
  const result = validateNutrients({ ...validValues, sodium: ' ' });
  assert.equal(result.ok, false);
  assert.deepEqual(result.errors[0], { field: 'sodium', message: 'Sodium is required.' });
});

test('rejects non-finite and malformed values', () => {
  for (const value of ['NaN', 'Infinity', '-Infinity', '10mg']) {
    assert.equal(validateNutrients({ ...validValues, sugar: value }).ok, false, value);
  }
});

test('rejects negative and out-of-range values', () => {
  assert.match(validateNutrients({ ...validValues, fibre: '-0.1' }).errors[0].message, /between 0 and 1000/);
  assert.match(validateNutrients({ ...validValues, sodium: '50001' }).errors[0].message, /between 0 and 50000/);
});

test('accepts inclusive field boundaries', () => {
  assert.equal(validateNutrients({ calories: '0', sugar: '1000', sodium: '50000', fibre: '1000' }).ok, true);
});

test('normalizes only known, unique profile values', () => {
  assert.deepEqual(normalizeProfile(['heart', 'unknown', 'heart', 1, 'allergy']), ['heart', 'allergy']);
  assert.deepEqual(normalizeProfile('heart'), []);
});

test('returns a bounded score and safe display strings', () => {
  const result = analyzeFood({ name: '<script>alert(1)</script>', ...validValues });
  assert.ok(result.score >= 18 && result.score <= 96);
  assert.equal(result.title, '<script>alert(1)</script>: per-serving comparison');
  assert.match(result.explanation, /non-clinical comparison heuristic/);
});

test('scores higher fibre better while holding other values constant', () => {
  const lowFibre = analyzeFood({ ...validValues, fibre: 0 }).score;
  const highFibre = analyzeFood({ ...validValues, fibre: 5 }).score;
  assert.ok(highFibre > lowFibre);
});

test('flags selected priorities without diagnosing or claiming detection', () => {
  const result = analyzeFood({ ...validValues, sodium: 400, sugar: 10 }, ['heart', 'allergy']);
  assert.ok(result.flags.some((flag) => /saturated fat/.test(flag.text)));
  assert.ok(result.flags.some((flag) => /does not detect allergens/.test(flag.text)));
  assert.equal(result.flags.some((flag) => /diagnos/.test(flag.text)), false);
});

test('rejects invalid data when analysis is called directly', () => {
  assert.throws(() => analyzeFood({ ...validValues, calories: ' ' }), TypeError);
});
