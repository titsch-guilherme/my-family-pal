import type { FamilyMember } from './family-member.ts';

/** Porta de saída: de onde vêm os membros da família ativa (projeção do servico-identidade-familia). */
export interface FamilyRepository {
  listMembers(options?: { readonly signal?: AbortSignal }): Promise<readonly FamilyMember[]>;
}
