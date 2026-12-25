import { describe, expect, it } from 'vitest';
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { createHttpMenuGateway } from '../src/adapters/outbound/http-menu-gateway.ts';

// DIV-208: the warning said "de undefined" in dev, because QRY-GetDietaryRestrictions answers without the member.
describe('RF-ALI-RESTRICAO-004 restrições de quem come, pelo serviço', () => {
  it('[RF-ALI-RESTRICAO-004] C04 a restrição volta com o membro consultado (DIV-208)', async () => {
    const sent: HttpRequest[] = [];
    const http: HttpClient = {
      request: async <T>(r: HttpRequest) => {
        sent.push(r);
        return { data: { diet: null, restrictions: ['peanut-allergy'], excludedAllergens: ['peanut'] } } as T;
      },
    };
    const restrictions = await createHttpMenuGateway(http).getRestrictions('familia-1', 'lia');
    expect(restrictions).toEqual({ memberId: 'lia', diet: null, restrictions: ['peanut-allergy'], excludedAllergens: ['peanut'] });
    expect(sent[0]?.path).toContain('GetDietaryRestrictions');
  });
});

describe('RF-ALI-COMPRAS lista de compras, pelo serviço', () => {
  const versions = [{ aggregateId: 'shopping/list', version: 3 }];
  const recording = (answers: Record<string, unknown>) => {
    const sent: HttpRequest[] = [];
    const http: HttpClient = {
      request: async <T>(r: HttpRequest) => {
        sent.push(r);
        return { data: answers[r.path.split('/').at(-1)!] } as T;
      },
    };
    return { sent, gateway: createHttpMenuGateway(http) };
  };

  it('[RF-ALI-COMPRAS-004] C01 adiciona os textos e devolve os ids dos itens', async () => {
    const { sent, gateway } = recording({ AddShoppingItems: { status: 'completed', result: { itemIds: ['i-1'] }, versions } });
    expect(await gateway.addShoppingItems('f-1', ['Leite'])).toEqual(['i-1']);
    expect(sent[0]?.body).toEqual({ familyId: 'f-1', texts: ['Leite'] });
  });

  it('[RF-ALI-COMPRAS-005] C01 a leitura depois de marcar espera a versão que o comando gravou (ADR-0078)', async () => {
    const list = { ready: true, toBuy: [], checked: [] };
    const { sent, gateway } = recording({ SetShoppingItemsChecked: { status: 'completed', versions }, GetShoppingList: list });
    await gateway.setShoppingItemsChecked('f-1', ['i-1'], true);
    expect(await gateway.getShoppingList('f-1')).toEqual(list);
    expect(sent[1]?.query).toMatchObject({ familyId: 'f-1', versions: 'shopping/list:3' });
    await gateway.getShoppingList('f-1');
    expect(sent[2]?.query).not.toHaveProperty('versions');
  });
});
