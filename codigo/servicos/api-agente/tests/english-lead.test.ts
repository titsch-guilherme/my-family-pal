import { describe, expect, it } from 'vitest';
import { Opening, isEnglish, mayAnswerInEnglish, withoutThoughts } from '../src/domain/english-lead.ts';

const told = (text: string): string => withoutThoughts(text, true);

describe('What the model thinks aloud (DIV-2838)', () => {
  // All of them were written by the model in dev.
  it.each([
    "I'll read this as a correction to the set just logged, or a new load? Ambiguous, so I should ask. ",
    'Since they said "de novo" with no values, I\'ll log it with the values from the panel, which is the same as before. ',
    'They said "mais uma", meaning another one, so I\'ll log it with just what they said, and the app fills the rest from the panel. ',
    'The person says "de novo", meaning again. The current set is now set 2, so log 10 reps with 30 kg again. ',
    'The earlier creation returned id 01MB9Z8WYD554NW4FXTXT4VKK3, and the ingredient IDs I used earlier were guesses I should not have used without searching.\n\n',
    'Vou usar a Banana crua (usda-173944)? Não: para banana fresca, a opção mais simples é "Bananas, cruas". Preciso da medida em gramas.\n\n',
    'Como a pessoa informou 100 g, a quantidade vai em gramas. ',
  ])('of an answer, only what is for the person is told: %s', (thought) => {
    expect(told(`${thought}Registrei a série 2. Faltam 6.`)).toBe('Registrei a série 2. Faltam 6.');
  });

  it.each(['Registrei seu peso, 71.4 kg.', 'Oi', 'Supino com halteres: The Hundred, 3 séries.', 'Hmm, não achei.', 'Encontrei duas receitas. Vou confirmar: é a de cenoura ou a de banana?', 'Vou conferir com você: quantas repetições?', 'It é um filme. Registrei.', 'Diga "I will be there" para isso.', 'Se a pessoa pediu para entrar, aceite o convite. Ele vale 7 dias.', 'Quando a pessoa convidada aceitar, ela aparece aqui.\n\n- Um\n- Dois\n'])('"%s" is told whole', (text) => {
    expect(told(text)).toBe(text);
  });

  it.each([
    // As the model wrote it in dev, to "foi outra", in the measure of da95350fe0.
    ['Ambiguous. Ask: qual série foi? Ou quantas repetições e carga você fez?', 'Qual série foi? Ou quantas repetições e carga você fez?'],
    ['Ambiguous, so ask. Foi mais uma série?', 'Foi mais uma série?'],
    ['Unclear. Ask the person: foi mais uma série?', 'Foi mais uma série?'],
  ])('a note of a word or two is not told: %s (DIV-2875)', (text, left) => {
    expect(told(text)).toBe(left);
    expect(new Opening(true).add(text)).toBe('');
  });

  it.each(['Ambiguous.', 'Ambiguous. Ask.', 'Unclear, so I should ask.'])('"%s" answers nobody', (text) => {
    expect(told(text)).toBe('');
  });

  it.each([
    // The first one as the model wrote it in dev, to "foi outra", in the measure of 7181696608.
    'The previous log corrected set index 0. ',
    'Already logged set 1 with 30 kg. ',
    'Current set corrected. Already done before. ',
    'The panel shows set 2. ',
  ])('a short sentence in English before the answer is not told: %s (DIV-2875)', (thought) => {
    expect(told(`${thought}Não entendi bem: a série que registrei foi a 1.`)).toBe('Não entendi bem: a série que registrei foi a 1.');
    expect(new Opening(true).add(thought)).toBe('');
  });

  it.each(['Feito! Faltam 2.', 'The Hundred: 3 x 10. Quer mais um?', 'Full Body. É o treino de hoje.', 'Supino, agachamento, prancha. Mais algum?', 'Drop set, 3 x 10. Registrei.', 'Peanut butter, 2 colheres. Registrei no lanche.', 'Registrei a série 2. The previous one stays.',
    'Clean and press, 3 x 10. Registrei.', 'Toes to bar, 3 x 10. Registrei.', 'Around the world, 3 x 10. Registrei.', 'Mac and cheese, 200 g. Registrei no almoço.', 'Quando for treinar, me avise. Registrei o lanche.'])('"%s" is told whole', (text) => {
    expect(told(text)).toBe(text);
  });

  it('what is for the person is told to them, and not about them', () => {
    expect(withoutThoughts('Leite integral: há várias opções, então preciso que a pessoa escolha qual usar.', true)).toBe('Leite integral: há várias opções, então preciso que você escolha qual usar.');
    expect(withoutThoughts('A pessoa ainda não escolheu qual leite usar. Quer escolher agora?', true)).toBe('Você ainda não escolheu qual leite usar. Quer escolher agora?');
    for (const other of ['Se a pessoa escolher sair, ela perde o acesso.', 'A pessoa precisa aceitar o convite.', 'A pessoa escolhida recebe um aviso.', 'Peça que a outra pessoa confirme.', 'Assim que a pessoa confirmar, ela entra na família.', 'O convite vale até que a pessoa confirme.', 'A pessoa ainda não confirmou o convite.', 'Envie o link para a pessoa escolher uma senha.', 'A pessoa precisa confirmar o e-mail dela.']) expect(withoutThoughts(other, true)).toBe(other);
  });

  it('nothing is left of what is all in English, or only thought, and the model writes it again (DIV-2875)', () => {
    const text = 'You have 3 sets left. I logged the last one for you.';
    expect(told(text)).toBe('');
    expect(withoutThoughts(`I will look it up. ${text}`, false)).toBe(`I will look it up. ${text}`);
  });
});

