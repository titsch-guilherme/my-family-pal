import { Headers, type ProblemDetails } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { API_MAJOR, SERVICE_SLUG } from '../src/service-info.ts';
import { FAMILY, OTHER_FAMILY, devActor, itemCreated, makeApp } from './helpers.ts';

const base = `/api/${SERVICE_SLUG}/v${API_MAJOR}/queries`;

const get = (app: Awaited<ReturnType<typeof makeApp>>['app'], url: string, actor: string | null = devActor()) =>
  app.inject({ method: 'GET', url: `${base}/${url}`, headers: actor ? { 'x-dev-actor': actor } : {} });

describe('GET queries (HTTP) over the projection', () => {
  it('GetItem returns the projection with asOfVersion and correlation headers', async () => {
    const { app, container } = await makeApp();
    await container.handlers.projectItemCreated(itemCreated());
    const res = await app.inject({
      method: 'GET',
      url: `${base}/GetItem?familyId=${FAMILY}&itemId=ITEM1`,
      headers: { 'x-dev-actor': devActor(), [Headers.correlationId]: 'corr-q' },
    });
    expect(res.statusCode).toBe(200);
    expect(res.headers[Headers.correlationId]).toBe('corr-q');
    expect(res.json()).toMatchObject({ asOfVersion: 1, item: { itemId: 'ITEM1', name: 'Arroz', familyId: FAMILY } });
    await app.close();
  });

  it('GetItem: 404 if it does not exist, 409 if the projection is behind minVersion', async () => {
    const { app, container } = await makeApp();
    const missing = await get(app, `GetItem?familyId=${FAMILY}&itemId=NOPE`);
    expect(missing.statusCode).toBe(404);
    expect(missing.json<ProblemDetails>().code).toBe('item-not-found');

    await container.handlers.projectItemCreated(itemCreated());
    const behind = await get(app, `GetItem?familyId=${FAMILY}&itemId=ITEM1&minVersion=2`);
    expect(behind.statusCode).toBe(409);
    expect(behind.json<ProblemDetails>().code).toBe('projection-behind');
    await app.close();
  });

  it("authorization: another family -> 403; no actor -> 401; invalid parameter -> 400 problem+json", async () => {
    const { app, container } = await makeApp();
    await container.handlers.projectItemCreated(itemCreated({ familyId: OTHER_FAMILY }));
    const denied = await get(app, `GetItem?familyId=${OTHER_FAMILY}&itemId=ITEM1`);
    expect(denied.statusCode).toBe(403);

    const anon = await get(app, `ListItems?familyId=${FAMILY}`, null);
    expect(anon.statusCode).toBe(401);

    const bad = await get(app, `ListItems?familyId=${FAMILY}&limit=0&extra=1`);
    expect(bad.statusCode).toBe(400);
    expect(bad.headers['content-type']).toContain('application/problem+json');
    expect(bad.json<ProblemDetails>().errors?.map((e) => e.pointer).sort()).toEqual(['?extra', '?limit']);
    await app.close();
  });

  it("ListItems only sees the caller's family and pages by nextToken", async () => {
    const { app, container } = await makeApp();
    for (const id of ['A', 'B', 'C']) await container.handlers.projectItemCreated(itemCreated({ itemId: id, eventId: `E${id}` }));
    await container.handlers.projectItemCreated(itemCreated({ itemId: 'Z', eventId: 'EZ', familyId: OTHER_FAMILY }));

    const first = await get(app, `ListItems?familyId=${FAMILY}&limit=2`);
    const page1 = first.json<{ items: Array<{ itemId: string }>; nextToken?: string }>();
    expect(page1.items.map((i) => i.itemId)).toEqual(['A', 'B']);
    expect(page1.nextToken).toBeTruthy();

    const second = await get(app, `ListItems?familyId=${FAMILY}&limit=2&nextToken=${page1.nextToken}`);
    const page2 = second.json<{ items: Array<{ itemId: string }>; nextToken?: string }>();
    expect(page2.items.map((i) => i.itemId)).toEqual(['C']);
    expect(page2.nextToken).toBeUndefined();

    // a cursor from one family is not valid in another
    const forged = await app.inject({
      method: 'GET',
      url: `${base}/ListItems?familyId=${OTHER_FAMILY}&nextToken=${page1.nextToken}`,
      headers: { 'x-dev-actor': devActor('user-1', { [FAMILY]: 'member', [OTHER_FAMILY]: 'member' }) },
    });
    expect(forged.statusCode).toBe(400);
    await app.close();
  });
});
