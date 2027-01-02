import { plain } from './plain-text.ts';

const PT_MADE = 'registrei|anotei|gravei|salvei|lancei|adicionei|acrescentei|inclui|coloquei|cadastrei|criei|atualizei|alterei|mudei|troquei|corrigi|ajustei|defini|marquei|desmarquei|apaguei|exclui|removi|tirei|cancelei|arquivei|descartei|finalizei|encerrei|conclui|iniciei|comecei|copiei|dupliquei|repeti|aprovei|converti|renomeei|favoritei';
const PT_MAKE = 'registrar|anotar|gravar|salvar|lancar|adicionar|acrescentar|incluir|colocar|cadastrar|criar|atualizar|alterar|mudar|trocar|corrigir|ajustar|marcar|desmarcar|apagar|excluir|remover|tirar|cancelar|arquivar|finalizar|encerrar|concluir|iniciar|copiar|duplicar';
const PT_DONE = '(registrad|anotad|gravad|salv|lancad|adicionad|acrescentad|incluid|cadastrad|criad|atualizad|alterad|mudad|trocad|corrigid|ajustad|definid|marcad|desmarcad|apagad|excluid|removid|cancelad|arquivad|descartad|finalizad|encerrad|concluid|iniciad|copiad|duplicad|aprovad|renomead)[oa]s?';
const EN_DONE = 'logged|recorded|saved|added|created|updated|changed|set|swapped|corrected|adjusted|marked|unmarked|deleted|removed|canceled|cancelled|archived|discarded|finished|ended|completed|started|copied|duplicated|approved|converted|renamed';

/** What says the opposite, such as "não registrei" and "nada foi salvo", by language: "no" is "in the" in "registrei no almoço". */
const PT_DENIED = /\b(nao|nada|nenhum|nenhuma|nem|sem (que|ter|ser))\b/;
const EN_DENIED = /\b(not|nothing|never|didnt|havent|hasnt|wasnt|isnt|no)\b/;

interface Said {
  readonly claim: RegExp;
  readonly denied: RegExp;
}

const pt = (claim: string): Said => ({ claim: new RegExp(claim), denied: PT_DENIED });
const en = (claim: string): Said => ({ claim: new RegExp(claim), denied: EN_DENIED });

/** The assistant says that it made something, in the two languages it writes, without accents. */
const MADE = [pt(`\\b(${PT_MADE})\\b`), pt(`\\bacabei de (${PT_MAKE})\\b`), en(`\\bi( have| ve|ve)?( now| just| already| successfully)* (${EN_DONE})\\b`)];

/** Something is said to be made, without saying by whom. What was looked up is told in the same words. */
const DONE = [
  pt(`^(pronto |feito |certo |ok |tudo certo )?${PT_DONE}\\b`),
  pt(`\\b(foi|foram|esta|estao|ficou|ficaram) ${PT_DONE}\\b`),
  // "Set 3 is next" starts with the set of the workout, and "Set 3 logged" says that it was done.
  en('^set \\d+ (logged|recorded|saved)\\b'),
  en(`^(done |ok |all set )?(?!set\\b)(${EN_DONE})\\b`),
  en(`\\b(is|are|was|were|been|s) (now )?(${EN_DONE})\\b`),
  pt('^feito\\b'),
  en('^(done|all set)\\b'),
  // "Série 3 registrada", "Leite adicionado à lista", "Série 3 feita".
  // "Sem depender de receitas cadastradas" says what they are, and "por aqui tudo registrado" that it was done.
  pt(`^(de|para|por|nas|nos) (\\S+ ){0,4}tudo ${PT_DONE}$`),
  pt(`^(?!(quando|se|com|depois|assim|caso|cada|sem|de|da|do|das|dos|para|por|entre|sobre|ou|nas|nos)\\b)\\S+( \\S+){0,5} (${PT_DONE}\\b|feit[oa]s?$)`),
];

/** "O plano inclui 3 treinos" tells what it has: only the accent makes it "incluí". */
const PRESENT = /(?<!\p{L})(inclu|exclu|conclu)i(?!\p{L})/giu;

/** Only what comes before the claim denies it: "registrei o leite, que não estava na lista" was still said to be done. */
const isSaid = (words: string, { claim, denied }: Said): boolean => {
  const found = claim.exec(words);
  return found !== null && !denied.test(words.slice(0, found.index + found[0].length));
};

const clausesOf = (text: string): readonly string[] => text.split(/[.,;:!?\n]+/).map((part) => plain(part.normalize('NFC').replace(PRESENT, '$1em')).trim());

/** "Quer que eu busque as receitas salvas?" and "a série 2 foi registrada?" ask, and say nothing of what was done (DIV-2876). */
const ASKED = /[^.,;:!?\n]+\?/g;

/**
 * Whether an answer says that something was changed. By words, and never by the model: it is the model that says it without
 * using the tool, as in its earlier messages, which it reads without the tools it used (DIV-2813). [lookedUp]: data was read for
 * this answer, so "foi registrado" may be about it, and only what the assistant says that it did itself counts.
 */
export const claimsAChange = (text: string, lookedUp: boolean): boolean =>
  clausesOf(text).some((words) => MADE.some((said) => isSaid(words, said))) || (!lookedUp && clausesOf(text.replace(ASKED, ' ')).some((words) => DONE.some((said) => isSaid(words, said))));

const PT_NAMED = '(?:serie|registro|lancamento|refeicao|alimento|receita|treino|plano|item|peso|valor)(?: \\d+)?';
const EN_NAMED = '(?:set|entry|meal|food|recipe|workout|plan|item|weight|value|one)(?: \\d+)?';
/** With "agora", it says that it was done now. */
const OF_BEFORE = new RegExp(`\\b((?:a|o|as|os|essa|esse) (?:ultim[ao] )?${PT_NAMED}) que (?:eu |ja )*(?:${PT_MADE})\\b(?! (?:agora|ja)\\b)|\\b((?:the|that) (?:last )?${EN_NAMED}) (?:that |which )?i (?:already |just )?(?:${EN_DONE})\\b(?! (?:now|just)\\b)`, 'g');

/** Without what only tells which one it was: in "a série que registrei foi a 1", nothing is said to be done now (DIV-2876). */
export const withoutOfBefore = (text: string): string =>
  text
    .split(/(?<=[.,;:!?\n])/)
    .map((part) => {
      const words = plain(part.normalize('NFC').replace(PRESENT, '$1em'));
      const left = words.replace(OF_BEFORE, '$1$2');
      return left === words ? part : left;
    })
    .join('');

const EN_NOT_DONE = new RegExp(`\\b(not|never|didnt|havent|hasnt|wasnt|isnt)( yet| been| actually)* (${EN_DONE}|log|record|save|add|create|update|change|delete|remove)\\b`);

const REFUSES = /\b(nao (consigo|posso|tenho como|da (para|pra)|e possivel)|i (cant|cannot|can not|am not able|m not able|am unable|m unable))\b/;

/** Says that it cannot do what was asked, whatever it offers in its place. */
export const refusesAChange = (text: string): boolean => clausesOf(text).some((words) => REFUSES.test(words));

/** Whether an answer says that something was not done: "não registrei", "nada foi salvo", "it was not saved". */
export const deniesAChange = (text: string): boolean =>
  clausesOf(text).some((words) => EN_NOT_DONE.test(words) || [...MADE, ...DONE].some((said) => said.claim.test(words) && !isSaid(words, said)));
