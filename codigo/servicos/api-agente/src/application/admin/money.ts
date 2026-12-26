export const dollars = (value: number): string => `USD ${value.toFixed(2).replace('.', ',')}`;
