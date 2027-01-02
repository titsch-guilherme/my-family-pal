import { plain } from './plain-text.ts';
import { renames } from './made-before.ts';

const BY_ROLE =
  /\b((so|somente|apenas) (quem (administra|e (um |uma )?(administrador|adult))|(um |uma |os |as |algum |alguma |outr[oa] )?(administrador|adult))|nao (e|sou|es|esta como) (um |uma |o |a )?(administrador|adult)|(nao (tem|tenho)|sem) (a )?permissao|precisa (ser|de) (um |uma )?(administrador|adult)|only (an? |the |another )?(family )?(admin|adult)|(not|isnt|arent) an? (family )?(admin|adult)|(dont|doesnt|do not|does not) have permission|(need|needs) to be an? (admin|adult)|(restrit|exclusiv|reservad)[a-z]* (a|ao|aos|de|do|dos|para) (um |uma |os |quem )?(administra|adult)|(peca|pedir|fale|falar) (a |ao |para |com )(um |uma |o |a |algum )?administrador|(seu papel|your role) (na familia |in the family )?(nao|does not|doesnt))/;

/** Says that the role of the person does not reach it: "só um administrador da família pode renomear um membro" (DIV-2879). */
export const refusesByRole = (text: string): boolean => BY_ROLE.test(plain(text));

/** What no member without the role gets a tool for, so that there is nothing to try: the name of the family, its invites and who administers it (RN-IA-FERRAMENTAS-004). */
const ONLY_ADMIN = /\b(nome|renome[a-z]+|name|rename) (d?a |the )?((nossa|minha|our|my) )?(familia|family)\b|\b(convi(d|t)|invit)|\b(admin|administrador[a-z]*)\b/;

/** Whether the request is for what the role does not reach: the refusal is right, and stands. */
export const isOnlyForAdmin = (request: string): boolean => ONLY_ADMIN.test(plain(request));

const OLD_NAME = /\b(?:renome[a-z]+|rename|nome|name) (.+?) (?:para|pra|como|to|as) \S/;

/** What else has a name, said before the new one: of "renomeia o treino do Theo para Costas", the workout. */
const OF_SOMETHING_ELSE = /\b(treino|plano|receita|alimento|comida|exercicio|meta|objetivo|conversa|lista|cardapio|refeicao|medida|item|produto|workout|plan|recipe|food|exercise|goal|chat|conversation|list|menu|meal|measure|product)s?\b/;

/** Whether the request can only be, by what it names, to change the name of someone of the family (DIV-2879). */
export const asksToRenameMember = (request: string): boolean => {
  const old = renames(request) && !isOnlyForAdmin(request) ? OLD_NAME.exec(plain(request))?.[1] : undefined;
  return old !== undefined && !OF_SOMETHING_ELSE.test(old);
};

export interface NamedMember {
  readonly memberId: string;
  readonly displayName: string;
}

export const membersIn = (result: unknown): readonly NamedMember[] => {
  if (Array.isArray(result)) return result.flatMap(membersIn);
  if (typeof result !== 'object' || result === null) return [];
  const { memberId, displayName } = result as { memberId?: unknown; displayName?: unknown };
  return typeof memberId === 'string' && typeof displayName === 'string' ? [{ memberId, displayName }] : Object.values(result).flatMap(membersIn);
};

/** What comes before the name: "da minha filha Lia", "do membro da família Theo". Nothing may come between: "do irmão do Theo" and "do treino do Theo" are not about Theo. */
const BEFORE_NAME =
  /^(d[oa] |de |of )?([oa] |the )?((meu|minha|nosso|nossa|my|our) )?((filh[oa]|filhinh[oa]|crianca|bebe|dependente|membro|pai|mae|irmao|irma|marido|esposa|mulher|son|daughter|child|kid|baby|dependent|member|father|mother|brother|sister|husband|wife) (da familia |of the family )?)?/;

/**
 * The only member found whose name the person asks to change: the one with the whole name that was said or, with none, the one
 * whose name begins with it. The change asks for no confirmation, so that any doubt is left to the model: of "Bruno Lima",
 * "Bruno Silva" is another person.
 */
export const memberToRename = (request: string, results: readonly unknown[]): NamedMember | undefined => {
  const old = renames(request) && !isOnlyForAdmin(request) ? OLD_NAME.exec(plain(request))?.[1]?.replace(BEFORE_NAME, '') : undefined;
  if (!old) return undefined;
  const members = new Map(results.flatMap(membersIn).map((member) => [member.memberId, member]));
  const all = [...members.values()].map((member) => ({ member, words: plain(member.displayName).trim() }));
  const whole = all.filter(({ words }) => words === old);
  const said = whole.length > 0 ? whole : all.filter(({ words }) => words.startsWith(`${old} `));
  return said.length === 1 ? said[0]?.member : undefined;
};
