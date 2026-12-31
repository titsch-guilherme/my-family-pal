import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import catalog from '../../../../01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json' with { type: 'json' };
import { OUTPUT as TEXTS_OUTPUT, generate as generateTexts } from '../scripts/generate-texts.ts';
import { OUTPUT, generate } from '../scripts/generate-tools.ts';
import { CREATION_DEFINITIONS } from '../src/adapters/outbound/tools/catalog.generated.ts';
import { createToolCatalog } from '../src/adapters/outbound/tools/contract-tools.ts';
import { ServiceClient } from '../src/adapters/outbound/tools/service-client.ts';
import { PHOTO_SENT } from '../src/domain/photo.ts';
import { SUGGESTION_TEXTS } from '../src/domain/message-request.ts';
import { NOTICES, refusalNotice } from '../src/domain/notices.ts';
import { PAIN_NOTICE } from '../src/domain/pain.ts';
import { STALE_WORKOUT, loadLimit } from '../src/domain/workout.ts';

const texts = catalog.textos as unknown as Readonly<Record<string, { 'pt-BR': string; 'en-US': string }>>;

describe('tools (ADR-0052 §3)', () => {
  it('are the ones of the contracts: run `pnpm generate:tools` when this fails', () => {
    expect(readFileSync(OUTPUT, 'utf8')).toBe(generate());
  });

  it('what is only proposed here has its own tool for a channel without cards, that the model never gets (RN-IA-MCP-005)', () => {
    const own = CREATION_DEFINITIONS.map(({ name }) => name);
    expect(own).toEqual(['create_recipe', 'log_food']);
    const { offeredTo } = createToolCatalog(new ServiceClient('https://api.example.com'), () => Promise.resolve({ items: [] }));
    expect(offeredTo('admin').filter(({ name }) => own.includes(name))).toEqual([]);
  });

  it('only look things up, have a card or show a button (RN-IA-CONVERSA-011)', () => {
    const { offeredTo } = createToolCatalog(new ServiceClient('https://api.example.com'), () => Promise.resolve({ items: [] }));
    const names = offeredTo('admin').map(({ name }) => name);
    expect(names.filter((name) => !/^(get|list|search|lookup|calculate)_/.test(name))).toEqual([
      'add_dependent_member',
      'add_food_measure',
      'add_food_to_family_catalog',
      'add_shopping_items',
      'approve_weekly_menu',
      'archive_workout_plan',
      'cancel_invite',
      'choose_workout_plan',
      'clear_checked_shopping_items',
      'clear_menu_day',
      'convert_dependent_to_adult',
      'copy_diary_meal',
      'copy_workout',
      'create_composite_food',
      'create_custom_exercise',
      'create_dependent_link_invite',
      'create_food',
      'create_goal',
      'create_invite',
      'create_workout',
      'delete_custom_exercise',
      'delete_diary_entry',
      'delete_food',
      'delete_goal',
      'delete_member_macro_targets',
      'delete_progress_entry',
      'delete_recipe',
      'delete_workout',
      'delete_workout_plan',
      'discard_weekly_menu',
      'discard_workout_session',
      'duplicate_meal',
      'duplicate_weekly_menu',
      'finish_workout_session',
      'generate_weekly_menu',
      'leave_family',
      'log_planned_meal',
      'log_workout_session',
      'log_workout_set',
      'promote_member_to_admin',
      'propose_meal_log',
      'propose_recipe',
      'propose_workout_plan',
      'record_body_assessment',
      'record_progress',
      'remove_member',
      'remove_shopping_item',
      'remove_workout_from_plan',
      'rename_family',
      'renew_invite',
      'revoke_admin_role',
      'set_dietary_restrictions',
      'set_exercise_video',
      'set_favorite_item',
      'set_food_allergens',
      'set_member_macro_targets',
      'set_shopping_items_checked',
      'set_training_defaults',
      'set_workout_plan',
      'share_invite_again',
      'start_workout_session',
      'unlink_dependent_account',
      'update_composite_food',
      'update_custom_exercise',
      'update_diary_entry',
      'update_food',
      'update_goal',
      'update_member_name',
      'update_menu_meal',
      'update_my_preferences',
      'update_progress_entry',
      'update_recipe',
      'update_shopping_item',
      'update_workout',
      'ask_to_choose',
    ]);
    expect(offeredTo('dependent').length).toBeLessThan(names.length);
    const ofMembers = new Set(offeredTo('member').map(({ name }) => name));
    expect(names.filter((name) => !ofMembers.has(name))).toEqual(['create_invite', 'promote_member_to_admin', 'rename_family', 'revoke_admin_role']);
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
    for (const key of ['assistant.status.reading', 'assistant.status.saving', ...[...Object.values(NOTICES), PAIN_NOTICE, STALE_WORKOUT, loadLimit('999'), ...refusals].map((notice) => notice?.messageKey)]) {
      expect(texts[key as string], key).toBeDefined();
    }
  });
});
