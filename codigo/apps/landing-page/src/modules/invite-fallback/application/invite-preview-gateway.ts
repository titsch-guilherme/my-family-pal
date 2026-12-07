import type { InvitePreview } from '../domain/invite-preview.ts';
import type { InviteToken } from '../domain/invite-token.ts';

/** Porta de saída: obtém a prévia pública do convite. Rejeita em falha técnica (rede, 5xx, limite de taxa). */
export interface InvitePreviewGateway {
  getPreview(token: InviteToken, signal?: AbortSignal): Promise<InvitePreview>;
}
