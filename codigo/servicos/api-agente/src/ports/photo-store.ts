import type { PhotoType } from '../domain/photo.ts';

export interface PhotoUpload {
  readonly uploadUrl: string;
  /** UTC, ISO 8601. */
  readonly expiresAt: string;
}

export interface TakenPhoto {
  /** `undefined`: never uploaded, already read, expired or too large. */
  readonly bytes: Uint8Array | undefined;
  /** `false`: could not be deleted now, and the expiry of the store will do it. */
  readonly discarded: boolean;
}

/** Temporary photos of one person, each read once (ADR-0055). Nobody reaches the photo of someone else. */
export interface PhotoStore {
  /** Signed address that takes only this type and this size. */
  createUpload(userId: string, photo: { readonly attachmentId: string; readonly contentType: PhotoType; readonly sizeBytes: number }): Promise<PhotoUpload>;
  /** Reads and deletes. */
  take(userId: string, attachmentId: string): Promise<TakenPhoto>;
}
