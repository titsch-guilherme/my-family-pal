// Adaptador HTTP da porta FamilyDirectory contra a API ADMINISTRATIVA (ADR-0003, ADR-0015):
//   GET https://admin.<domínio>/api/family/v1/queries/AdminSearchFamilies?by=<email|id|name>&term=<valor>
// O cliente `api` do runtime usa a mesma origem (apiBaseUrl = ''), que no host admin. é a HTTP API do backoffice.
// DTO e nome da query são PROVISÓRIOS até existirem em codigo/contratos (contratos administrativos).

import { query, type HttpClient } from '@mfp/web-networking';
import type { FamilyDirectory } from '../../domain/family-directory.ts';
import type { FamilyRecord } from '../../domain/family-record.ts';

export interface AdminSearchFamiliesDto {
  readonly items: ReadonlyArray<{
    readonly familyId: string;
    readonly name: string;
    readonly status: 'active' | 'blocked';
    readonly adultCount: number;
    readonly dependentCount: number;
    readonly pendingInviteCount: number;
    readonly createdAt: string;
    readonly adminEmails?: readonly string[];
  }>;
}

export function createHttpFamilyDirectory(http: HttpClient): FamilyDirectory {
  return {
    async search(term, options) {
      const dto = await query<AdminSearchFamiliesDto>(http, {
        service: 'family',
        name: 'AdminSearchFamilies',
        params: { by: term.kind, term: term.value },
        ...(options?.signal ? { signal: options.signal } : {}),
      });
      return dto.items.map(
        (item): FamilyRecord => ({
          id: item.familyId,
          name: item.name,
          status: item.status,
          adultCount: item.adultCount,
          dependentCount: item.dependentCount,
          pendingInviteCount: item.pendingInviteCount,
          createdAt: item.createdAt,
          adminEmails: item.adminEmails ?? [],
        }),
      );
    },
  };
}
