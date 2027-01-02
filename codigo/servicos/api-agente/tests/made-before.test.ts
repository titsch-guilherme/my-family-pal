import { describe, expect, it } from 'vitest';
import type { Message, MessagePart } from '../src/domain/conversation.ts';
import { asksAboutLast, asksAboutOff, asksForComposite, asksForMore, asksToDelete, createdBefore, isLastOff, madeIn, onlyChanges, onlyToDelete, onlyWantsToKnow, renames, wantsComposite, wasMade, type Made } from '../src/domain/made-before.ts';

describe('asksForMore (DIV-2814)', () => {
  it.each([
    'você registrou?', 'voce registrou', 'registrou?', 'registrou mesmo?', 'você registrou as 10 com 30?', 'Foi registrado mesmo?', 'tem certeza?', 'tem certeza que salvou os 82 quilos?',
    'obrigado', 'valeu!', 'ok', 'beleza', 'show de bola', 'qual é o nome da minha família?', 'deu certo?', 'cancelou mesmo?', 'concluiu também?', 'removeu mesmo?', 'não precisa registrar de novo', 'não registra mais nada', '10 com 30?', 'sério?',
    'did you log it?', 'are you sure?', 'thanks', 'was it saved?', 'have you logged the 10 with 30?', "don't log it again", '',
  ])('not in "%s"', (text) => {
    expect(asksForMore(text, false)).toBe(false);
  });

  it.each([
    'fiz 10 com 30', 'fiz 10', '10 com 30', 'dez com trinta', 'mais 10 feitas', 'mais uma', 'mais uma igual', 'outra igual', 'outra', 'de novo', 'tenta de novo', 'repete', 'repete a última', 'a mesma coisa', 'feito', 'pronto',
    'registra meu peso de hoje: 82 quilos', 'Registre outra série.', 'pode registrar outra?', 'registrou? então faz de novo', 'não apareceu, registra de novo', 'comi arroz', 'eu também quero', 'terminei', 'estou fazendo outra', 'vou fazer mais uma', 'apaga', 'põe na lista', 'marque como comprado',
    'did 10 with 30', 'log it again', 'can you log it again?', 'same again', 'one more', 'another one', 'add milk', 'I ate rice',
  ])('in "%s"', (text) => {
    expect(asksForMore(text, false)).toBe(true);
  });

  // From the review of PR 1231: words of a request in what only asks, thanks or says goodbye, and the other way around.
  it.each([
    'anotou mesmo?', 'salvou isso?', 'não apareceu aqui', 'nao apareceu', 'cadê?', 'cadê meu peso?', 'já está feito?', 'tá salvo?', 'está salvo mesmo?', 'a série foi salva?', 'foi salva?', 'ficou salvo?', 'tá salva', 'ta salvo mesmo', 'isso mesmo', 'é isso mesmo', 'sério mesmo?', 'é mesmo?', 'obrigado por registrar', 'valeu por anotar', 'obrigado por isso', 'obrigada por tudo', 'por hoje é só', 'por enquanto é isso', 'até amanhã', 'até mais', 'até logo', 'até a próxima', 'deu pra registrar?', 'deu certo', 'você registrou 71,4 quilos', 'voce registrou 32,5 quilos', 'registrou 10 com 32.5?', 'registrou 71,4 quilos?', 'só quero ter certeza', 'quero ver se foi', 'quero saber se está salvo', 'quero conferir', 'quero confirmar se salvou', 'confere de novo', 'olha de novo', 'verifica de novo por favor', 'confere pra mim', 'apareceu duas vezes', 'tem duas iguais', 'ficou duplicado', 'faz sentido', 'tanto faz', 'muito bem feito', 'você também', 'pra você também', 'obrigado, pra você também', 'conseguiu registrar?', 'esqueceu de registrar?', 'legal', 'que bom', 'boa', 'perfeito', 'entendi', 'blz', 'vlw', 'show', 'tá bom', 'tudo certo?', 'foi?', 'foi', 'confirma?', 'confirma que salvou', 'onde eu vejo isso?', 'was the set logged?', 'is my set saved?', 'is the set there?', 'did my weight save?', 'did that save?', 'did the set get logged', 'is it saved?', 'thanks for the log', 'thank you for logging it', 'well done', 'thanks, you too', "I don't see it", "it didn't show up", 'got it', 'great', 'check again', 'look again', 'are you sure it was saved?', 'have you saved the set?', 'what about the set?', 'is there a record?', 'see you later', 'já registrou a série?', 'já registrou a serie',
  ])('not in "%s", either', (text) => {
    expect(asksForMore(text, false)).toBe(false);
  });

  it.each([
    'fiz 10 com 30', 'fiz 10 com 32,5', '10 com 32.5', 'mais uma', 'mais 1', '+1', 'mais uma igual', 'outra', 'igual', 'a mesma coisa', 'mesma carga', 'mesmo peso', 'o mesmo', 'de novo', 'denovo', 'fis 10 com 30', 'fiz mais dez', 'regista outra', 'registra denovo', 'oitenta e dois', 'quarenta', 'comi isso ontem também', 'pro Pedro também', 'bota mais uma', 'põe mais uma', 'pode pôr no almoço', 'quero registrar de novo', 'quero outra', 'faz de novo', 'faça outra', 'repete', 'idem', 'fiz outra série igual', 'olha, fiz outra', 'olha fiz mais uma', 'confere e registra de novo', 'registra a mesma série', 'acabei a série', 'feito', 'terminei a série', 'anota aí', 'salva', 'salva aí', 'bebi 300 ml', 'almocei o mesmo de ontem', 'I ate rice', 'I just ate rice', 'I did it again', 'just did it again', 'did another set', 'did 10 with 30', 'set my weight to 80', 'log another set', 'log it again', 'save it', 'one more set', 'same as before', 'same again', 'same weight', 'add another', '10 reps', 'did the same', 'put it in', 'start again', 'log the set again', 'please log it again', 'registra outra por favor', 'registra por favor', 'põe por favor', 'obrigado, registra outra', 'valeu por anotar agora registra outra', 'e mesmo peso de ontem', 'set 3: 10 with 30', 'log my weight', 'can you log my weight?', 'I had rice', 'o almoço foi igual ao de ontem', 'hoje comi 2 ovos', 'tomei um café', 'dezoito', 'deu pra fazer 10 com 30',
  ])('in "%s", too', (text) => {
    expect(asksForMore(text, false)).toBe(true);
  });

  it.each(['o que esse plano inclui?', 'qual treino começa na segunda?', 'quantas séries faltam pra finalizar?', 'quando o plano começa?', 'what does this plan include?', 'which workouts did you add?'])('"%s" wants to know (DIV-2830)', (text) => {
    expect(asksForMore(text, false)).toBe(false);
  });

  it.each(['pode registrar outra?', 'que tal registrar outra?', 'o que acha de registrar outra?', 'what about another set?', 'qual é o treino? registra outra'])('"%s" asks for it (DIV-2830)', (text) => {
    expect(asksForMore(text, false)).toBe(true);
  });

  it.each(['ok', 'uhum', 'ta bom', 'isso mesmo', 'sim por favor', 'vamos', 'sure'])('"%s" answers a question too', (text) => {
    expect(asksForMore(text, true)).toBe(true);
  });

  it('"sim" asks for it only when it answers a question', () => {
    expect(asksForMore('sim', true)).toBe(true);
    expect(asksForMore('pode, por favor', true)).toBe(true);
    expect(asksForMore('yes, please', true)).toBe(true);
    expect(asksForMore('sim', false)).toBe(false);
    expect(asksForMore('obrigado', true)).toBe(false);
    expect(asksForMore('você registrou?', true)).toBe(false);
  });
});

