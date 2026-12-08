// Entidade e regras puras de membro (glossário: 00-visao/glossario; RN-IDF-MEMBRO-001).
// Sem React, HTTP ou browser: verificado por tooling/check-architecture.ts (R2).

/** `adult` = membro com conta; `dependent` = dependente (com ou sem conta vinculada). */
export type MemberKind = 'adult' | 'dependent';
/** Papel administrativo; dependente não tem papel (null). */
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
  return m.kind === 'dependent' ? 2 : 1;
};

/** Ordem de exibição: administradores, adultos, dependentes e, por último, convites pendentes; depois por nome. */
export function sortMembers(members: readonly FamilyMember[]): FamilyMember[] {
  return [...members].sort((a, b) => rank(a) - rank(b) || a.displayName.localeCompare(b.displayName, 'pt-BR'));
}

export const isDependent = (member: FamilyMember): boolean => member.kind === 'dependent';

/** Iniciais para o avatar (sem dado além do nome já exibido). */
export function initialsOf(displayName: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '?';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return (first + last).toUpperCase();
}
