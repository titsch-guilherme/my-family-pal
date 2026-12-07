import { createContext, useContext, type ReactNode } from 'react';
import { createGetInvitePreview, type GetInvitePreview } from '../application/get-invite-preview.ts';
import type { InvitePreviewGateway } from '../application/invite-preview-gateway.ts';

const InviteContext = createContext<GetInvitePreview | null>(null);

/** Raiz de composição do módulo: recebe a porta (HTTP em produção, fake em testes) e liga o caso de uso. */
export function InviteFallbackProvider({ gateway, children }: { readonly gateway: InvitePreviewGateway; readonly children: ReactNode }) {
  return <InviteContext value={createGetInvitePreview(gateway)}>{children}</InviteContext>;
}

export function useGetInvitePreview(): GetInvitePreview {
  const value = useContext(InviteContext);
  if (!value) throw new Error('InviteFallbackProvider ausente');
  return value;
}
