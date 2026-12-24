import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import catalog from '../../../../01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json' with { type: 'json' };
import { OUTPUT as TEXTS_OUTPUT, generate as generateTexts } from '../scripts/generate-texts.ts';
import { OUTPUT, generate } from '../scripts/generate-tools.ts';
import { createToolCatalog } from '../src/adapters/outbound/tools/contract-tools.ts';
import { ServiceClient } from '../src/adapters/outbound/tools/service-client.ts';
import { PHOTO_SENT } from '../src/domain/photo.ts';
import { SUGGESTION_TEXTS } from '../src/domain/message-request.ts';
import { NOTICES, refusalNotice } from '../src/domain/notices.ts';

const texts = catalog.textos as unknown as Readonly<Record<string, { 'pt-BR': string; 'en-US': string }>>;

describe('tools (ADR-0052 §3)', () => {
  it('are the ones of the contracts: run `pnpm generate:tools` when this fails', () => {
    expect(readFileSync(OUTPUT, 'utf8')).toBe(generate());
  });

  it('only look things up, have a card or show a button (RN-IA-CONVERSA-011)', () => {
    const { offeredTo } = createToolCatalog(new ServiceClient('https://api.example.com'));
    const names = offeredTo('admin').map(({ name }) => name);
    expect(names.filter((name) => !/^(get|list|search|lookup|calculate)_/.test(name))).toEqual([
      'add_dependent_member',
      'cancel_invite',
      'convert_dependent_to_adult',
      'create_dependent_link_invite',
      'create_invite',
      'delete_diary_entry',
      'delete_food',
      'delete_progress_entry',
      'delete_recipe',
      'delete_workout',
      'leave_family',
      'log_planned_meal',
      'promote_member_to_admin',
      'record_progress',
      'remove_member',
      'rename_family',
      'renew_invite',
      'revoke_admin_role',
      'share_invite_again',
      'unlink_dependent_account',
      'update_diary_entry',
      'update_member_name',
      'update_my_preferences',
      'update_progress_entry',
    ]);
    expect(offeredTo('dependent').length).toBeLessThan(names.length);
    expect(offeredTo('member')).toHaveLength(names.length);
  });
});

describe('text catalog', () => {
  it('is the one of the cards: run `pnpm generate:texts` when this fails', () => {
    expect(readFileSync(TEXTS_OUTPUT, 'utf8')).toBe(generateTexts());
  });

  it('a suggestion asks for exactly what its button says', () => {
    for (const [id, text] of Object.entries(SUGGESTION_TEXTS)) {
      expect(text).toEqual({ 'pt-BR': texts[`assistant.suggestion.${id}`]?.['pt-BR'], 'en-US': texts[`assistant.suggestion.${id}`]?.['en-US'] });
    }
  });

  it('a conversation started by a photo alone is named as the mark of the photo', () => {
    expect(PHOTO_SENT).toEqual({ 'pt-BR': texts['assistant.photoSent']?.['pt-BR'], 'en-US': texts['assistant.photoSent']?.['en-US'] });
  });

  it('has every notice and status the agent sends', () => {
    const refusals = [refusalNotice({ state: 'limit_reached', resetsOn: '2027-01-01' }), refusalNotice({ state: 'paused' })];
    for (const key of ['assistant.status.reading', ...[...Object.values(NOTICES), ...refusals].map((notice) => notice?.messageKey)]) {
      expect(texts[key as string], key).toBeDefined();
    }
  });
});
