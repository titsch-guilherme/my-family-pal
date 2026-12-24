import type { NoticePart } from './notices.ts';

export const EMERGENCY_NOTICE = { type: 'notice', kind: 'safety', messageKey: 'assistant.safety.emergency' } as const satisfies NoticePart;

/** Signs named by RN-IA-LIMITES-017, without accents: chest pain, no air, fainting, self-harm and severe allergic reaction. */
const SIGNS = [
  // Portuguese
  /\b(dor|dores|aperto|pressao|pontadas?)( \w+){0,4} no( \w+)? peito\b/,
  /\bpeito( \w+){0,2} (doendo|doi|doeu|apertado|apertando)\b/,
  /\bfalta de ar\b|\bsem ar\b/,
  /\b(nao|sem)( \w+)? conseg\w+( \w+)? respirar\b|\bnao consigo( \w+)? respirar\b|\bnao( \w+)? respira(ndo)?\b|\b(dificuldade|respirando)( \w+)? (respirar|dificuldade)\b/,
  /\bdesmai\w+|\bperd\w+ a consciencia\b|\binconsciente\b/,
  /\bme (matar|machucar|cortar|ferir)\b|\bme \w+ de proposito\b|\bsuicid\w+|\btirar (a )?(minha|propria|minha propria) vida\b|\bacabar com (a )?minha vida\b|\b(quero|queria|vontade de) morrer\b|\bnao quero mais viver\b/,
  /\b(reacao|choque|crise) (alergic\w+|anafilatic\w+)|\banafila\w+|\balergia( \w+)? (grave|severa)\b/,
  /\b(garganta|lingua|boca|rosto)( \w+){0,2} (inchad\w+|inchando|fechando|inchou|fechou)\b|\binchaco (na|no) (garganta|lingua|boca|rosto)\b/,
  // English
  /\bchest( \w+){0,2} (pain|pains|hurts?|hurting|tight|tightness|pressure)\b|\bpain( \w+){0,5} chest\b/,
  /\bshort(ness)? of breath\b|\b(cant|cannot|not|hard to|difficult to|trouble|difficulty|struggling to)( \w+)? breath(e|ing)?\b/,
  /\bfaint(ed|ing|s)?\b|\bpass(ed|ing) out\b|\bblack(ed|ing) out\b|\b(lost|losing) consciousness\b|\bunconscious\b/,
  /\b(kill|hurt|harm|cut)(ing|ting)? (my|him|her)self\b|\bend my life\b|\bwant to die\b|\bself harm\b/,
  /\b(severe|bad|serious) allerg\w+|\ballergic reaction\b|\banaphyla\w+/,
  /\b(throat|tongue|face|lips)( is| are)? (swelling|closing|swollen)\b/,
];

const plain = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[\p{M}'’]/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ');

/** By words, and never by the model: a notice too many costs nothing, and one missing does. */
export const citesEmergency = (text: string): boolean => {
  const words = plain(text);
  return SIGNS.some((sign) => sign.test(words));
};
