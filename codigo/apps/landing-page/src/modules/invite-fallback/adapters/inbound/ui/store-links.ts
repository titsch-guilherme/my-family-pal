import { routes, withBasePath } from '@mfp/web-navigation';
import type { InviteToken } from '../../../domain/invite-token.ts';

// PLACEHOLDERS: o id do pacote Android e o id do app na App Store ainda não existem (ver README do app).
export const ANDROID_PACKAGE_ID = 'REPLACE_WITH_ANDROID_PACKAGE_ID';
export const IOS_APP_STORE_URL = 'https://apps.apple.com/app/REPLACE_WITH_APP_ID';

/**
 * Link da Play Store com `referrer` (Play Install Referrer, ADR-0023): o app lê o token no primeiro acesso.
 * O token vai só para a Google Play (não para scripts nossos) e nunca para telemetria.
 */
export function playStoreUrl(token: InviteToken): string {
  const referrer = encodeURIComponent(`invite_token=${token}`);
  return `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE_ID}&referrer=${referrer}`;
}

/** Link canônico (universal link do apex). Com o app instalado, tocar nele abre o convite no app. */
export function canonicalInviteUrl(origin: string, token: InviteToken): string {
  return `${origin}/invite/${token}`;
}

/** Aceite pela web (ADR-0023): `/app/invite/{token}`. */
export function webAcceptPath(token: InviteToken): string {
  return withBasePath(routes.family.acceptInvite(token));
}
