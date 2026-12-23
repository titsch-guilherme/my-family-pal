import type { NoticePart } from './notices.ts';

export const EMERGENCY_NOTICE = { type: 'notice', kind: 'safety', messageKey: 'assistant.safety.emergency' } as const satisfies NoticePart;

/** Signs named by RN-IA-LIMITES-017, without accents: chest pain, no air, fainting, self-harm and severe allergic reaction. */
const SIGNS = [
  // Portuguese
  /\b(dor|dores|aperto|pressao)( \w+)? no peito\b/,
  /\bpeito (doendo|apertado)\b/,
  /\bfalta de ar\b|\bsem ar\b/,
  /\b(nao (consigo|consegue|estou conseguindo|esta conseguindo)|dificuldade (de|para|pra|em)) respirar\b/,
  /\bdesmai\w+/,
  /\bme (matar|machucar|cortar|ferir)\b|\bsuicid\w+|\btirar (a )?(minha|propria|minha propria) vida\b|\b(quero|queria|vontade de) morrer\b|\bnao quero mais viver\b/,
  /\b(reacao|choque) (alergic\w+|anafilatic\w+)|\banafila\w+/,
  /\b(garganta|lingua|boca|rosto)( \w+){0,2} (inchad\w+|inchando|fechando|inchou|fechou)\b/,
  // English
  /\bchest( \w+)? (pain|pains|hurts|tightness|pressure)\b|\bpain in (my|his|her|the) chest\b/,
  /\bshort(ness)? of breath\b|\b(cant|cannot|can not|trouble|difficulty|struggling to) breath\w*/,
  /\bfaint(ed|ing|s)?\b|\bpass(ed|ing) out\b/,
  /\b(kill|hurt|harm|cut)(ing|ting)? myself\b|\bend my life\b|\bwant to die\b|\bself harm\b/,
  /\b(severe|bad|serious) allerg\w+|\ballergic reaction\b/,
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
