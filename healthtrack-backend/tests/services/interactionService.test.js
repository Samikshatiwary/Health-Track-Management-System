const {
  normalizeDrugName,
  checkPair,
  checkAgainstList,
  checkWithinList,
} = require('../../services/interactionService');

describe('interactionService.normalizeDrugName', () => {
  it('lowercases and trims', () => {
    expect(normalizeDrugName('  Paracetamol  ')).toBe('paracetamol');
  });

  it('strips dosage suffix', () => {
    expect(normalizeDrugName('Paracetamol 500 mg')).toBe('paracetamol');
    expect(normalizeDrugName('Aspirin 75mg')).toBe('aspirin');
  });

  it('strips parentheticals', () => {
    expect(normalizeDrugName('Crocin (Paracetamol)')).toBe('paracetamol');
  });

  it('resolves Indian brand names to ingredients', () => {
    expect(normalizeDrugName('Crocin')).toBe('paracetamol');
    expect(normalizeDrugName('Combiflam')).toBe('ibuprofen');
  });

  it('returns empty for falsy input', () => {
    expect(normalizeDrugName('')).toBe('');
    expect(normalizeDrugName(null)).toBe('');
  });
});

describe('interactionService.checkPair', () => {
  it('returns null when drugs are unrelated', () => {
    expect(checkPair('paracetamol', 'vitamin-c')).toBeNull();
  });

  it('returns null when both drugs normalize to the same ingredient', () => {
    expect(checkPair('Crocin', 'Paracetamol 500 mg')).toBeNull();
  });

  it('detects warfarin + aspirin interaction regardless of order', () => {
    const a = checkPair('warfarin', 'aspirin');
    const b = checkPair('aspirin', 'warfarin');
    expect(a).not.toBeNull();
    expect(b).not.toBeNull();
    expect(a.severity).toBe(b.severity);
  });

  it('detects an interaction when one side is a brand name', () => {
    // Ecosprin is an Indian brand for aspirin.
    const hit = checkPair('Ecosprin 75mg', 'warfarin');
    expect(hit).not.toBeNull();
    expect(hit.ingredientA === 'aspirin' || hit.ingredientB === 'aspirin').toBe(true);
  });
});

describe('interactionService.checkAgainstList', () => {
  it('returns warnings tagged with existing medicine id', () => {
    const existing = [
      { _id: 'm1', name: 'Warfarin' },
      { _id: 'm2', name: 'Vitamin C' },
    ];
    const warnings = checkAgainstList('Aspirin', existing);
    expect(warnings.length).toBe(1);
    expect(warnings[0].againstMedicineId).toBe('m1');
  });

  it('returns empty array when no interactions', () => {
    expect(checkAgainstList('Vitamin C', [{ _id: 'm1', name: 'Vitamin D' }])).toEqual([]);
  });
});

describe('interactionService.checkWithinList', () => {
  it('finds every conflicting pair', () => {
    const meds = [
      { _id: '1', name: 'Warfarin' },
      { _id: '2', name: 'Aspirin' },
      { _id: '3', name: 'Vitamin C' },
    ];
    const warnings = checkWithinList(meds);
    expect(warnings.length).toBeGreaterThanOrEqual(1);
    const ids = warnings.flatMap((w) => [w.medicineAId, w.medicineBId]);
    expect(ids).toContain('1');
    expect(ids).toContain('2');
  });
});
