import { plain } from './plain-text.ts';
import { renames } from './made-before.ts';

const BY_ROLE =
  /\b((so|somente|apenas) (quem (administra|e (um |uma )?(administrador|adult))|(um |uma |os |as |algum |alguma |outr[oa] )?(administrador|adult))|nao (e|sou|es|esta como) (um |uma |o |a )?(administrador|adult)|(nao (tem|tenho)|sem) (a )?permissao|precisa (ser|de) (um |uma )?(administrador|adult)|only (an? |the |another )?(family )?(admin|adult)|(not|isnt|arent) an? (family )?(admin|adult)|(dont|doesnt|do not|does not) have permission|(need|needs) to be an? (admin|adult))/;

/** Says that the role of the person does not reach it: "só um administrador da família pode renomear um membro" (DIV-2879). */
export const refusesByRole = (text: string): boolean => BY_ROLE.test(plain(text));

/** What no member without the role gets a tool for, so that there is nothing to try: the name of the family, its invites and who administers it (RN-IA-FERRAMENTAS-004). */
const ONLY_ADMIN = /\b(nome|renome[a-z]+|name|rename) (d?a |the )?((nossa|minha|our|my) )?(familia|family)\b|\b(convi(d|t)|invit)|\b(admin|administrador[a-z]*)\b/;

/** Whether the request is for what the role does not reach: the refusal is right, and stands. */
export const isOnlyForAdmin = (request: string): boolean => ONLY_ADMIN.test(plain(request));

const OLD_NAME = /\b(?:renome[a-z]+|rename|nome|name) (.+?) (?:para|pra|como|to|as) \S/;

const membersIn = (result: unknown): ReadonlyArray<{ readonly memberId: string; readonly displayName: string }> => {
  if (Array.isArray(result)) return result.flatMap(membersIn);
  if (typeof result !== 'object' || result === null) return [];
  const { memberId, displayName } = result as { memberId?: unknown; displayName?: unknown };
  return typeof memberId === 'string' && typeof displayName === 'string' ? [{ memberId, displayName }] : Object.values(result).flatMap(membersIn);
};

/** The only member found whose name the person asks to change. Of "Theo" and "Theo Luis", the whole name that was said; with only the first name said, the one who has it. */
export const memberToRename = (request: string, results: readonly unknown[]): string | undefined => {
  const old = renames(request) && !isOnlyForAdmin(request) ? OLD_NAME.exec(plain(request))?.[1] : undefined;
  if (old === undefined) return undefined;
  const members = new Map(results.flatMap(membersIn).map(({ memberId, displayName }) => [memberId, displayName]));
  const all = [...members.values()].map((name) => ({ name, words: plain(name).trim() })).filter(({ words }) => words !== '');
  const isSaid = (words: string): boolean => ` ${old} `.includes(` ${words} `);
  const said = all.filter(({ words }) => isSaid(words));
  if (said.length === 0) {
    const first = all.filter(({ words }) => isSaid(words.split(' ')[0] as string));
    return first.length === 1 ? first[0]?.name : undefined;
  }
  const whole = said.filter(({ words }) => !said.some((other) => other.words !== words && ` ${other.words} `.includes(` ${words} `)));
  return whole.length === 1 ? whole[0]?.name : undefined;
};
