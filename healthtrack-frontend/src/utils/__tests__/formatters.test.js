import { describe, it, expect } from 'vitest';
import {
  formatBloodPressure,
  formatBMI,
  formatHeight,
  formatWeight,
  getInitials,
  truncateText,
} from '../formatters';

describe('formatters', () => {
  it('formats blood pressure as systolic/diastolic', () => {
    expect(formatBloodPressure(120, 80)).toBe('120/80');
  });

  it('rounds BMI to one decimal', () => {
    expect(formatBMI(22.456)).toBe('22.5');
    expect(formatBMI(30)).toBe('30.0');
  });

  it('formats height in feet/inches + cm', () => {
    expect(formatHeight(180)).toBe(`5'11" (180 cm)`);
  });

  it('formats weight in kg + lbs', () => {
    expect(formatWeight(70)).toBe('70 kg (154.3 lbs)');
  });

  it('returns two uppercase initials, handles single name', () => {
    expect(getInitials('Asha Verma')).toBe('AV');
    expect(getInitials('asha')).toBe('A');
    expect(getInitials('')).toBe('');
    expect(getInitials(null)).toBe('');
  });

  it('truncates text only when over length', () => {
    expect(truncateText('hello', 10)).toBe('hello');
    expect(truncateText('hello world', 5)).toBe('hello...');
    expect(truncateText('')).toBe('');
  });
});
