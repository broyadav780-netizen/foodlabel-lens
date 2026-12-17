import { analyzeFood, normalizeProfile, validateNutrients } from './nutrition.js';

const foods = {
  noodles: {
    name: 'Instant noodles', calories: 410, sugar: 3, sodium: 840, fibre: 2,
    swap: 'Masala oats',
    swapText: 'Illustrative alternative only. Compare current package labels and serving sizes.',
  },
  oats: {
    name: 'Masala oats', calories: 176, sugar: 1, sodium: 184, fibre: 5,
    swap: 'Plain oats + vegetables',
    swapText: 'Illustrative alternative only. Compare current package labels and serving sizes.',
  },
  biscuit: {
    name: 'Cream biscuits', calories: 240, sugar: 14, sodium: 160, fibre: 1,
    swap: 'Roasted chana',
    swapText: 'Illustrative alternative only. Compare current package labels and serving sizes.',
  },
};

const sampleIcons = { noodles: '≋', oats: '◒', biscuit: '◌' };
const fields = ['calories', 'sugar', 'sodium', 'fibre'];
const profileKey = 'foodlabel-lens-profile';
const $ = (selector) => document.querySelector(selector);
let profile = loadProfile();
let toastTimer;

function loadProfile() {
  try {
    return normalizeProfile(JSON.parse(localStorage.getItem(profileKey) || '[]'));
  } catch {
    return [];
  }
}

function syncProfileControls() {
  document.querySelectorAll('.checklist input').forEach((input) => {
    input.checked = profile.includes(input.value);
  });
  document.querySelectorAll('.profile-options button').forEach((button) => {
    button.classList.toggle('selected', profile.includes(button.dataset.profile));
  });
}

function renderSamples() {
  const samples = $('#samples');
  for (const [key, food] of Object.entries(foods)) {
    const button = document.createElement('button');
    button.className = 'sample';
    button.type = 'button';
    button.dataset.food = key;
    const icon = document.createElement('span');
    icon.textContent = sampleIcons[key];
    const name = document.createElement('b');
    name.textContent = food.name;
    const action = document.createElement('small');
    action.textContent = 'Try analysis';
    button.append(icon, name, action);
    samples.append(button);
  }
  for (const id of ['compareA', 'compareB']) {
    const select = $(`#${id}`);
    for (const [key, food] of Object.entries(foods)) {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = food.name;
      select.append(option);
    }
  }
}

function renderComparison() {
  const first = foods[$('#compareA').value];
  const second = foods[$('#compareB').value];
  if (!first || !second) return;
  $('#compareNameA').textContent = first.name;
  $('#compareNameB').textContent = second.name;
  const body = $('#compareRows');
  body.replaceChildren();
  const rows = [
    ['Calories', 'calories', 'kcal'],
    ['Sugar', 'sugar', 'g'],
    ['Sodium', 'sodium', 'mg'],
    ['Fibre', 'fibre', 'g'],
  ];
  for (const [label, key, unit] of rows) {
    const row = document.createElement('tr');
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = label;
    const a = document.createElement('td');
    const b = document.createElement('td');
    a.textContent = `${first[key]} ${unit}`;
    b.textContent = `${second[key]} ${unit}`;
    row.append(heading, a, b);
    body.append(row);
  }

  const priority = profile.includes('allergy')
    ? 'allergy'
    : profile.includes('heart') || profile.includes('kidney')
      ? 'sodium'
      : profile.includes('diabetes') ? 'sugar' : 'score';
  if (priority === 'allergy') {
    $('#compareSummary').textContent = 'Ingredient and allergen data are not available for these examples. Check the full package statements yourself.';
  } else if (priority === 'score') {
    const aScore = analyzeFood(first, profile).score;
    const bScore = analyzeFood(second, profile).score;
    const winner = aScore === bScore ? 'Both examples have the same heuristic score.' : `${aScore > bScore ? first.name : second.name} has the higher illustrative score (${Math.max(aScore, bScore)} vs ${Math.min(aScore, bScore)}).`;
    $('#compareSummary').textContent = `${winner} The score is not a health rating.`;
  } else {
    const valueA = first[priority];
    const valueB = second[priority];
    const lower = valueA === valueB ? 'The sample values are equal.' : `${valueA < valueB ? first.name : second.name} has less ${priority} per serving (${Math.min(valueA, valueB)} vs ${Math.max(valueA, valueB)} ${priority === 'sodium' ? 'mg' : 'g'}).`;
    $('#compareSummary').textContent = `${lower} This is a label comparison, not medical guidance.`;
  }
}