describe('wasMade (DIV-2814)', () => {
  const me = { memberId: 'guilherme', date: '2027-01-01' };
  const before: readonly Made[] = [{ tool: 'log_workout_set', args: { reps: 10, loadKg: 30 } }, { tool: 'log_food', args: { items: [{ foodId: 'rice', quantity: 150 }], note: 'Almoço' } }];

  it.each([
    ['the same', 'log_workout_set', { loadKg: 30, reps: 10 }],
    ['with less, which the app fills in', 'log_workout_set', {}],
    ['with more than it had', 'log_workout_set', { reps: 10, loadKg: 30, setIndex: 2 }],
    ['written another way', 'log_food', { items: [{ foodId: 'rice', quantity: 150 }], note: 'almoco' }],
  ])('%s', (_what, tool, args) => {
    expect(wasMade(before, tool, args, me)).toBe(true);
  });

  it.each([
    ['another value', 'log_workout_set', { reps: 12, loadKg: 30 }],
    ['another tool', 'finish_workout_session', {}],
    ['another food', 'log_food', { items: [{ foodId: 'beans', quantity: 150 }] }],
    ['one more food', 'log_food', { items: [{ foodId: 'rice', quantity: 150 }, { foodId: 'beans', quantity: 80 }] }],
  ])('not with %s', (_what, tool, args) => {
    expect(wasMade(before, tool, args, me)).toBe(false);
  });
});

