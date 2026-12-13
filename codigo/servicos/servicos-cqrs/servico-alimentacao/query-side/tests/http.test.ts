import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness, queryUrl } from './helpers.ts';

describe('queries over HTTP', () => {
  it('no authentication -> 401; another family -> 403; invalid params -> 400', async () => {
    const h = await makeHarness();
    expect((await h.app.inject({ method: 'GET', url: queryUrl('SearchFoods', { familyId: 'F', text: 'iogurte' }) })).statusCode).toBe(401);
    expect((await h.get(PEOPLE.outsider, 'SearchFoods', { text: 'iogurte' })).status).toBe(403);
    expect((await h.get(PEOPLE.marina, 'SearchFoods', { text: ' x' })).status).toBe(400);
    expect((await h.get(PEOPLE.marina, 'LookupFoodByBarcode', { barcode: '12' })).status).toBe(400);
  });
});
