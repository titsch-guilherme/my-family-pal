import { query, readUntilProjected, type HttpClient } from '@mfp/web-networking';
import type { InvitePreviewGateway } from '../../application/invite-preview-gateway.ts';
import type { InvitePreview } from '../../domain/invite-preview.ts';

interface InvitePreviewDto {
  readonly state?: string;
  readonly type?: string;
  readonly familyName?: string;
  readonly inviterFirstName?: string;
  readonly invitedName?: string;
}

function toDomain(dto: InvitePreviewDto): InvitePreview {
  if (dto.state === 'valid' && dto.familyName && dto.inviterFirstName) {
    return {
      state: 'valid',
      type: dto.type === 'link' ? 'link' : 'join',
      familyName: dto.familyName,
      inviterFirstName: dto.inviterFirstName,
      ...(dto.invitedName ? { invitedName: dto.invitedName } : {}),
    };
  }
  return { state: 'unavailable' };
}

/** `GET /api/family/v1/queries/GetInvitePreview?inviteToken=...`: the only public route (no Authorization). */
export function createHttpInvitePreviewGateway(http: HttpClient): InvitePreviewGateway {
  return {
    async getPreview(token, signal) {
      const read = async () =>
        toDomain(
          await query<InvitePreviewDto>(http, {
            service: 'family',
            name: 'GetInvitePreview',
            params: { inviteToken: token },
            ...(signal ? { signal } : {}),
          }),
        );
      // The link can be opened before the invite is projected, and the service answers "unavailable" for both.
      return readUntilProjected(read, (preview) => preview.state === 'valid', signal);
    },
  };
}
