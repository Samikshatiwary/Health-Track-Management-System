const { runPrecautions } = require('../../services/precautionsService');

const baseProfile = {
  diabetesSettings: { enabled: false },
  lifeStage: 'normal',
  dateOfBirth: new Date('1990-01-01'),
};

describe('precautionsService.runPrecautions', () => {
  it('returns no rules when there are no triggers', () => {
    const result = runPrecautions({
      profile: baseProfile,
      activeMeds: [],
      recentMetrics: [],
      latestLabs: null,
    });
    expect(result.count).toBe(0);
    expect(result.triggers).toEqual([]);
    expect(Object.values(result.byCategory).flat()).toEqual([]);
  });

  it('surfaces warfarin precautions when warfarin is active', () => {
    const result = runPrecautions({
      profile: baseProfile,
      activeMeds: [{ name: 'Warfarin 5mg' }],
      recentMetrics: [],
      latestLabs: null,
    });
    expect(result.count).toBeGreaterThan(0);
    expect(result.triggers).toContainEqual({ type: 'medicine', value: 'warfarin' });
    expect(result.all.some((r) => r.id === 'warfarin-nsaids')).toBe(true);
  });

  it('dedupes triggers when multiple brands map to one ingredient', () => {
    const result = runPrecautions({
      profile: baseProfile,
      activeMeds: [{ name: 'Crocin 500' }, { name: 'Dolo 650' }],
      recentMetrics: [],
      latestLabs: null,
    });
    const paraTriggers = result.triggers.filter(
      (t) => t.type === 'medicine' && t.value === 'paracetamol'
    );
    expect(paraTriggers.length).toBe(1);
  });

  it('auto-detects hypertension from elevated recent BP', () => {
    const recentMetrics = [
      { date: new Date(), bloodPressure: { systolic: 145, diastolic: 92 } },
      { date: new Date(), bloodPressure: { systolic: 150, diastolic: 95 } },
    ];
    const result = runPrecautions({
      profile: baseProfile,
      activeMeds: [],
      recentMetrics,
      latestLabs: null,
    });
    expect(result.triggers).toContainEqual({
      type: 'condition',
      value: 'hypertension',
    });
  });

  it('auto-detects diabetes from HbA1c >= 6.5', () => {
    const result = runPrecautions({
      profile: baseProfile,
      activeMeds: [],
      recentMetrics: [],
      latestLabs: { hba1c: { value: 7.4, flag: 'high' } },
    });
    expect(result.triggers).toContainEqual({
      type: 'condition',
      value: 'diabetes',
    });
  });

  it('surfaces pregnancy precautions when lifeStage is pregnant', () => {
    const result = runPrecautions({
      profile: { ...baseProfile, lifeStage: 'pregnant' },
      activeMeds: [],
      recentMetrics: [],
      latestLabs: null,
    });
    expect(result.triggers).toContainEqual({
      type: 'lifeStage',
      value: 'pregnant',
    });
    expect(result.count).toBeGreaterThan(0);
  });
});
