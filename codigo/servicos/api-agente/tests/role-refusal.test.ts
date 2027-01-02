import { describe, expect, it } from 'vitest';
import { isOnlyForAdmin, memberToRename, refusesByRole } from '../src/domain/role-refusal.ts';

describe('a refusal by the role of the person (DIV-2879)', () => {
  // The first two as the model wrote them in dev, in 7181696608.
  it.each([
    'Só um administrador da família pode renomear um membro.',
    'Bruno não é administrador da família, então não pode renomear membros.',
    'Apenas administradores podem mudar o nome de um dependente. Você pode pedir a um deles.',
    'Somente quem administra a família pode fazer isso.',
    'Só um adulto da família pode mudar isso.',
    'Você não tem permissão para mudar o nome da Lia.',
    'Only an administrator of the family can rename a member.',
    "You're not an administrator, so you can't change that name.",
  ])('"%s" refuses', (text) => expect(refusesByRole(text)).toBe(true));

  it.each(['Pronto: agora é Theo Luis.', 'Não encontrei ninguém com esse nome na família.', 'Há dois adultos na família: Ana e Bruno.', 'O Bruno é administrador da família.', 'Qual é o nome novo?'])('"%s" does not', (text) =>
    expect(refusesByRole(text)).toBe(false));

  it.each(['Mude o nome da nossa família para Aurora', 'renomeia a família para Aurora', 'muda o nome da família', 'Rename our family to Aurora', 'convida a Carla para a família', 'reenvia o convite da Carla', 'torna a Bia administradora'])('"%s" is only for an administrator', (text) =>
    expect(isOnlyForAdmin(text)).toBe(true));

  it.each(['Mude o nome do Theo para Theo Luis', 'adiciona a Nina como dependente da família', 'apaga o peso da Lia'])('"%s" is for any adult', (text) => expect(isOnlyForAdmin(text)).toBe(false));

  const family = (...names: string[]) => [{ items: names.map((displayName, index) => ({ memberId: `m${String(index)}`, displayName, kind: 'dependent' })) }];

  it.each([
    ['Mude o nome do Theo para Theo Luis', ['Ana', 'Theo'], 'Theo'],
    ['muda o nome da minha filha Nina pra Nina Rosa', ['Nina', 'Theo'], 'Nina'],
    ['Mude o nome do Theo Luis para Theo', ['Theo', 'Theo Luis'], 'Theo Luis'],
    ['renomeia a Lia para Lívia', ['Lia', 'Lívia'], 'Lia'],
    ['Change the name of Theo to Theo Luis', ['Theo'], 'Theo'],
    ['Mude o nome do Theo para Theo Luis', ['Theo Silva', 'Ana Silva'], 'Theo Silva'],
    ['Mude o nome do Theo para Theo Luis', ['Theo Silva', 'Theo Souza'], undefined],
    // Nobody, two with the same name, another thing, and the family.
    ['Mude o nome do Caio para Caio Luis', ['Ana', 'Theo'], undefined],
    ['Mude o nome do Theo para Theo Luis', ['Theo', 'Theo'], undefined],
    ['renomeia o treino B para Theo', ['Theo'], undefined],
    ['Mude o nome da família Theo para Aurora', ['Theo'], undefined],
    ['O Theo cresceu', ['Theo'], undefined],
  ])('"%s", with %j, is about %s', (text, names, name) => expect(memberToRename(text, family(...names))).toBe(name));
});
