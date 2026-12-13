// Local-only entry of the invite fallback module (ADR-0067): the fake gateway, for the tests and the local build only
// (`src/app/local-adapters.local.ts`). Kept out of `index.ts` so that no published bundle reaches it.
export { createFakeInvitePreviewGateway } from './adapters/outbound/fake-invite-preview-gateway.ts';
