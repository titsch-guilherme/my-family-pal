// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { createHttpRecipesGateway } from '../src/adapters/outbound/http-recipes-gateway.ts';

// DEC-347: creating or editing a recipe sends the app's language; base-catalog ingredients keep their name in it.
describe('locale ao criar e editar receita (DEC-347)', () => {
  afterEach(() => document.documentElement.removeAttribute('lang'));

  it('CreateRecipe e UpdateRecipe levam o idioma da interface', async () => {
    document.documentElement.lang = 'pt-BR';
    const sent: HttpRequest[] = [];
    const http: HttpClient = { request: async <T>(r: HttpRequest) => { sent.push(r); return { data: { result: { recipeId: 'R1' } } } as T; } };
    const gateway = createHttpRecipesGateway(http);
    await gateway.createRecipe('F1', { name: 'Bolo', servings: 2, meals: [], ingredients: [], instructions: '' } as never);
    await gateway.updateRecipe('F1', 'R1', { servings: 3 } as never);
    const bodies = Object.fromEntries(sent.map((r) => [r.path.split('/').pop(), r.body as Record<string, unknown>]));
    expect(bodies['CreateRecipe']).toMatchObject({ locale: 'pt-BR' });
    expect(bodies['UpdateRecipe']).toMatchObject({ locale: 'pt-BR' });
  });
});