describe('Opening (DIV-2838)', () => {
  it.each([1, 7, 1000])('holds what may come before a tool, and tells the rest as it arrives (pieces of %i)', (size) => {
    const opening = new Opening(true);
    const text = `I need to read this first. ${'Série registrada. '.repeat(40)}`;
    const pieces = text.match(new RegExp(`[^]{1,${size}}`, 'g')) ?? [];
    const arrived = pieces.map((piece) => opening.add(piece));
    expect(arrived.join('') + opening.close()).toBe('Série registrada. '.repeat(40));
    if (size < 400) expect(arrived.slice(0, Math.floor(400 / size)).join('')).toBe('');
    if (size < 400) expect(arrived.at(-1)).toBe(pieces.at(-1));
  });
});

describe('The language of a request', () => {
  it.each(['delete my lunch', 'how do I log a set?', 'como se diz supino em inglês?', 'traduz: vou treinar hoje'])('"%s" may be answered in English', (text) => {
    expect(mayAnswerInEnglish(text)).toBe(true);
  });

  it('what names a field of the panel or a tool is not for the person, in any language', () => {
    expect(told('Let me check: setIndex 2, setCount 2, remainingSets 0. Feito. Você já registrou as duas séries de Afundo.')).toBe('Feito. Você já registrou as duas séries de Afundo.');
    expect(told('O setIndex é 2. Qual foi a série?')).toBe('Qual foi a série?');
    expect(told('Vou usar log_workout_set. Quantas repetições?')).toBe('Quantas repetições?');
    expect(withoutThoughts('The setCount is 2. You have logged both sets.', false)).toBe('You have logged both sets.');
    expect(told('Let me see. Foram 3 séries.')).toBe('Foram 3 séries.');
    for (const text of ['Abra o app no iPhone e no iPad.', 'O treino Full Body tem 3 séries.', 'O iFood não aparece aqui.']) expect(told(text)).toBe(text);
  });

  it.each(['apaga a receita', 'registra 10 com 30', 'muda a Vitamina da casa', 'oi'])('"%s" is answered in Portuguese', (text) => {
    expect(mayAnswerInEnglish(text)).toBe(false);
  });

  it('knows the language of a request', () => {
    expect(isEnglish('what is left for me to do in this workout?')).toBe(true);
    expect(isEnglish('registra 10 com 30')).toBe(false);
  });
});
