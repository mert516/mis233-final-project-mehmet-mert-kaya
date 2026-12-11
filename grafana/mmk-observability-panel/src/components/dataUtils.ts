export function getLastNumericValue(
  values: readonly (number | null | undefined)[]
): number | 'Veri yok' {
  for (let i = values.length - 1; i >= 0; i--) {
    const value = values[i];

    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
  }

  return 'Veri yok';
}