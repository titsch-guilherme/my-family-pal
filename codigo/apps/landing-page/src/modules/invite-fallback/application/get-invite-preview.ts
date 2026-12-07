import type { InvitePreview } from '../domain/invite-preview.ts';
import { parseInviteToken } from '../domain/invite-token.ts';
import type { InvitePreviewGateway } from './invite-preview-gateway.ts';

/** `error` = falha técnica ao consultar (o usuário pode tentar de novo); `unavailable` = convite não utilizável. */
export type InvitePreviewResult = InvitePreview | { readonly state: 'error' };

export type GetInvitePreview = (rawToken: string | null | undefined, signal?: AbortSignal) => Promise<InvitePreviewResult>;

/** Caso de uso: token com formato inválido nem chega à API. */
export function createGetInvitePreview(gateway: InvitePreviewGateway): GetInvitePreview {
  return async (rawToken, signal) => {
    const token = parseInviteToken(rawToken);
    if (!token) return { state: 'unavailable' };
    try {
      return await gateway.getPreview(token, signal);
    } catch {
      if (signal?.aborted) throw new DOMException('aborted', 'AbortError');
      return { state: 'error' };
    }
  };
}
