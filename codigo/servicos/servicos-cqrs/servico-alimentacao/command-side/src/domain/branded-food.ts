/** Id of a branded product of Open Food Facts: `off-` and the 14-digit code (RN-ALI-ALIMENTO-022). */
export const BRANDED_PREFIX = 'off-';
/** The code in any of its lengths. */
export const brandedIdOf = (barcode: string): string => `${BRANDED_PREFIX}${barcode.padStart(14, '0')}`;
/** The 14-digit code an id is made of. */
export const barcodeOfBranded = (foodId: string): string => foodId.slice(BRANDED_PREFIX.length);
export const isBrandedId = (foodId: string): boolean => foodId.startsWith(BRANDED_PREFIX);
/** The part of the table a product lives in: the last two digits of its id spread them over 100 partitions. */
export const shardOf = (foodId: string): string => foodId.slice(-2);
