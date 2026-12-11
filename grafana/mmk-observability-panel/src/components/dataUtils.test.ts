import { getLastNumericValue } from './dataUtils';

describe('getLastNumericValue', () => {
  it('son sayısal değeri döndürür', () => {
    expect(getLastNumericValue([3, 6, null])).toBe(6);
  });

  it('veri yoksa açıklama döndürür', () => {
    expect(getLastNumericValue([])).toBe('Veri yok');
  });

  it('geçersiz sayıları atlar', () => {
    expect(getLastNumericValue([4, Number.NaN, undefined])).toBe(4);
  });
});