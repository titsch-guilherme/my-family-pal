import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { describe, expect, it } from 'vitest';
import { createFakeFamilyRepository, SAMPLE_MEMBERS } from '../src/adapters/outbound/fake-family-repository.ts';
import { createHttpFamilyRepository } from '../src/adapters/outbound/http-family-repository.ts';
import { createListFamilyMembers } from '../src/application/list-family-members.ts';
import { initialsOf } from '../src/domain/family-member.ts';

describe('caso de uso listFamilyMembers', () => {
  it('ordena admin → adultos → dependentes → pendentes e conta pendências', async () => {
    const list = createListFamilyMembers({ repository: createFakeFamilyRepository(SAMPLE_MEMBERS, 0) });
    const view = await list();
    expect(view.members.map((m) => m.displayName)).toEqual(['Marina Souza', 'Bruno Souza', 'Lia', 'Rafa']);
    expect(view.activeCount).toBe(3);
    expect(view.pendingCount).toBe(1);
  });

  it('calcula iniciais', () => {
    expect(initialsOf('Marina de Souza')).toBe('MS');
    expect(initialsOf('Lia')).toBe('L');
    expect(initialsOf('  ')).toBe('?');
  });
});

describe('adaptador HTTP de FamilyRepository', () => {
  it('chama QRY-ListFamilyMembers e mapeia o DTO para o domínio', async () => {
    const requests: HttpRequest[] = [];
    const http: HttpClient = {
      async request<T>(request: HttpRequest) {
        requests.push(request);
        const data = {
          items: [
            { memberId: 'a', displayName: 'Ana', kind: 'adult', role: 'admin', status: 'active' },
            { memberId: 'b', displayName: 'Bia', kind: 'dependent', role: 'member', status: 'active' },
            { memberId: 'c', displayName: 'Caio', kind: 'adult', status: 'pending' },
          ],
        };
        return { status: 200, headers: new Headers(), data: data as T, correlationId: 'c' };
      },
    };
    const members = await createHttpFamilyRepository(http).listMembers();

    expect(requests[0]).toMatchObject({ method: 'GET', path: '/api/family/v1/queries/ListFamilyMembers' });
    expect(members).toEqual([
      { id: 'a', displayName: 'Ana', kind: 'adult', role: 'admin', status: 'active' },
      { id: 'b', displayName: 'Bia', kind: 'dependent', role: null, status: 'active' },
      { id: 'c', displayName: 'Caio', kind: 'adult', role: 'member', status: 'pending' },
    ]);
  });
});
