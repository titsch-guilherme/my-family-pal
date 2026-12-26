import type { Locale } from './message-request.ts';
import type { ChatRole } from './suggestions.ts';

/** What the model reads. HEIC, also in the contract, is converted on the device (DEC-1520). */
const READABLE_TYPES = ['image/jpeg', 'image/png'] as const;
export type PhotoType = (typeof READABLE_TYPES)[number];

/** Largest image the model takes. The apps reduce every photo to 2,048 px, well below it (ADR-0055 §2). */
export const MAX_PHOTO_BYTES = 3_750_000;

export interface Photo {
  readonly format: 'jpeg' | 'png';
  readonly bytes: Uint8Array;
}

const SIGNATURES = [
  ['jpeg', [0xff, 0xd8, 0xff]],
  ['png', [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
] as const;

export const isReadableType = (contentType: string): contentType is PhotoType => (READABLE_TYPES as readonly string[]).includes(contentType);

/** By the content and not by the declared type; `undefined` when it is no photo the model can read. */
export const photoOf = (bytes: Uint8Array): Photo | undefined => {
  if (bytes.length > MAX_PHOTO_BYTES) return undefined;
  const format = SIGNATURES.find(([, signature]) => signature.every((byte, index) => bytes[index] === byte))?.[0];
  return format && { format, bytes };
};

/** Dependents only where their photos are released: in production, not before the legal review of their data (RN-IA-CONVERSA-024, PQ-050). */
export const maySendPhotos = (role: ChatRole, dependentPhotos: boolean): boolean => role !== 'dependent' || dependentPhotos;

/** Title of a conversation that starts with a photo alone. Same text as `assistant.photoSent` (checked by a test). */
export const PHOTO_SENT: Readonly<Record<Locale, string>> = { 'pt-BR': 'Foto enviada', 'en-US': 'Photo sent' };
