import type { InvitePreviewGateway } from '../../application/invite-preview-gateway.ts';
import type { InvitePreview } from '../../domain/invite-preview.ts';

/** Fake para testes e `dev.fakeAdapters`: devolve a prévia configurada (ou `unavailable`); `failWith` simula falha técnica. */
export function createFakeInvitePreviewGateway(options: { preview?: InvitePreview; failWith?: Error } = {}): InvitePreviewGateway & {
  readonly calls: string[];
} {
  const calls: string[] = [];
  return {
    calls,
    async getPreview(token) {
      calls.push(token);
      if (options.failWith) throw options.failWith;
      return options.preview ?? { state: 'unavailable' };
    },
  };
}
