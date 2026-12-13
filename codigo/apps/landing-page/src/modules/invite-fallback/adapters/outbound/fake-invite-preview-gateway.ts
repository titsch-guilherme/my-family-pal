import type { InvitePreviewGateway } from '../../application/invite-preview-gateway.ts';
import type { InvitePreview } from '../../domain/invite-preview.ts';

/** Fake for tests and `dev.fakeAdapters`: returns the configured preview (or `unavailable`); `failWith` simulates a technical failure. */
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
