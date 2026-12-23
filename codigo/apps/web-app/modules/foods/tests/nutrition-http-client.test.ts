import { describe, expect, it } from 'vitest';
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { TIME_ZONE_HEADER, withTimeZone } from '../src/adapters/outbound/nutrition-http-client.ts';

// DEC-333: the nutrition service computes "today" in the device's time zone, so every call to it carries the header.
describe('X-Time-Zone nas chamadas ao serviço de alimentação (DEC-333)', () => {
  const capture = () => {
    const sent: HttpRequest[] = [];
    const http: HttpClient = { request: async <T>(r: HttpRequest) => { sent.push(r); return undefined as T; } };
    return { sent, http: withTimeZone(http, () => 'America/Sao_Paulo') };
  };

  it('acrescenta o fuso do aparelho em /api/nutrition', async () => {
    const { sent, http } = capture();
    await http.request({ method: 'GET', path: '/api/nutrition/v1/queries/GetWeeklyMenu' } as HttpRequest);
    expect(sent[0]?.headers?.[TIME_ZONE_HEADER]).toBe('America/Sao_Paulo');
  });

  it('não muda chamadas a outros serviços', async () => {
    const { sent, http } = capture();
    await http.request({ method: 'GET', path: '/api/family/v1/queries/GetFamily' } as HttpRequest);
    expect(sent[0]?.headers?.[TIME_ZONE_HEADER]).toBeUndefined();
  });
});

// RF-ALI-MACRO-010 C03 (review of PR 352, option B): the goal's saved name comes from the health area's goal query.
describe('[RF-ALI-MACRO-010] C03 nome do objetivo de peso pela consulta de objetivos da saúde', () => {
  it('lê o título do objetivo de peso ativo em ListGoals', async () => {
    const { createHttpFoodsGateway } = await import('../src/adapters/outbound/http-foods-gateway.ts');
    const sent: HttpRequest[] = [];
    const http: HttpClient = {
      request: async <T>(r: HttpRequest) => {
        sent.push(r);
        return { data: { items: [{ type: 'performance', title: 'Correr 5 km' }, { type: 'body_weight', title: 'Voltar aos 78 kg' }] } } as T;
      },
    };
    const title = await createHttpFoodsGateway(http).getActiveWeightGoalTitle('fam', 'guilherme');
    expect(title).toBe('Voltar aos 78 kg');
    expect(sent[0]?.path).toContain('/api/health/');
    expect(sent[0]?.path).toContain('ListGoals');
  });
});
