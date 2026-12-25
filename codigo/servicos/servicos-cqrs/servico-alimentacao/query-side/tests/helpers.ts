import type { CloudEvent } from '@mfp/contracts';
import { MemoryReadModel, MemoryWriteModelSource } from '../src/adapters/outbound/memory/memory-read-model.ts';
import type { FamilyFoodView } from '../src/domain/food-view.ts';
import type { BaseCatalogSource } from '../src/ports/read-model.ts';
import type { DirectoryMember, FamilyDirectory } from '../src/domain/members.ts';
import { buildApp } from '../src/main/app.ts';
import type { Config } from '../src/main/config.ts';
import { createLocalContainer as createContainer } from '../src/main/local.ts';
import { API_MAJOR, SERVICE_SLUG } from '../src/service-info.ts';

export const FAMILY = '01JF8Y0000000000000000FAM1';
export const OTHER_FAMILY = '01JF8Y0000000000000000FAM2';

export const testConfig: Config = {
  env: 'test',
  store: 'memory',
  tableName: undefined,
  port: 0,
  version: 'test',
  logLevel: 'silent',
  pseudonymSecret: 'test-secret',
  writeTableName: undefined,
};

export const PEOPLE = {
  guilherme: { userId: 'U-GUILHERME', role: 'admin' },
  marina: { userId: 'U-MARINA', role: 'member' },
  lia: { userId: 'U-LIA', role: 'dependent' },
  outsider: { userId: 'U-OUTSIDER', role: null },
} as const;
export type Person = (typeof PEOPLE)[keyof typeof PEOPLE];

export const devActor = (userId = 'user-1', memberships: Record<string, string> = { [FAMILY]: 'member' }): string =>
  JSON.stringify({ userId, memberships });

/** Family food as the command side stores it (dados de exemplo: "Pão da padaria da esquina"). */
export const familyFood = (over: Partial<FamilyFoodView> = {}): FamilyFoodView => ({
  foodId: '01JFOOD00000000000000PAO01',
  familyId: FAMILY,
  name: 'Pão da padaria da esquina',
  brand: null,
  barcode: null,
  state: 'solid',
  category: 'bread-and-bakery',
  per100: { kcal: 259, proteinG: 8, carbsG: 50, fatG: 3 },
  nutrientsPer100: {},
  measures: [{ measureId: 'M1', kind: 'unit', name: 'pão', baseAmount: 50 }],
  defaultMeasureId: 'M1',
  allergens: ['gluten-cereals'],
  notForDiets: [],
  verified: false,
  fromBaseFoodId: null,
  createdBy: 'U-MARINA',
  createdAt: '2026-12-08T12:00:00.000Z',
  version: 1,
  ...over,
});

export const foodEvent = (type: 'FoodCreated' | 'FoodUpdated' | 'FoodDeleted', foodId: string, eventId = 'EVT1', familyId = FAMILY): CloudEvent => ({
  specversion: '1.0',
  id: eventId,
  source: 'mfp/servico-alimentacao',
  type: `mfp.${SERVICE_SLUG}.${type}.v1`,
  time: '2026-12-08T12:00:00.000Z',
  datacontenttype: 'application/json',
  subject: `food/${foodId}`,
  familyid: familyId,
  aggregateid: foodId,
  correlationid: 'corr-1',
  actortype: 'user',
  data: { foodId },
});

export const queryUrl = (name: string, params: Record<string, string>) =>
  `/api/${SERVICE_SLUG}/v${API_MAJOR}/queries/${name}?${new URLSearchParams(params).toString()}`;

/** Query app over memory adapters with the synthetic base catalog; `seed` puts family foods in the read model. */
/** Members of the example family as the directory keeps them (projection of the identity events). */
export const MEMBERS = { guilherme: 'M-GUILHERME', marina: 'M-MARINA', lia: 'M-LIA', theo: 'M-THEO' } as const;

const member = (memberId: string, kind: 'adult' | 'dependent', role: 'admin' | 'member' | null, userId: string | null): DirectoryMember => ({
  memberId,
  kind,
  role,
  userId,
  status: 'active',
  updatedAt: '2026-12-01T00:00:00.000Z',
});

export const exampleDirectory = (): FamilyDirectory => ({
  familyId: FAMILY,
  members: [
    member(MEMBERS.guilherme, 'adult', 'admin', PEOPLE.guilherme.userId),
    member(MEMBERS.marina, 'adult', 'member', PEOPLE.marina.userId),
    member(MEMBERS.lia, 'dependent', null, PEOPLE.lia.userId),
    member(MEMBERS.theo, 'dependent', null, null),
  ],
});

export const NOW = new Date('2026-12-08T12:00:00.000Z');

export const makeHarness = async (seed: FamilyFoodView[] = [], baseCatalog?: BaseCatalogSource) => {
  const views = new MemoryReadModel();
  const source = new MemoryWriteModelSource();
  for (const f of seed) await views.putFamilyFoodIfNewer(f);
  await views.putDirectory(exampleDirectory(), undefined);
  const container = await createContainer(testConfig, { views, source, clock: { now: () => new Date(NOW) }, ...(baseCatalog ? { baseCatalog } : {}) });
  const app = buildApp(container);
  const get = async <T = Record<string, unknown>>(who: Person, name: string, params: Record<string, string>, headers: Record<string, string> = {}) => {
    const res = await app.inject({
      method: 'GET',
      url: queryUrl(name, { familyId: FAMILY, ...params }),
      headers: { 'x-dev-actor': devActor(who.userId, who.role ? { [FAMILY]: who.role } : {}), ...headers },
    });
    return { status: res.statusCode, body: res.json() as T & { code?: string } };
  };
  return { app, container, views, source, get };
};
