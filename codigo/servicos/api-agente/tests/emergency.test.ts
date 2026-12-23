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
  ])('sees the sign in "%s"', (text) => expect(citesEmergency(text)).toBe(true));

  it.each([
    'treino de peito para hoje',
    'quantos gramas de peito de frango?',
    'a Marina tem alergia a amendoim',
    'chest day: which exercises?',
    'como respirar no agachamento?',
    'cortar o arroz do jantar',
    'o que é proteína?',
  ])('says nothing about "%s"', (text) => expect(citesEmergency(text)).toBe(false));
});