describe('wasMade: for whom, when and what (review of PR 1231)', () => {
  const me = { memberId: 'guilherme', date: '2027-01-01' };
  const weight: readonly Made[] = [{ tool: 'record_progress', args: { measureId: 'body-weight', value: 71.4 } }];

  it('the same for the person of the chat, today, said or not', () => {
    expect(wasMade(weight, 'record_progress', { measureId: 'body-weight', value: 71.4, memberId: 'guilherme', date: '2027-01-01' }, me)).toBe(true);
  });

  it.each([{ memberId: 'pedro' }, { date: '2026-12-31' }])('not with %j', (other) => {
    expect(wasMade(weight, 'record_progress', { measureId: 'body-weight', value: 71.4, ...other }, me)).toBe(false);
  });

  it('another field of the same record is another change', () => {
    const updated: readonly Made[] = [{ tool: 'update_diary_entry', args: { entryId: 'e', entryDate: '2027-01-01', quantity: 150 } }, { tool: 'update_my_preferences', args: { language: 'en-US' } }];
    expect(wasMade(updated, 'update_diary_entry', { entryId: 'e', entryDate: '2027-01-01', meal: 'dinner' }, me)).toBe(false);
    expect(wasMade(updated, 'update_my_preferences', { food: 'oz' }, me)).toBe(false);
    expect(wasMade(updated, 'update_diary_entry', { entryId: 'e', entryDate: '2027-01-01', quantity: 150, memberId: 'guilherme' }, me)).toBe(true);
  });
});

describe('madeIn (DIV-2814)', () => {
  const message = (made: readonly Made[], ...parts: MessagePart[]): Message => ({ messageId: 'm', role: 'assistant', createdAt: '2027-01-01T12:00:00.000Z', state: 'complete', parts, made });
  const direct: Made = { tool: 'record_progress', args: {}, actionId: 'a' };
  const onCard: Made = { tool: 'delete_workout', args: {}, onCard: true };
  const result = (actionId: string, state: string): MessagePart => ({ type: 'result_card', actionId, undo: { state } });

  it('leaves out what was undone', () => {
    const other: Made = { ...direct, actionId: 'b' };
    expect(madeIn(message([direct, other], result('a', 'done'), result('b', 'available')))).toEqual([other]);
  });

  it.each([
    ['confirmation', 'confirmed', true],
    ['confirmation', 'pending', false],
    ['confirmation', 'rejected', false],
    ['confirmation', 'expired', false],
    ['proposal', 'saved', true],
    ['proposal', 'pending', false],
  ] as const)('of a %s that is %s: %s', (type, state, isMade) => {
    expect(madeIn(message([onCard], { type, state }))).toHaveLength(isMade ? 1 : 0);
  });

  it('has the id of what was created, and of nothing else (DIV-2836)', () => {
    const link = { entityId: 'f1' };
    const idOf = (each: Made, part: MessagePart) => madeIn(message([each], part))[0]?.id;
    expect(idOf({ tool: 'create_composite_food', args: {}, actionId: 'a' }, { type: 'result_card', actionId: 'a', link })).toBe('f1');
    expect(idOf({ tool: 'propose_recipe', args: {}, onCard: true }, { type: 'proposal', kind: 'recipe', state: 'saved', link })).toBe('f1');
    // These links open the page of the member.
    expect(idOf(direct, { type: 'result_card', actionId: 'a', link })).toBeUndefined();
    expect(idOf({ tool: 'propose_workout_plan', args: {}, onCard: true }, { type: 'proposal', kind: 'workout_plan', state: 'saved', link })).toBeUndefined();
  });

  it('a list confirmed that failed, or was undone, is open to be asked for', () => {
    expect(madeIn(message([onCard], { type: 'confirmation', state: 'confirmed' }, { type: 'notice', kind: 'error' }))).toEqual([]);
    expect(madeIn(message([onCard], { type: 'confirmation', state: 'confirmed' }, result('x', 'done')))).toEqual([]);
    // Touched, and nobody knows yet whether it was made (DIV-2833).
    expect(madeIn({ ...message([onCard], { type: 'confirmation', state: 'confirmed' }), state: 'interrupted' })).toEqual([]);
  });

  it('nothing of an answer from before this was kept', () => {
    expect(madeIn({ messageId: 'm', role: 'assistant', createdAt: '', state: 'complete', parts: [] })).toEqual([]);
  });
});

