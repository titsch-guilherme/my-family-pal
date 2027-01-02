import { describe, expect, it } from 'vitest';
import { claimsAChange, deniesAChange, withoutOfBefore } from '../src/domain/claimed-change.ts';

describe('claimsAChange (DIV-2813)', () => {
  it.each([
    'Registrei a 3ª série da Rosca direta: 10 repetições com 30 kg. Você terminou as séries deste exercício.',
    'Registrado: 1ª série de Rosca direta, 10 repetições com 30 kg.',
    'Série 3 de 3 registrada: 10 repetições com 30 kg.',
    'Pronto, a sessão do Treino A foi finalizada. O app mostrou o resumo.',
    'Pronto! Salvei o seu peso de 82,4 kg.',
    'Seu almoço foi registrado.',
    'Excluí o lançamento do café da manhã.',
    'O leite não estava na lista, então adicionei.',
    'I logged set 3: 10 reps with 65 lb.',
    "I've updated your weight.",
    'Done. Your lunch was saved.',
    'Logged: 10 reps with 65 lb.',
    'Set 3 logged: 10 reps with 65 lb.',
    'Registrei 150 g de arroz no almoço.',
    'A 3ª série do Supino foi registrada no treino.',
    'Adicionei leite sem lactose à lista.',
    'Registrei o almoço e não falta mais nada hoje.',
    'Peso atualizado para 82 kg.',
    'Treino concluído.',
    'Leite adicionado à lista.',
    'Série 3 feita.',
    'Por aqui tudo registrado!',
    'Acabei de registrar a série 3.',
    "I've now added milk to the list.",
    'I have successfully logged your lunch.',
  ])('says that something was done: %s', (text) => {
    expect(claimsAChange(text, false)).toBe(true);
  });

  it.each([
    'A série não foi registrada, porque o treino mudou antes da sua resposta.',
    'Nada foi salvo. Quer tentar de novo?',
    'Quer que eu registre a série 3?',
    'Vou registrar a série atual.',
    'Posso sugerir ideias, sem depender de receitas cadastradas.',
    'Com a série 3 feita, faltam 2 exercícios.',
    'Quando o treino for concluído, eu mostro o resumo.',
    'Série 3 não registrada.',
    'Faltam 2 séries neste exercício.',
    'Sua família se chama Teste.',
    "I didn't log it. Do you want me to try again?",
    'You have 2 sets left.',
    'O plano inclui 3 treinos por semana.',
    'Essa dieta exclui glúten.',
    'Ainda não registrei no almoço.',
    'A série terminou sem ser registrada.',
    'Set 3 is next: 10 reps with 65 lb.',
    'No dinner was saved today.',
  ])('does not: %s', (text) => {
    expect(claimsAChange(text, false)).toBe(false);
  });

  it('what was looked up is told in the same words: only what the assistant says that it did counts', () => {
    expect(claimsAChange('Seu último peso foi registrado em 4 de janeiro.', true)).toBe(false);
    expect(claimsAChange('Registrei a série 3.', true)).toBe(true);
  });
});

describe('deniesAChange (DIV-2830)', () => {
  it.each(['Não registrei.', 'Você tem razão, não salvei o plano.', 'O plano não está salvo.', 'Nada foi salvo.', 'I have not saved it.', 'It was not saved.', "I didn't save it."])('"%s" says that it was not done', (text) => {
    expect(deniesAChange(text)).toBe(true);
  });

  it.each(['O plano está salvo.', 'O plano já está salvo, não há nada a fazer.', 'Nada a fazer: o plano já está salvo.', 'Sim.', 'The plan is saved, nothing else to do.'])('"%s" does not', (text) => {
    expect(deniesAChange(text)).toBe(false);
  });
});

describe('What only tells which one it was (DIV-2876)', () => {
  const claims = (text: string): boolean => claimsAChange(withoutOfBefore(text, 2), false);

  it.each([
    // As the model wrote it in dev, in the measure of 7181696608.
    'Não entendi bem: a série que registrei foi a 1 de Afundo com halteres, com 10 repetições e 30 kg. Você quer corrigir essa série ou foi outra coisa?',
    'A última série que eu registrei foi a 2.',
    'The last set I logged was set 1. Was it another one?',
  ])('"%s" says nothing of now', (text) => {
    expect(claims(text)).toBe(false);
    expect(claimsAChange(text, false)).toBe(true);
  });

  it.each([
    'Confirmo que registrei a série 2.',
    'Registrei a série que você fez.',
    'Atualizei o treino que criei.',
    'A série que registrei agora foi a 2.',
    'A série que registrei está salva.',
    'A série que registrei foi a 1, e anotei a 2.',
    'The set I just logged was saved.',
    // Found in the review: another set, another thing, and what comes after.
    'A série que registrei foi a 3.',
    'A série que registrei foi com 12 repetições.',
    'A série 2 que registrei foi com 30 kg.',
    'A série que registrei não foi a 1, registrei a 2.',
    'A série que registrei foi a 1. Anotei a 2.',
    'Aqui está o treino que criei para você: supino, 3 x 10.',
    'Pronto, este é o item que adicionei.',
    'The set I logged was set 3.',
  ])('"%s" still says that it was done', (text) => {
    expect(claims(text)).toBe(true);
  });
});
