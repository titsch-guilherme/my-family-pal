// SPDX-FileCopyrightText: 2026 Guilherme Titschkoski
// SPDX-License-Identifier: LicenseRef-MFP-Proprietary
// Derives-From: RF-LND-INEXISTENTE-001, RN-LND-INEXISTENTE-001, RN-LND-INEXISTENTE-002

// 404 (RF-LND-INEXISTENTE-001): own page, in the language of the address prefix, never indexed.

import type { Localized } from './locale.ts';

export interface NotFoundContent {
  readonly code: string;
  readonly title: string;
  readonly lead: string;
  readonly invite: string;
  readonly home: string;
  readonly features: string;
}

export const NOT_FOUND: Localized<NotFoundContent> = {
  'en-US': {
    code: 'Error 404',
    title: 'This page isn’t here.',
    lead: 'The address may have changed or be incomplete.',
    invite: 'Got an invite? Open the full link from the message you received. Invite links start with my-family-pal.com/invite/.',
    home: 'Home page',
    features: 'See features',
  },
  'pt-BR': {
    code: 'Erro 404',
    title: 'Esta página não está aqui.',
    lead: 'O endereço pode ter mudado ou estar incompleto.',
    invite: 'Recebeu um convite? Abra o link completo da mensagem que chegou para você. Links de convite começam com my-family-pal.com/invite/.',
    home: 'Ir para o início',
    features: 'Ver recursos',
  },
};
