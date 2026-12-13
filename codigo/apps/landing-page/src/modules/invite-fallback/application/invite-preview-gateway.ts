import type { InvitePreview } from '../domain/invite-preview.ts';
import type { InviteToken } from '../domain/invite-token.ts';

/** Outbound port: gets the public invite preview. Rejects on technical failure (network, 5xx, rate limit). */
export interface InvitePreviewGateway {
  getPreview(token: InviteToken, signal?: AbortSignal): Promise<InvitePreview>;
}