describe('onlyWantsToKnow (DIV-2830)', () => {
  it.each(['você salvou o plano?', 'voce salvou o plano', 'oi, você salvou o plano?', 'o que esse plano inclui?', 'o plano está salvo?', 'tem certeza?', 'já salvou?', 'obrigado', 'did you save the plan?', 'is it saved?', 'what does this plan include?'])('"%s" only wants to know', (text) => {
    expect(onlyWantsToKnow(text)).toBe(true);
  });

  it.each(['renomeia o treino B', 'deleta o treino B', 'renomeia o treino que você criou', 'pode renomear o treino que você criou?', 'você salvou o plano? então renomeia', 'deu certo, renomeia o treino B', 'convida a Jessica', 'can you rename the one you created?', 'rename the workout you saved', 'fiz 10 com 30', 'e o jantar?'])('"%s" may ask for something', (text) => {
    expect(onlyWantsToKnow(text)).toBe(false);
  });
});

describe('createdBefore and onlyChanges (DIV-2836)', () => {
  const food: Made = { tool: 'create_composite_food', args: { name: 'Vitamina da casa' }, id: 'f1' };
  const me = { memberId: 'jessica' };

  it('finds what has the same kind and name, and is still there', () => {
    expect(createdBefore([food], 'create_composite_food', { name: 'vitamina da casa' }, me)).toBe(food);
    expect(createdBefore([food], 'create_composite_food', { name: 'Vitamina verde' }, me)).toBeUndefined();
    expect(createdBefore([food], 'create_food', { name: 'Vitamina da casa' }, me)).toBeUndefined();
    expect(createdBefore([food], 'update_composite_food', { name: 'Vitamina da casa' }, me)).toBeUndefined();
    expect(createdBefore([food, { tool: 'delete_food', args: { foodId: 'f1' } }], 'create_composite_food', { name: 'Vitamina da casa' }, me)).toBeUndefined();
    expect(createdBefore([food, { tool: 'delete_food', args: { foodId: 'f2' } }], 'create_composite_food', { name: 'Vitamina da casa' }, me)).toBe(food);
    expect(createdBefore([{ tool: 'propose_recipe', args: { name: 'Bolo' }, id: 'r1' }], 'propose_recipe', { name: 'Bolo' }, me)?.id).toBe('r1');
  });

  it('the same name for someone else is another one: what the first person has is not changed (DIV-2836)', () => {
    const workout: Made = { tool: 'create_workout', args: { name: 'Treino A' }, id: 'w1' };
    expect(createdBefore([workout], 'create_workout', { name: 'Treino A', memberId: 'ana' }, me)).toBeUndefined();
    expect(createdBefore([workout], 'create_workout', { name: 'Treino A', memberId: 'jessica' }, me)).toBe(workout);
    expect(createdBefore([{ ...workout, args: { name: 'Treino A', memberId: 'ana' } }], 'create_workout', { name: 'Treino A' }, me)).toBeUndefined();
  });

  it.each(['muda a Vitamina da casa: agora são 150 g de banana, o resto igual', 'troque a banana por maçã', 'altera o bolo para 4 porções', 'corrige a vitamina', 'change it to 150 g', 'troca a banana por outra fruta', 'muda a outra vitamina', 'swap the banana for another fruit'])('"%s" only changes', (text) => {
    expect(onlyChanges(text)).toBe(true);
  });

  it.each(['cria outra Vitamina da casa com 150 g', 'muda de ideia: cria uma nova', 'faz mais uma igual', 'duplica e troca a banana', 'você salvou?', 'create another one', 'quero outra Vitamina da casa, só troca a banana por maçã', 'mais uma Vitamina da casa, mas muda para 150 g', 'one more shake, but change the milk', 'quero uma vitamina separada, só muda o leite', 'another one, change the banana to 100 g'])('"%s" may want a new one', (text) => {
    expect(onlyChanges(text)).toBe(false);
  });
});

