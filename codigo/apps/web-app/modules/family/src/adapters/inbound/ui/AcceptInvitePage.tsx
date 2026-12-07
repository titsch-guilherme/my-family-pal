// Placeholder do aceite de convite pela web (ADR-0023): `/app/invite/:token`.
// Próximo passo: QRY-GetInvitePreview (pública) + CMD-AcceptInvite após o login.

import { Button, EmptyState } from '@mfp/ui';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { routes } from '@mfp/web-navigation';
import { useParams } from 'react-router';

export function AcceptInvitePage() {
  const { token = '' } = useParams();
  const { status } = useSession();
  const session = useSessionProvider();

  return (
    <EmptyState
      title="Você recebeu um convite"
      body={
        status === 'authenticated'
          ? 'Em breve você poderá aceitar o convite por aqui.'
          : 'Entre com sua conta Google para ver e aceitar o convite.'
      }
      actions={
        status === 'authenticated' ? undefined : (
          <Button size="lg" block onClick={() => void session.signIn({ returnTo: routes.family.acceptInvite(token) })}>
            Entrar com Google
          </Button>
        )
      }
    />
  );
}
