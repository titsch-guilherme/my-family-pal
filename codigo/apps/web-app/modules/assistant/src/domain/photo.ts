// The photo that goes with a request (RN-IA-CONVERSA-018, RN-IA-RECEITA-001, ADR-0055).

/** What the person can choose. What is sent is always a JPEG. */
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/heic', 'image/heif'] as const;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
/** Longest side of what is sent, in pixels. */
export const MAX_PHOTO_SIDE = 2048;
/** Most the service hands to the model, with room to spare. */
export const MAX_SENT_BYTES = 3_500_000;

/** Some systems do not say the type of a HEIC file: then only opening it tells. */
export const isAcceptedPhoto = ({ size, type }: Pick<Blob, 'size' | 'type'>): boolean =>
  size > 0 && size <= MAX_FILE_BYTES && (type === '' || (PHOTO_TYPES as readonly string[]).includes(type));

/** The size that fits, with the same proportions. Never larger than it was. */
export function fitted(width: number, height: number): { readonly width: number; readonly height: number } {
  const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** Outbound port: the photo as it leaves the device, smaller and without metadata. Fails when it cannot be opened here. */
export type ReducePhoto = (file: Blob) => Promise<Blob>;
