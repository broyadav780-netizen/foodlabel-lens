export const NUTRIENT_FIELDS = Object.freeze([
  Object.freeze({ id: 'calories', label: 'Calories', max: 10000 }),
  Object.freeze({ id: 'sugar', label: 'Sugar', max: 1000 }),
  Object.freeze({ id: 'sodium', label: 'Sodium', max: 50000 }),
  Object.freeze({ id: 'fibre', label: 'Fibre', max: 1000 }),
]);

const allowedProfiles = new Set(['diabetes', 'heart', 'kidney', 'allergy']);

export function normalizeProfile(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((item) => typeof item === 'string' && allowedProfiles.has(item)))];
}

export function validateNutrients(rawValues) {
  const values = {};
  const errors = [];

  for (const field of NUTRIENT_FIELDS) {
    const raw = rawValues?.[field.id];
    const text = typeof raw === 'number' ? String(raw) : String(raw ?? '').trim();
    if (!text) {
      errors.push({ field: field.id, message: `${field.label} is required.` });
      continue;
    }

    const value = Number(text);
    if (!Number.isFinite(value)) {
      errors.push({ field: field.id, message: `${field.label} must be a finite number.` });
    } else if (value < 0 || value > field.max) {
      errors.push({ field: field.id, message: `${field.label} must be between 0 and ${field.max} per serving.` });
    } else {
      values[field.id] = value;
    }
  }

  return { ok: errors.length === 0, values, errors };
}

function scoreFor({ calories, sugar, sodium, fibre }) {
  const raw = 100
    - Math.min(35, sugar * 2.3)
    - Math.min(35, sodium / 22)
    + Math.min(15, fibre * 3)
    - Math.max(0, (calories - 250) / 18);
  return Math.max(18, Math.min(96, Math.round(raw)));
}

export function analyzeFood(food, selectedProfiles = []) {
  const validated = validateNutrients(food);
  if (!validated.ok) throw new TypeError(validated.errors[0].message);

  const { calories, sugar, sodium, fibre } = validated.values;
  const profiles = normalizeProfile(selectedProfiles);
  const flags = [];

  if (fibre >= 4) flags.push({ kind: 'good', text: `+ ${fibre}g fibre` });
  if (sugar > 8) flags.push({ kind: 'alert', text: `${sugar}g sugar` });
  if (sodium > 300) flags.push({ kind: 'watch', text: `${sodium}mg sodium` });
  if (profiles.includes('diabetes')) flags.push({ kind: 'watch', text: 'Review total carbohydrate and sugar values for your selected priority.' });
  if (profiles.includes('heart')) flags.push({ kind: 'watch', text: 'Review sodium and saturated fat on the package for your selected priority.' });
  if (profiles.includes('kidney')) flags.push({ kind: 'watch', text: 'Review sodium and other nutrients with your care team for your selected priority.' });
  if (profiles.includes('allergy')) flags.push({ kind: 'alert', text: 'Check the complete package ingredient and allergen statement; this tool does not detect allergens.' });
  if (!flags.length) flags.push({ kind: 'good', text: 'No sample threshold flags for these values.' });

  const score = scoreFor(validated.values);
  const name = String(food.name || 'This food').trim().slice(0, 80) || 'This food';
  return {
    score,
    verdict: score > 70 ? 'Higher comparison score' : score > 45 ? 'Middle comparison range' : 'Lower comparison score',
    title: `${name}: per-serving comparison`,
    explanation: 'This prototype score is a simple, non-clinical comparison heuristic. Check the full package label and serving size; it is not medical advice.',
    flags,
  };
}
