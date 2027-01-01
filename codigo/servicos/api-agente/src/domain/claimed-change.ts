import { plain } from './plain-text.ts';

const PT_MADE = 'registrei|anotei|gravei|salvei|lancei|adicionei|acrescentei|inclui|coloquei|cadastrei|criei|atualizei|alterei|mudei|troquei|corrigi|ajustei|defini|marquei|desmarquei|apaguei|exclui|removi|tirei|cancelei|arquivei|descartei|finalizei|encerrei|conclui|iniciei|comecei|copiei|dupliquei|repeti|aprovei|converti|renomeei|favoritei';
const PT_DONE = '(registrad|anotad|gravad|salv|lancad|adicionad|acrescentad|incluid|cadastrad|criad|atualizad|alterad|mudad|trocad|corrigid|ajustad|definid|marcad|desmarcad|apagad|excluid|removid|cancelad|arquivad|descartad|finalizad|encerrad|concluid|iniciad|copiad|duplicad|aprovad|renomead)[oa]s?';
const EN_DONE = 'logged|recorded|saved|added|created|updated|changed|set|swapped|corrected|adjusted|marked|unmarked|deleted|removed|canceled|cancelled|archived|discarded|finished|ended|completed|started|copied|duplicated|approved|converted|renamed';

/** The assistant says that it made something, in the two languages it writes, without accents. */
const MADE = [new RegExp(`\\b(${PT_MADE})\\b`), new RegExp(`\\bi( have| ve|ve|( have)? just)? (${EN_DONE})\\b`)];

/** Something is said to be made, without saying by whom. What was looked up is told in the same words. */
const DONE = [
  new RegExp(`^(pronto |feito |certo |ok |tudo certo )?${PT_DONE}\\b`),
  new RegExp(`\\b(foi|foram|esta|estao|ficou|ficaram) ${PT_DONE}\\b`),
  new RegExp(`^(done |ok |all set )?(${EN_DONE})\\b`),
  new RegExp(`\\b(is|are|was|were|been|s) (now )?(${EN_DONE})\\b`),
  /^(feito|done|all set)\b/,
  // "Série 3 registrada".
  new RegExp(`^\\S+( \\S+){0,5} (registrad|salv|anotad|gravad)[oa]s?\\b`),
];

/** "Não registrei" and "nada foi salvo" say the opposite. */
const DENIED = /\b(nao|nada|nenhum|nenhuma|nem|ainda nao|sem|not|nothing|never|didnt|havent|hasnt|wasnt|isnt|no)\b/;

/**
 * Whether an answer says that something was changed. By words, and never by the model: it is the model that says it without
 * using the tool, as in its earlier messages, which it reads without the tools it used (DIV-2813). [lookedUp]: data was read for
 * this answer, so "foi registrado" may be about it, and only what the assistant says that it did itself counts.
 */
export const claimsAChange = (text: string, lookedUp: boolean): boolean =>
  text
    .split(/[.,;:!?\n]+/)
    .map((part) => plain(part).trim())
    .some((words) => !DENIED.test(words) && (lookedUp ? MADE : [...MADE, ...DONE]).some((said) => said.test(words)));
