import { ForbiddenError, NotFoundError, ValidationError } from '@mfp/service-kit/errors';
import { isReadableType, maySendPhotos } from '../domain/photo.ts';
import type { Caller } from '../ports/caller.ts';
import type { Clock } from '../ports/conversation-repository.ts';
import type { MemberContextReader } from '../ports/member-context.ts';
import type { PhotoStore, PhotoUpload } from '../ports/photo-store.ts';

export interface CreateAttachmentUploadDeps {
  readonly members: MemberContextReader;
  readonly clock: Clock;
  readonly newId: (at: number) => string;
  /** `undefined`: no photos in this environment. */
  readonly photos: PhotoStore | undefined;
  readonly dependentPhotos: boolean;
}

/** CMD-CreateAttachmentUpload (RF-IA-CONVERSA-014, RF-IA-RECEITA-001): the photo goes straight to the store, never through here. */
export const createAttachmentUploadHandler =
  ({ members, clock, newId, photos, dependentPhotos }: CreateAttachmentUploadDeps) =>
  async (caller: Caller, { contentType, sizeBytes }: { readonly contentType: string; readonly sizeBytes: number }): Promise<{ readonly attachmentId: string } & PhotoUpload> => {
    const member = await members.read(caller);
    if (!member) throw new ForbiddenError('The assistant needs a family.', 'not-a-family-member');
    if (!maySendPhotos(member.role, dependentPhotos)) throw new ForbiddenError('Only adults send photos.', 'adults-only');
    if (!photos) throw new NotFoundError('Photos are not available in this environment.', 'photos-unavailable');
    if (!isReadableType(contentType)) throw new ValidationError('Convert the photo to JPEG before sending it.', [{ pointer: '/contentType', detail: 'not readable' }]);
    const attachmentId = newId(clock.now().getTime());
    return { attachmentId, ...(await photos.createUpload(caller.userId, { attachmentId, contentType, sizeBytes })) };
  };
