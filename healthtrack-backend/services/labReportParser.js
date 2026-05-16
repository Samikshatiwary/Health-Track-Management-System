const biomarkers = require('../data/biomarkers.json');

/**
 * Lab report parser.
 *
 * Strategy:
 *   1. Walk the OCR text line by line.
 *   2. Normalize each line (lowercase, strip periods, collapse whitespace) and
 *      look for any known biomarker alias as a whole-word match.
 *   3. Extract the first numeric value from the original line as the result.
 *   4. Try to pick up the unit and a printed reference range (e.g. "12 - 16",
 *      "<150", ">40"). Fall back to the canonical reference from biomarkers.json
 *      if the report didn't print one.
 *   5. Compare the value to the range to set a flag (low / normal / high /
 *      critical-low / critical-high).
 *
 * This is intentionally lossy and rule-based — the user reviews the output
 * before saving, so we err on the side of recall, not precision.
 */

const normalize = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/\./g, '')
    .replace(/\s+/g, ' ')
    .trim();

// Pre-build the alias → biomarker index, sorted longest-alias-first so that
// "fasting blood sugar" wins over "blood sugar" on the same line.
const aliasIndex = (() => {
  const entries = [];
  for (const bio of biomarkers) {
    for (const alias of bio.aliases) {
      entries.push({ alias: normalize(alias), biomarker: bio });
    }
  }
  entries.sort((a, b) => b.alias.length - a.alias.length);
  return entries;
})();

const NUMBER_RE = /(-?\d+(?:[.,]\d+)?)/;

const RANGE_PATTERNS = [
  /(\d+(?:[.,]\d+)?)\s*[-–to]+\s*(\d+(?:[.,]\d+)?)/i,
  /<\s*(\d+(?:[.,]\d+)?)/,
  />\s*(\d+(?:[.,]\d+)?)/,
];

const UNIT_PATTERNS = [
  /\b(mg\/?d[lL])\b/,
  /\b(g\/?d[lL])\b/,
  /\b(u\/?l)\b/i,
  /\b(meq\/?l)\b/i,
  /\b(uiu\/?ml)\b/i,
  /\b(ng\/?ml)\b/i,
  /\b(pg\/?ml)\b/i,
  /\b(ug\/?d[lL])\b/i,
  /\b(ml\/?min)\b/i,
  /\b(fl)\b/i,
  /(%)/,
  /\b(million\/?u[lL])\b/i,
  /\b(x?10\^3\/?u[lL])\b/i,
];

const findBiomarker = (line) => {
  const norm = normalize(line);
  for (const entry of aliasIndex) {
    const idx = norm.indexOf(entry.alias);
    if (idx === -1) continue;
    const before = idx === 0 ? '' : norm[idx - 1];
    const after =
      idx + entry.alias.length >= norm.length ? '' : norm[idx + entry.alias.length];
    if (/[a-z0-9]/.test(before) || /[a-z0-9]/.test(after)) continue;
    return entry.biomarker;
  }
  return null;
};

const parseValue = (line) => {
  const m = line.match(NUMBER_RE);
  if (!m) return null;
  const v = parseFloat(m[1].replace(',', '.'));
  return Number.isFinite(v) ? v : null;
};

const parseUnit = (line) => {
  for (const re of UNIT_PATTERNS) {
    const m = line.match(re);
    if (m) return m[1];
  }
  return null;
};

const parseReferenceRange = (line) => {
  for (const re of RANGE_PATTERNS) {
    const m = line.match(re);
    if (!m) continue;
    if (m.length >= 3 && m[2] !== undefined) {
      const low = parseFloat(m[1].replace(',', '.'));
      const high = parseFloat(m[2].replace(',', '.'));
      if (Number.isFinite(low) && Number.isFinite(high)) {
        return { low, high };
      }
    } else {
      const num = parseFloat(m[1].replace(',', '.'));
      if (!Number.isFinite(num)) continue;
      if (line.includes('<')) return { low: 0, high: num };
      if (line.includes('>')) return { low: num, high: 9999 };
    }
  }
  return null;
};

const canonicalRange = (bio, gender = 'default') => {
  const ref = bio.ref || {};
  const range = ref[gender] || ref.default || ref.male || ref.female;
  if (!range) return null;
  return { low: range[0], high: range[1] };
};

const determineFlag = (value, ref) => {
  if (!ref || !Number.isFinite(ref.low) || !Number.isFinite(ref.high)) {
    return 'unknown';
  }
  // crude "critical" tier — values outside ±50% of the range
  if (ref.low > 0 && value < ref.low * 0.5) return 'critical-low';
  if (ref.high < 9999 && value > ref.high * 1.5) return 'critical-high';
  if (value < ref.low) return 'low';
  if (value > ref.high) return 'high';
  return 'normal';
};

const parseLabReport = (rawText, { gender = 'default' } = {}) => {
  const found = new Map();
  const lines = String(rawText || '').split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.length < 3) continue;

    const bio = findBiomarker(line);
    if (!bio) continue;

    const value = parseValue(line);
    if (value === null) continue;

    const unit = parseUnit(line);
    const printedRange = parseReferenceRange(line);
    const ref = printedRange || canonicalRange(bio, gender);
    const flag = determineFlag(value, ref);

    // first hit wins per biomarker — lab reports rarely repeat
    if (!found.has(bio.key)) {
      found.set(bio.key, {
        biomarker: bio.key,
        label: bio.label,
        category: bio.category,
        value,
        unit: unit || bio.unit,
        referenceRange: ref,
        flag,
        rawLine: line,
      });
    }
  }

  return Array.from(found.values());
};

const listBiomarkers = () =>
  biomarkers.map((b) => ({
    key: b.key,
    label: b.label,
    category: b.category,
    unit: b.unit,
    ref: b.ref,
  }));

module.exports = { parseLabReport, listBiomarkers, determineFlag };
