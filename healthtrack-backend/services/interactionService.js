const interactions = require('../data/drugInteractions.json');
const aliases = require('../data/drugAliases.json');

// Reverse-index aliases → ingredient for O(1) lookup
const aliasToIngredient = (() => {
  const map = new Map();
  for (const [ingredient, brands] of Object.entries(aliases)) {
    map.set(ingredient.toLowerCase(), ingredient.toLowerCase());
    for (const brand of brands) {
      map.set(brand.toLowerCase(), ingredient.toLowerCase());
    }
  }
  return map;
})();

// Index pair-keyed interactions for O(1) lookup. Pair key is "a|b" sorted.
const pairKey = (a, b) => [a, b].sort().join('|');
const interactionIndex = (() => {
  const map = new Map();
  for (const entry of interactions) {
    const a = entry.a.toLowerCase();
    const b = entry.b.toLowerCase();
    map.set(pairKey(a, b), { ...entry, a, b });
  }
  return map;
})();

/**
 * Normalize a medicine name into its canonical ingredient.
 * Strips dosage suffixes ("500 mg", "10mg"), strips parentheticals, lowercases,
 * trims, and resolves brand names via the alias map.
 */
const normalizeDrugName = (raw = '') => {
  if (!raw) return '';
  let name = String(raw).toLowerCase().trim();
  // remove parentheticals: "Crocin (Paracetamol)" → "crocin"
  name = name.replace(/\([^)]*\)/g, '').trim();
  // strip trailing dosage info like "500 mg", "10 mg/ml", "1 g"
  name = name
    .replace(/\b\d+(\.\d+)?\s*(mg|mcg|g|ml|iu|%)\b.*$/i, '')
    .trim();
  // collapse multiple spaces
  name = name.replace(/\s+/g, ' ');
  return aliasToIngredient.get(name) || name;
};

/**
 * Check a single pair of drug names. Returns the interaction record (or null).
 */
const checkPair = (drugA, drugB) => {
  const a = normalizeDrugName(drugA);
  const b = normalizeDrugName(drugB);
  if (!a || !b || a === b) return null;
  const hit = interactionIndex.get(pairKey(a, b));
  if (!hit) return null;
  return {
    drugA,
    drugB,
    ingredientA: a,
    ingredientB: b,
    severity: hit.severity,
    description: hit.description,
  };
};

/**
 * Check one new drug against a list of existing medicines.
 * Each existing medicine should be `{ _id, name }`.
 * Returns an array of warnings tagged with the existing medicine's id.
 */
const checkAgainstList = (candidateName, existingMedicines = []) => {
  const warnings = [];
  for (const med of existingMedicines) {
    const hit = checkPair(candidateName, med.name);
    if (hit) {
      warnings.push({
        ...hit,
        againstMedicineId: med._id,
        againstMedicineName: med.name,
      });
    }
  }
  return warnings;
};

/**
 * Check every pair within a list of medicines. Returns warnings for each
 * conflicting pair. Used by the "active medicines" warning banner.
 */
const checkWithinList = (medicines = []) => {
  const warnings = [];
  for (let i = 0; i < medicines.length; i++) {
    for (let j = i + 1; j < medicines.length; j++) {
      const hit = checkPair(medicines[i].name, medicines[j].name);
      if (hit) {
        warnings.push({
          ...hit,
          medicineAId: medicines[i]._id,
          medicineBId: medicines[j]._id,
        });
      }
    }
  }
  return warnings;
};

module.exports = {
  normalizeDrugName,
  checkPair,
  checkAgainstList,
  checkWithinList,
};
