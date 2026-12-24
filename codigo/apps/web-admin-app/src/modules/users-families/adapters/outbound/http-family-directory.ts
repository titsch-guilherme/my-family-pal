// HTTP adapter of the FamilyDirectory port against the ADMINISTRATIVE API (ADR-0003, ADR-0015):
//   GET https://admin.<domain>/api/family/v1/queries/AdminSearchFamilies?by=<email|id|name>&term=<value>
// The runtime `api` client uses the same origin (apiBaseUrl = ''), which on the admin. host is the backoffice HTTP API.
// DTO and query name are PROVISIONAL until they exist in codigo/contratos (administrative contracts).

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