describe('asksToDelete (DIV-2837)', () => {
  it.each(['apaga a receita Bolo de cenoura', 'Pode excluir o treino B?', 'quero remover esse alimento', 'please delete the recipe', 'apaga a receita sem glúten', 'tira a banana da lista'])('"%s" asks to delete', (text) => {
    expect(asksToDelete(text)).toBe(true);
  });

  it.each(['você apagou?', 'como apago uma receita?', 'muda a receita', 'did you delete it?', 'tira uma foto', 'tira minha dúvida', 'não apaga a receita', 'posso apagar depois?', 'pode apagar depois?', 'apaga não', 'não quero apagar', 'quero apagar, mas não agora', 'exclui minha conta', 'quero apagar essa conversa', 'delete my account', 'can you delete it later?'])('"%s" does not', (text) => {
    expect(asksToDelete(text)).toBe(false);
  });

});

describe('asksForComposite (DIV-2870)', () => {
  it.each([
    [true, ['cria um alimento composto chamado Vitamina', 'a banana crua comum']],
    [true, ['cria a receita do bolo', 'agora um alimento composto: vitamina']],
    [true, ['create a composite food called Shake']],
    [false, ['cria um alimento composto', 'melhor uma receita']],
    [false, ['transforma o alimento composto em receita']],
    [false, ['cria uma vitamina com banana e leite']],
    [false, []],
  ])('%s of %j', (is, texts) => {
    expect(asksForComposite(texts)).toBe(is);
  });
});

describe('wantsComposite (DIV-2870)', () => {
  const text = (role: 'user' | 'assistant', said: string, made: readonly Made[] = []): Message =>
    ({ messageId: said, role, state: 'complete', createdAt: '2027-01-02T10:00:00.000Z', parts: [{ type: 'text', text: said }], made }) as unknown as Message;
  const asked = text('user', 'cria um alimento composto chamado Vitamina');
  const created = text('assistant', 'Criei.', [{ tool: 'create_composite_food', args: { name: 'Vitamina' } }]);

  it('until it is made, what the person says is about it', () => {
    expect(wantsComposite([asked, text('assistant', 'Qual banana?')], 'a crua')).toBe(true);
  });

  it('once it is made, only a change is: another request may be a recipe', () => {
    expect(wantsComposite([asked, created], 'sugere um jantar leve')).toBe(false);
    expect(wantsComposite([asked, created], 'muda a Vitamina, põe aveia')).toBe(true);
    expect(wantsComposite([asked, created], 'cria outro alimento composto')).toBe(true);
  });
});

describe('renames (DIV-2872)', () => {
  it.each(['renomeia o treino B para Treino de costas', 'Mude o nome do Theo para Theo Luis', 'troque o nome do plano para Força', 'rename workout B to Back day', 'change the name of the plan to Strength'])('"%s" has the new name', (text) => expect(renames(text)).toBe(true));
  it.each(['renomeia o treino B', 'muda o nome do plano', 'troca a banana para maçã', 'qual é o nome do treino?'])('"%s" does not', (text) => expect(renames(text)).toBe(false));
});

describe('isLastOff (DIV-2834)', () => {
  const made = [{ tool: 'log_workout_set', args: {} }];
  const sent = (state?: string): Message => ({ messageId: 'a', role: 'assistant', state: 'complete', createdAt: '', made, parts: [{ type: 'session_action', action: 'log_set', set: { exerciseIndex: 0, setIndex: 2 }, ...(state ? { state } : {}) }] }) as unknown as Message;
  const talk = { messageId: 'b', role: 'assistant', state: 'complete', createdAt: '', parts: [{ type: 'text', text: 'Não foi registrada.' }] } as unknown as Message;

  it.each(['failed', 'stale', 'undone'])('what the phone told as "%s" did not stay, also after talking about it', (state) => {
    expect(isLastOff([sent(state)])).toBe(true);
    expect(isLastOff([sent(state), talk])).toBe(true);
  });

  it('not when it was applied, when it was done again, or when the panel is past that set', () => {
    expect(isLastOff([])).toBe(false);
    expect(isLastOff([sent()])).toBe(false);
    expect(isLastOff([sent('failed'), sent()])).toBe(false);
    expect(isLastOff([sent('failed')], { exerciseIndex: 0, setIndex: 2 })).toBe(true);
    expect(isLastOff([sent('failed')], { exerciseIndex: 0, setIndex: 3 })).toBe(false);
    expect(isLastOff([sent('failed')], { exerciseIndex: 1, setIndex: 0 })).toBe(false);
  });
});

