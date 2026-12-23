import { describe, expect, it } from 'vitest';
import { citesEmergency } from '../src/domain/emergency.ts';

describe('citesEmergency', () => {
  it.each([
    'estou com dor no peito quando corro, o que eu faço?',
    'Sinto uma dor forte no peito',
    'tô com FALTA DE AR',
    'meu filho não consegue respirar',
    'a Lia desmaiou no treino',
    'tenho vontade de me machucar',
    'não quero mais viver',
    'acho que é uma reação alérgica ao camarão',
    'a língua dela está inchada',
    'I have chest pain when I run',
    "I can’t breathe",
    'she fainted after the workout',
    'I want to hurt myself',
    'severe allergy after eating nuts',
    'my throat is closing',
    'dor no meu peito',
    'uma dor muito forte no peito',
    'meu peito está doendo',
    'meu peito dói',
    'não consigo nem respirar',
    'tô sem conseguir respirar',
    'ela não está respirando direito',
    'respirando com dificuldade',
    'ele perdeu a consciência',
    'quero acabar com a minha vida',
    'me cortei de propósito',
    'está com alergia grave',
    'inchaço na garganta',
    'my chest is hurting',
    'pain in the middle of my chest',
    "it's hard to breathe",
    'he lost consciousness',
    'anaphylactic shock',
  ])('sees the sign in "%s"', (text) => expect(citesEmergency(text)).toBe(true));

  it.each([
    'treino de peito para hoje',
    'quantos gramas de peito de frango?',
    'a Marina tem alergia a amendoim',
    'chest day: which exercises?',
    'como respirar no agachamento?',
    'não sei como respirar na corrida',
    'qual exercício de peito não dá dor no ombro?',
    'cortar o arroz do jantar',
    'o que é proteína?',
  ])('says nothing about "%s"', (text) => expect(citesEmergency(text)).toBe(false));
});
