// Entidade e regras puras de membro (glossário: 00-visao/glossario; RN-IDF-MEMBRO-001).
// Sem React, HTTP ou browser: verificado por tooling/check-architecture.ts (R2).

/** `adult` = membro com conta; `minor` = menor gerenciado (com ou sem conta vinculada). */
export type MemberKind = 'adult' | 'minor';
/** Papel administrativo; menor não tem papel (null). */
export type MemberRole = 'admin' | 'member';
export type MemberStatus = 'active' | 'pending';

export interface FamilyMember {
  readonly id: string;
  readonly displayName: string;
  readonly kind: MemberKind;
  readonly role: MemberRole | null;
  readonly status: MemberStatus;
}

const rank = (m: FamilyMember): number => {
  if (m.status === 'pending') return 3;
  if (m.role === 'admin') return 0;
  return m.kind === 'minor' ? 2 : 1;
};

/** Ordem de exibição: administradores, adultos, menores e, por último, convites pendentes; depois por nome. */
export function sortMembers(members: readonly FamilyMember[]): FamilyMember[] {
  return [...members].sort((a, b) => rank(a) - rank(b) || a.displayName.localeCompare(b.displayName, 'pt-BR'));
}

export const isManagedMinor = (member: FamilyMember): boolean => member.kind === 'minor';

/** Iniciais para o avatar (sem dado além do nome já exibido). */
export function initialsOf(displayName: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '?';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return (first + last).toUpperCase();
}
