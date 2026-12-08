// Adaptador HTTP da porta FamilyRepository: GET /api/family/v1/queries/ListFamilyMembers.
// O DTO abaixo é provisório até o JSON Schema de QRY-ListFamilyMembers existir em codigo/contratos/family/queries.

import { query, type HttpClient } from '@mfp/web-networking';
import type { FamilyMember } from '../../domain/family-member.ts';
import type { FamilyRepository } from '../../domain/family-repository.ts';

export interface ListFamilyMembersDto {
  readonly items: ReadonlyArray<{
    readonly memberId: string;
    readonly displayName: string;
    readonly kind: 'adult' | 'dependent';
    readonly role?: 'admin' | 'member' | null;
    readonly status: 'active' | 'pending';
  }>;
}

export function createHttpFamilyRepository(http: HttpClient): FamilyRepository {
  return {
    async listMembers(options) {
      const dto = await query<ListFamilyMembersDto>(http, {
        service: 'family',
        name: 'ListFamilyMembers',
        ...(options?.signal ? { signal: options.signal } : {}),
      });
      return dto.items.map(
        (item): FamilyMember => ({
          id: item.memberId,
          displayName: item.displayName,
          kind: item.kind,
          role: item.kind === 'dependent' ? null : (item.role ?? 'member'),
          status: item.status,
        }),
      );
    },
  };
}
