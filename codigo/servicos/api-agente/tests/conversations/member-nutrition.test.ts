import { describe, expect, it } from 'vitest';
import { streamErrors } from '../contract.ts';
import { cardOf } from '../chat.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;
const lia = PEOPLE.lia.userId;
const TODAY = '2026-12-08';

type World = Awaited<ReturnType<typeof makeWorld>>;

const summariesOf = ({ actions }: World) => actions.all.map(({ summary }) => summary);
const storedOf = async <T>({ nutritionCommands, family }: World, kind: string) => (await nutritionCommands.store.list<T>(family.familyId, kind as 'food')).map(({ data }) => data);
/** The answer ends with the card of what waits for a touch. */
const CONFIRMED = new Set(['delete_member_macro_targets', 'set_dietary_restrictions']);

/** One request that shows a card. */
const ask = async (world: World, tool: string, args: object, user: string = guilherme) => {
  world.wait(1000);
  world.model.add(call(tool, args), ...(CONFIRMED.has(tool) ? [] : [say('Pronto.')]));
  const { events } = await world.send('pedido', user);
  expect(events.flatMap(streamErrors)).toEqual([]);
  return cardOf(events);
};
/** One request that the tool explains instead. */
const refused = async (world: World, tool: string, args: object, user: string = guilherme) => {
  world.model.add(call(tool, args), say('Não deu.'));
  const { events } = await world.send('pedido', user);
  expect(events.filter(({ type }) => type === 'part.added')).toEqual([]);
  return world.lastAnswers()[0]?.content;
};

describe('daily targets, with the real services', () => {
  const grams = { mode: 'grams', proteinG: 120, carbsG: 200, fatG: 60 };

  it('are set right away, with the numbers used, and removed after a touch', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId, marinaId } = world.family;
    expect(await refused(world, 'delete_member_macro_targets', {})).toContain('no targets to remove');
    expect(await ask(world, 'set_member_macro_targets', { targets: grams })).toMatchObject({
      type: 'result_card',
      domain: 'nutrition',
      title: 'Meta nutricional',
      meta: 'Carboidrato 200 g · Proteína 120 g · Gordura 60 g',
      link: { destination: 'nutrition.targets', entityId: guilhermeId },
    });
    const percent = { mode: 'percent', kcal: 2000, percent: { carbs: 50, protein: 25, fat: 25 }, proteinG: null, carbsG: null, fatG: null };
    expect(await ask(world, 'set_member_macro_targets', { memberId: marinaId, targets: percent })).toMatchObject({ meta: '2.000 kcal · Carboidrato 50% · Proteína 25% · Gordura 25%', target: { displayName: 'Marina' } });
    expect((await storedOf<{ memberId: string; targets: object }>(world, 'targets')).map(({ memberId }) => memberId).toSorted()).toEqual([guilhermeId, marinaId].toSorted());

    const own = await ask(world, 'delete_member_macro_targets', {});
    expect(own).toMatchObject({ level: 'simple', titleKey: 'targets.removeTitle', details: [{ value: 'Carboidrato 200 g · Proteína 120 g · Gordura 60 g' }, { labelKey: 'assistant.confirm.label.effect' }] });
    expect(await world.touch(own.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    const other = await ask(world, 'delete_member_macro_targets', { memberId: marinaId });
    expect(other).toMatchObject({ titleKey: 'targets.remove', target: { displayName: 'Marina' } });
    expect(JSON.stringify(other)).not.toContain('para você');
    expect(await world.touch(other.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect((await storedOf<{ targets: object | null }>(world, 'targets')).map(({ targets }) => targets)).toEqual([null, null]);
    expect(summariesOf(world).join()).not.toMatch(/\d/);
  });

  it('none is not a target', async () => {
    const world = await makeWorld(new ScriptedModel());
    expect(await refused(world, 'set_member_macro_targets', { targets: { mode: 'grams', proteinG: null, carbsG: null, fatG: null } })).toContain('At least one macro');
  });

  it('a dependent with an account sets their own, and nobody else\'s (RF-ALI-MACRO-002 C03, RN-ALI-MACRO-003, DIV-2950)', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { liaId, marinaId } = world.family;
    expect(await ask(world, 'set_member_macro_targets', { targets: grams }, lia)).toMatchObject({ type: 'result_card', title: 'Meta nutricional', link: { entityId: liaId } });
    expect(await storedOf<{ memberId: string; changedBy: string }>(world, 'targets')).toMatchObject([{ memberId: liaId, changedBy: liaId }]);

    expect(await refused(world, 'set_member_macro_targets', { memberId: marinaId, targets: grams }, lia)).toContain('no permission');
    expect(await storedOf(world, 'targets')).toHaveLength(1);
    // Removing it and the suggested one stay with the adults (RN-ALI-MACRO-004).
    const offered = world.model.requests.at(-1)?.tools.map(({ name }) => name);
    expect(offered).not.toContain('delete_member_macro_targets');
    expect(offered).not.toContain('calculate_suggested_macro_targets');
  });
});

describe('diet and allergies, with the real services', () => {
  it('the card says what comes in and what goes out, and the record says neither', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { liaId } = world.family;
    await world.onScreen(PEOPLE.guilherme, 'nutrition', 'SetDietaryRestrictions', { memberId: liaId, diet: 'vegetarian', restrictions: ['allergy-milk', 'allergy-egg'] });
    const card = await ask(world, 'set_dietary_restrictions', { memberId: liaId, diet: null, restrictions: ['allergy-milk', 'allergy-fish'] });
    expect(card).toMatchObject({ level: 'simple', titleKey: 'restrictions.title', target: { displayName: 'Lia' } });
    expect((card.details as Array<{ value: string }>).map(({ value }) => value)).toEqual(['Lia', 'Vegetariana → Sem dieta específica', '+ Alergia a peixe', '− Alergia a ovo']);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(await storedOf(world, 'restrictions')).toMatchObject([{ memberId: liaId, diet: null, restrictions: ['allergy-milk', 'allergy-fish'] }]);
    expect(summariesOf(world)).toEqual(['Dieta e alergias: Lia']);
    expect(await refused(world, 'set_dietary_restrictions', { memberId: liaId, diet: null, restrictions: ['allergy-fish', 'allergy-milk'] })).toContain('Nothing changes');
  });

  it('the diet has to be said, because leaving it out would remove it', async () => {
    const world = await makeWorld(new ScriptedModel());
    expect(await refused(world, 'set_dietary_restrictions', { restrictions: ['allergy-milk'] })).toContain('diet');
    expect(await refused(world, 'set_dietary_restrictions', { diet: null, restrictions: ['allergy-to-everything'] })).toContain('restrictions');
    expect(world.reached.map(({ query }) => query)).not.toContain('SetDietaryRestrictions');
  });
});