function toast(message) {
  const node = $('#toast');
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('show'), 2600);
}

function clearInputError() {
  const error = $('#inputError');
  error.textContent = '';
  error.hidden = true;
  document.querySelectorAll('#manualForm input').forEach((input) => {
    input.removeAttribute('aria-invalid');
  });
}

function showInputError(message, fieldId) {
  const input = fieldId ? $(`#${fieldId}`) : null;
  const error = $('#inputError');
  error.textContent = message;
  error.hidden = false;
  $('#result').classList.add('hidden');
  if (input) {
    input.setAttribute('aria-invalid', 'true');
    input.focus();
  }
}

function getManualValues() {
  const raw = Object.fromEntries(fields.map((id) => [id, $(`#${id}`).value]));
  return validateNutrients(raw);
}

function renderFlags(flags) {
  const container = $('#flags');
  container.replaceChildren();
  for (const item of flags) {
    const flag = document.createElement('span');
    flag.className = `flag ${item.kind}`;
    flag.textContent = item.text;
    container.append(flag);
  }
}

function renderResult(food) {
  const result = analyzeFood(food, profile);
  $('#score').textContent = result.score;
  $('#scoreRing').style.background = `conic-gradient(var(--lime) 0 ${result.score}%,#3e6d5e ${result.score}%)`;
  $('#verdict').textContent = result.verdict;
  $('#resultTitle').textContent = result.title;
  $('#resultText').textContent = result.explanation;
  renderFlags(result.flags);
  $('#swapTitle').textContent = food.swap;
  $('#swapText').textContent = food.swapText;
  $('#result').classList.remove('hidden');
  $('#result').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function setFormValues(food) {
  $('#foodName').value = food.name;
  for (const id of fields) $(`#${id}`).value = food[id];
  clearInputError();
}

syncProfileControls();
renderSamples();

document.querySelectorAll('#startScan, #demoScan').forEach((button) => {
  button.addEventListener('click', () => $('#scanner').scrollIntoView());
});

$('#openProfile').addEventListener('click', () => $('#profileDialog').showModal());

document.querySelectorAll('.profile-options button').forEach((button) => {
  button.addEventListener('click', () => {
    profile = normalizeProfile([button.dataset.profile]);
    try {
      localStorage.setItem(profileKey, JSON.stringify(profile));
    } catch {
      toast('Profile selected for this visit; browser storage is unavailable.');
    }
    syncProfileControls();
    renderComparison();
    toast(`${button.querySelector('b').textContent} lens selected`);
  });
});

$('#samples').addEventListener('click', (event) => {
  const button = event.target.closest('.sample');
  if (!button) return;
  const food = foods[button.dataset.food];
  if (!food) return;
  setFormValues(food);
  renderResult(food);
});

$('#manualForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const validated = getManualValues();
  if (!validated.ok) {
    const [first] = validated.errors;
    showInputError(first.message, first.field);
    return;
  }
  clearInputError();
  const name = $('#foodName').value.trim().slice(0, 80) || 'This food';
  renderResult({
    name,
    ...validated.values,
    swap: 'Compare another product',
    swapText: 'Compare similar products per serving and review the complete ingredient and allergen statement.',
  });
});

$('#saveProfile').addEventListener('click', () => {
  profile = normalizeProfile([...document.querySelectorAll('.checklist input:checked')].map((input) => input.value));
  try {
    localStorage.setItem(profileKey, JSON.stringify(profile));
    toast(profile.length ? 'Profile saved; explanations will reflect your selections.' : 'Profile cleared; showing general comparisons.');
  } catch {
    toast('Profile selected for this visit; browser storage is unavailable.');
  }
  syncProfileControls();
  renderComparison();
});

$('#compareA').addEventListener('change', renderComparison);
$('#compareB').addEventListener('change', renderComparison);
renderComparison();
