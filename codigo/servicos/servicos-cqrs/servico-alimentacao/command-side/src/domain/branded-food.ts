/** Id of a branded product of Open Food Facts: `off-` and the 14-digit code (RN-ALI-ALIMENTO-022). */
export const BRANDED_PREFIX = 'off-';
export const isBrandedId = (foodId: string): boolean => foodId.startsWith(BRANDED_PREFIX);
/** The part of the table a product lives in: the last two digits of its id spread them over 100 partitions. */
export const shardOf = (foodId: string): string => foodId.slice(-2);