describe('favorites and copies, with the real services', () => {
  const setup = async () => {
    const world = await makeWorld(new ScriptedModel());
    const { foodId } = await world.onScreen<{ foodId: string }>(PEOPLE.guilherme, 'nutrition', 'CreateFood', { name: 'Pão', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 250, proteinG: 8, carbsG: 48, fatG: 3 } });
    return { world, foodId };
  };

  it('marks and unmarks a food', async () => {
    const { world, foodId } = await setup();
    expect(await ask(world, 'set_favorite_item', { itemKind: 'food', itemId: foodId, favorite: true })).toMatchObject({ title: 'Pão', meta: 'Favorito', link: { destination: 'nutrition.food', entityId: foodId } });
    expect(await ask(world, 'set_favorite_item', { itemKind: 'food', itemId: foodId, favorite: false })).toMatchObject({ title: 'Pão', meta: 'Tirar dos favoritos' });
    // DEC-1563: the favorites are the family's, so marking one in someone else's diary does not name that person.
    const forMarina = await ask(world, 'set_favorite_item', { memberId: world.family.marinaId, itemKind: 'food', itemId: foodId, favorite: true });
    expect(forMarina).toMatchObject({ title: 'Pão', meta: 'Favorito' });
    expect(forMarina).not.toHaveProperty('target');
    expect(await refused(world, 'set_favorite_item', { itemKind: 'recipe', itemId: 'unknown', favorite: true })).toContain('not_found');
  });

  it('copies a meal of another day, saying what goes and where', async () => {
    const { world, foodId } = await setup();
    const { guilhermeId } = world.family;
    await world.onScreen(PEOPLE.guilherme, 'nutrition', 'LogFood', { memberId: guilhermeId, date: '2026-12-07', meal: 'lunch', items: [{ kind: 'food', foodId, measureId: 'gram', quantity: 100 }, { kind: 'quick', quickName: 'Suco', quick: { kcal: 90, proteinG: 1, carbsG: 20, fatG: 0 } }] });
    const copy = { fromDate: '2026-12-07', fromMeal: 'lunch', toDate: TODAY, toMeal: 'dinner' };
    expect(await ask(world, 'copy_diary_meal', copy)).toMatchObject({ title: 'Pão, Suco', meta: 'Almoço · Ontem → Jantar · Hoje', link: { destination: 'nutrition.diary' } });
    expect(await storedOf(world, 'entry')).toHaveLength(4);
    expect(summariesOf(world)).toEqual(['Copiar refeição de outro dia: Almoço · 7 de dezembro → Jantar · 8 de dezembro']);
    expect(await refused(world, 'copy_diary_meal', { ...copy, fromMeal: 'breakfast' })).toContain('nothing in that meal');
  });
});
