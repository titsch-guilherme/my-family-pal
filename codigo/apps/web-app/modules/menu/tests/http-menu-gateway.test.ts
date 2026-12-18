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
