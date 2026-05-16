/**
 * Diabetes statistics helpers.
 *
 * Computes summary metrics that diabetic UX hinges on:
 *   - average glucose
 *   - time-in-range (% of readings in [low, high])
 *   - hypoglycemia event count (readings < hypoThreshold)
 *   - hyperglycemia event count (readings > targetHigh)
 *   - estimated A1c — Nathan formula: eA1c (%) = (avg_mg_dL + 46.7) / 28.7
 *   - total daily insulin (basal vs bolus split)
 *
 * All readings expected in mg/dL. Convert before passing if user prefers mmol/L.
 */

const summarizeGlucose = (readings, settings) => {
  const targetLow = settings?.targetLow ?? 80;
  const targetHigh = settings?.targetHigh ?? 180;
  const hypoThreshold = settings?.hypoThreshold ?? 70;

  if (!readings.length) {
    return {
      count: 0,
      average: null,
      min: null,
      max: null,
      timeInRange: null,
      timeBelowRange: null,
      timeAboveRange: null,
      hypoEvents: 0,
      hyperEvents: 0,
      eA1c: null,
    };
  }

  let sum = 0;
  let inRange = 0;
  let below = 0;
  let above = 0;
  let hypoEvents = 0;
  let hyperEvents = 0;
  let min = Infinity;
  let max = -Infinity;

  for (const r of readings) {
    const v = r.value;
    sum += v;
    if (v < min) min = v;
    if (v > max) max = v;
    if (v < hypoThreshold) hypoEvents++;
    if (v > targetHigh) hyperEvents++;
    if (v >= targetLow && v <= targetHigh) inRange++;
    else if (v < targetLow) below++;
    else above++;
  }

  const average = sum / readings.length;
  const eA1c = Math.round(((average + 46.7) / 28.7) * 10) / 10;

  return {
    count: readings.length,
    average: Math.round(average * 10) / 10,
    min,
    max,
    timeInRange: Math.round((inRange / readings.length) * 1000) / 10,
    timeBelowRange: Math.round((below / readings.length) * 1000) / 10,
    timeAboveRange: Math.round((above / readings.length) * 1000) / 10,
    hypoEvents,
    hyperEvents,
    eA1c,
  };
};

const summarizeInsulin = (doses) => {
  if (!doses.length) {
    return { totalUnits: 0, basalUnits: 0, bolusUnits: 0, count: 0 };
  }
  let basal = 0;
  let bolus = 0;
  for (const d of doses) {
    if (d.type === 'basal') basal += d.units;
    else bolus += d.units;
  }
  return {
    count: doses.length,
    totalUnits: Math.round((basal + bolus) * 10) / 10,
    basalUnits: Math.round(basal * 10) / 10,
    bolusUnits: Math.round(bolus * 10) / 10,
  };
};

module.exports = { summarizeGlucose, summarizeInsulin };
