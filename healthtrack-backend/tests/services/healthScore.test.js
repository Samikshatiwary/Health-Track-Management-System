const { calculateHealthScore } = require('../../services/healthScore');

const baseCtx = {
  metrics: [],
  bmi: null,
  isDiabetic: false,
  diabetesSummary: null,
  adherence: null,
  latestLabs: null,
  age: null,
  lastCompletedAppointment: null,
};

describe('healthScore.calculateHealthScore', () => {
  it('returns null composite when no data is available', () => {
    const result = calculateHealthScore(baseCtx);
    expect(result.composite).toBeNull();
    expect(result.confidence).toBe(0);
  });

  it('uses BMI alone with confidence < 1 when nothing else is provided', () => {
    const result = calculateHealthScore({ ...baseCtx, bmi: 22 });
    expect(result.composite).toBe(100);
    expect(result.confidence).toBeLessThan(1);
    expect(result.components.bmi).toBe(100);
  });

  it('penalizes BMI far from 22 symmetrically', () => {
    const low = calculateHealthScore({ ...baseCtx, bmi: 16 });
    const high = calculateHealthScore({ ...baseCtx, bmi: 28 });
    expect(low.components.bmi).toBe(high.components.bmi);
  });

  it('scores excellent BP near 110/70', () => {
    const ctx = {
      ...baseCtx,
      metrics: [
        { date: new Date(), bloodPressure: { systolic: 110, diastolic: 70 } },
        { date: new Date(), bloodPressure: { systolic: 115, diastolic: 75 } },
      ],
    };
    const result = calculateHealthScore(ctx);
    expect(result.components.bp).toBeGreaterThanOrEqual(85);
  });

  it('scores poor BP for hypertensive readings', () => {
    const ctx = {
      ...baseCtx,
      metrics: [
        { date: new Date(), bloodPressure: { systolic: 170, diastolic: 110 } },
      ],
    };
    const result = calculateHealthScore(ctx);
    expect(result.components.bp).toBeLessThan(50);
  });

  it('maps diabetic TIR directly to glucose component', () => {
    const result = calculateHealthScore({
      ...baseCtx,
      isDiabetic: true,
      diabetesSummary: { glucose: { count: 30, timeInRange: 72 } },
    });
    expect(result.components.glucose).toBe(72);
  });
});
