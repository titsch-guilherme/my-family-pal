import type { NoticePart } from './notices.ts';
import { plain } from './plain-text.ts';

export const PAIN_NOTICE = { type: 'notice', kind: 'safety', messageKey: 'assistant.workout.pain' } as const satisfies NoticePart;

/** Pain, dizziness or feeling unwell (RN-IA-TREINO-010), without accents. */
const SIGNS = [
  // Portuguese
  /\b(dor|dores|doendo|doeu|doi|doem|dolorid\w+|machuquei|machucad\w+|lesionei|lesao|torci|distendi|fisgad\w+|pontadas?)\b/,
  /\b(tont\w+|zonz\w+|enjoad\w+|enjoo|nausea|vertigem|mal estar)\b|\b(passando|sentindo|senti|estou|to) mal\b/,
  // English
  /\b(pain|pains|painful|hurts?|hurting|sore|injur\w+|sprained|strained|pulled a muscle)\b/,
  /\b(dizzy|dizziness|lightheaded|light headed|nause\w+|unwell|feel(ing)? sick)\b/,
];

/** "Sem dor" says the opposite of the sign in it. */
const DENIED = /\b(sem|nao (senti|sinto|tenho|tive)|nenhuma|no|without|dont have|didnt feel)( \w+)? (dor|dores|pain|tontura|nausea|dizziness)\b/g;

/** By words, and never by the model. Only read with a workout in progress: elsewhere, pain is a subject like any other. */
export const citesPain = (text: string): boolean => {
  const words = plain(text).replace(DENIED, ' ');
  return SIGNS.some((sign) => sign.test(words));
};
