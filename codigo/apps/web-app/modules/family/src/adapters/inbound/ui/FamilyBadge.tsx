// Selo de Família na navegação (RF-APP-NAV-006, RN-APP-NAV-007): convites que falharam, para o administrador; some
// quando resolvidos. Publicado a partir do momento em que a pessoa entra no app, e não só depois de abrir Família
// (CMP-007 do cr01): o shell desenha `FamilyBadgeEffect` enquanto há sessão (`FeatureModule.sessionEffects`). Usa as
// mesmas consultas da tela Família, então o selo se atualiza junto com a lista.

import { publishDestinationBadge } from '@mfp/web-navigation';
import { useEffect } from 'react';
import { failedInviteCount, viewerOf, type PendingInvite } from '../../../domain/family.ts';
import { useMyContext, usePendingInvites } from './state.ts';
import { t } from './texts.ts';

export function useFamilyBadge(invites: ReadonlyArray<PendingInvite> | undefined, isAdmin: boolean): void {
  const count = invites ? failedInviteCount(invites, isAdmin) : undefined;
  useEffect(() => {
    if (count === undefined) return;
    publishDestinationBadge('family', count > 0 ? { count, label: count === 1 ? t.family.badgeInviteFailedOne : t.family.badgeInviteFailedMany(String(count)) } : null);
  }, [count]);
}

/** Draws nothing: reads the person's family and its invites, and publishes the badge. Clears it when the session ends. */
export function FamilyBadgeEffect() {
  const context = useMyContext();
  const viewer = context.data ? viewerOf(context.data) : null;
  const invites = usePendingInvites(viewer?.familyId, viewer?.isGuardian ?? false);
  useFamilyBadge(invites.data, viewer?.isAdmin ?? false);
  useEffect(() => () => publishDestinationBadge('family', null), []);
  return null;
}
