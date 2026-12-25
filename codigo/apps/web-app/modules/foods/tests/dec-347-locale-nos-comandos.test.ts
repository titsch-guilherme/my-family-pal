// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { createHttpFoodsGateway } from '../src/adapters/outbound/http-foods-gateway.ts';

// DEC-347: the commands that record a base item send the app's language, so the service keeps its name in it.
describe('locale nos comandos que gravam o nome do alimento (DEC-347)', () => {
  const capture = () => {
    const sent: HttpRequest[] = [];
    const http: HttpClient = { request: async <T>(r: HttpRequest) => { sent.push(r); return { data: { result: {} } } as T; } };
    return { sent, gateway: createHttpFoodsGateway(http) };
  };
  const bodyOf = (sent: HttpRequest[], name: string) => sent.find((r) => r.path.endsWith(`/commands/${name}`))?.body as Record<string, unknown>;
  afterEach(() => document.documentElement.removeAttribute('lang'));

  it('LogFood e AddFoodToFamilyCatalog levam o idioma da interface', async () => {
    document.documentElement.lang = 'pt-BR';
    const { sent, gateway } = capture();
    await gateway.logFood('F1', { memberId: 'M1', date: '2026-12-18', meal: 'breakfast', items: [{ kind: 'food', foodId: 'usda-1' }] as never });
    await gateway.addFoodToFamilyCatalog('F1', 'usda-1');
    expect(bodyOf(sent, 'LogFood')).toMatchObject({ locale: 'pt-BR' });
    expect(bodyOf(sent, 'AddFoodToFamilyCatalog')).toMatchObject({ locale: 'pt-BR' });
  });

  it('em inglês, en-US', async () => {
    document.documentElement.lang = 'en-US';
    const { sent, gateway } = capture();
    await gateway.addFoodToFamilyCatalog('F1', 'usda-1');
    expect(bodyOf(sent, 'AddFoodToFamilyCatalog')).toMatchObject({ locale: 'en-US' });
  });

  it('LogPlannedMeal (troca por alimento) e os favoritos levam o idioma da interface', async () => {
    document.documentElement.lang = 'pt-BR';
    const { sent, gateway } = capture();
    await gateway.logPlannedMeal('F1', { memberId: 'M1', date: '2026-12-18', meal: 'dinner', replacement: { kind: 'food', foodId: 'usda-1', quantity: 1 } });
    await gateway.listRecentAndFavoriteItems('F1', 'M1').catch(() => undefined);
    expect(bodyOf(sent, 'LogPlannedMeal')).toMatchObject({ locale: 'pt-BR' });
    expect(JSON.stringify(sent.find((r) => r.path.includes('ListRecentAndFavoriteItems')))).toContain('pt-BR');
  });

  it('[RF-ALI-ALIMENTO-018] o alimento composto leva o idioma da interface', async () => {
    document.documentElement.lang = 'pt-BR';
    const { sent, gateway } = capture();
    await gateway.createCompositeFood('F1', { name: 'Café com leite', servingName: '1 xícara', ingredients: [] } as never);
    await gateway.updateCompositeFood('F1', 'C1', { name: 'Café com leite' } as never);
    expect(bodyOf(sent, 'CreateCompositeFood')).toMatchObject({ locale: 'pt-BR' });
    expect(bodyOf(sent, 'UpdateCompositeFood')).toMatchObject({ locale: 'pt-BR' });
  });

  it('[RF-ALI-MACRO-013] a meta com os alimentos do dia a dia leva o idioma da interface', async () => {
    document.documentElement.lang = 'pt-BR';
    const { sent, gateway } = capture();
    await gateway.getMemberMacroTargets('F1', 'M1', false).catch(() => undefined);
    expect(JSON.stringify(sent.find((r) => r.path.includes('GetMemberMacroTargets')))).toContain('pt-BR');
  });
});