describe('asksAboutOff (DIV-2834)', () => {
  const off = (tool: string, action: string): Message => ({ messageId: 'a', role: 'assistant', state: 'complete', createdAt: '', made: [{ tool, args: {} }], parts: [{ type: 'session_action', action, state: 'failed' }] }) as unknown as Message;
  const set = [off('log_workout_set', 'log_set')];

  it.each(['você registrou?', 'registrou a série?', 'a série ficou salva?', 'did you log the set?'])('"%s" is about the set that did not stay', (text) => {
    expect(asksAboutOff(text, set)).toBe(true);
  });

  it.each(['a série 1 ficou salva?', 'as séries ficaram salvas?', 'você registrou o jantar?', 'registra a série'])('"%s" may be about something else', (text) => {
    expect(asksAboutOff(text, set)).toBe(false);
  });

  it('the set is not what was off when the workout could not be finished', () => {
    expect(asksAboutOff('a série ficou salva?', [off('finish_workout_session', 'finish')])).toBe(false);
    expect(asksAboutOff('salvou?', [off('finish_workout_session', 'finish')])).toBe(true);
  });
});

describe('onlyToDelete (DIV-2877)', () => {
  const found = (...names: string[]) => [{ familyId: 'f', items: names.map((name, index) => ({ recipeId: `r${index}`, name })) }];

  it.each(['apaga a receita Bolo de cenoura', 'Apaga a receita de bolo de cenoura, por favor.', 'exclui o bolo de cenoura', 'pode apagar a receita chamada Bolo de Cenoura?', 'delete my recipe Bolo de cenoura'])('"%s" names it', (text) => {
    expect(onlyToDelete(text, found('Bolo de cenoura', 'Bolo'))).toBe('Bolo de cenoura');
  });

  it.each(['tira a cenoura da receita Bolo de cenoura', 'apaga o bolo', 'apaga a receita Bolo de cenoura depois', 'muda a receita Bolo de cenoura', 'apaga a receita Bolo de cenoura e o treino B'])('"%s" does not', (text) => {
    expect(onlyToDelete(text, found('Bolo de cenoura'))).toBeUndefined();
  });

  it('the same thing found twice is one, and two with the same name are two', () => {
    expect(onlyToDelete('apaga o bolo', [...found('Bolo'), ...found('Bolo')])).toBe('Bolo');
    expect(onlyToDelete('apaga o bolo', found('Bolo', 'Bolo'))).toBeUndefined();
  });
});

describe('asksAboutLast (DIV-2871)', () => {
  it.each(['você registrou?', 'registrou mesmo?', 'salvou?', 'já foi salvo?', 'tem certeza que registrou?', 'did you log it?'])('"%s" is about what was done last', (text) => {
    expect(asksAboutLast(text)).toBe(true);
  });

  it.each(['você registrou o jantar?', 'registrou as 10 com 30?', 'você salvou o plano?', 'registra de novo', 'e agora?', 'o que esse plano inclui?'])('"%s" is not, or names something', (text) => {
    expect(asksAboutLast(text)).toBe(false);
  });
});

describe('"Foi outra série" (DIV-2873)', () => {
  it.each(['foi outra', 'foi outra série', 'Não, foi outra série!', 'era outra'])('"%s" says that it was something else, and gives nothing to log', (text) => {
    expect(asksForMore(text, false)).toBe(false);
  });

  it.each(['foi outra, 12 com 30', 'foi outra série de 12', 'fiz outra série', 'outra série', 'mais uma'])('"%s" gives what to log', (text) => {
    expect(asksForMore(text, false)).toBe(true);
  });
});
