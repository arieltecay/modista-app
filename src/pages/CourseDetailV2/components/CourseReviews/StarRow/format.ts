/** 4.5 → "4,5"; 5 → "5". */
export const formatRating = (value: number): string => value.toLocaleString('es-AR', { maximumFractionDigits: 1 });
