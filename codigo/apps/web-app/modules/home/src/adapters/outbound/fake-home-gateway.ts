// Fake of the local build (ADR-0067: never in a published bundle), with the canonical sample data of the prototype
// (05-design/telas/3-aprovado/inicio/InicioPainel). `variant` seeds a prototype state (`?state=`), as the other modules'
// fakes do.

import type { HomeGateway, SummaryPeriod } from '../../domain/home-gateway.ts';
import type { WeekMenu } from '../../domain/meals.ts';
import { DEPENDENT_STATES, FAKE_OWN_GOALS, FAKE_OWN_MENU, FAKE_OWN_PLAN, FAKE_OWN_TARGETS } from './fake-own-home.ts';
import { FAKE_MEMBERS, FAKE_WEEK_MEALS, fakeHealthSummary, fakeNutritionSummary, panelState } from './fake-panel.ts';

const delay = <T>(value: T, ms: number) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));
const never = <T>() => new Promise<T>(() => undefined);

/** Device time of each prototype state (the clock runs from there). */
export const PROTOTYPE_TIME: Readonly<Record<string, readonly [number, number, number?]>> = {
  vazio: [9, 0],
  guiaAlimentacao: [9, 0],
  guiaSaude: [9, 0],
  guiaDaMarina: [9, 0],
  viradaDaSaudacao: [11, 59, 55],
  sequenciaZerada: [12, 0],
  nadaPendente: [12, 30],
  treinoEmAndamento: [18, 20],
  acimaDaMeta: [21, 30],
  feito: [21, 30],
  lancheDaNoite: [23, 0],
};

/** Device in another time zone: 9:00 in Lisbon, 4:00 in New York, whatever the zone of the browser says. */
export const PROTOTYPE_INSTANT: Readonly<Record<string, string>> = { emLisboa: '2026-12-08T09:00:00Z' };

/** Home shortcuts the member chose in a prototype state. */
export const PROTOTYPE_SHORTCUTS: Readonly<Record<string, readonly string[]>> = { comAtalhos: ['nutrition/recipes', 'health/measurements'] };

/** Record of the streak, in the state that shows it. */
export const PROTOTYPE_BEST_STREAK: Readonly<Record<string, number>> = { sequenciaZerada: 12 };

/** States of the notice stack: the menu is a draft in the first ones; only two still have Ana's invite. */
const DRAFT = ['andamento', 'semConexao', 'avisoDispensado'];
const INVITE_FAILED = ['andamento', 'semConexao'];

export function createFakeHomeGateway(latency = 150, variant: string | null = null): HomeGateway {
  const state = variant ?? 'andamento';
  const { isNew, noMenu } = panelState(state);
  // The dependent's own Home (identidade-e-familia/InicioDependente), under names that the panel does not use.
  const own = DEPENDENT_STATES.includes(state);
  const bare = state === 'dependenteVazio';
  const card = <T>(value: T) => (state === 'dependenteCarregando' ? never<T>() : delay(value, latency));
  // The other administrator of the same new family, who did not dismiss the guide (RF-INI-PASSOS-003 C02).
  const me = FAKE_MEMBERS[own ? 2 : state === 'guiaDaMarina' ? 1 : 0]!;
  const alone = state === 'vazio';
  const menu: WeekMenu | null = isNew || noMenu ? null : { menuId: 'MENU-2026-12-07', weekStart: '2026-12-07', status: DRAFT.includes(state) ? 'draft' : 'approved', meals: FAKE_WEEK_MEALS };
  return {
    myContext: () =>
      state === 'carregando'
        ? never()
        : delay({ userId: me.memberId.replace('M-', 'U-'), displayName: me.displayName, family: { familyId: 'F-SILVA', memberId: me.memberId, ...(own ? { kind: 'dependent' as const, role: null } : { kind: 'adult' as const, role: 'admin' as const }) } }, latency),
    failedInvites: () => delay(INVITE_FAILED.includes(state) ? [{ inviteId: 'I-ANA', invitedName: 'Ana', targetMemberId: 'M-ANA' }] : [], latency),
    mcpRequests: () => delay([], latency),
    weekMenu: (_familyId, weekStart) => own ? card(weekStart === '2026-12-07' && !bare ? FAKE_OWN_MENU : null) : delay(weekStart === '2026-12-07' ? menu : null, latency),
    members: () => delay(alone ? FAKE_MEMBERS.slice(0, 1) : [...FAKE_MEMBERS], latency),
    nutritionSummary: (_familyId, period: SummaryPeriod) => delay(fakeNutritionSummary(period, state), latency),
    healthSummary: (_familyId, period: SummaryPeriod) =>
      state === 'erroSaude' ? delay(null, latency).then(() => Promise.reject(new Error('health service unavailable'))) : delay(fakeHealthSummary(period, state), latency),
    ownTargets: () => card(bare ? { targets: null, history: [] } : FAKE_OWN_TARGETS),
    ownGoals: () => (state === 'dependenteErro' ? delay(null, latency).then(() => Promise.reject(new Error('health service unavailable'))) : card(bare ? [] : FAKE_OWN_GOALS)),
    ownPlan: () => (state === 'dependenteErro' ? delay(null, latency).then(() => Promise.reject(new Error('health service unavailable'))) : card(bare ? { active: null, next: null } : FAKE_OWN_PLAN)),
    trainingNow: () => (state === 'erroSaude' ? delay(null, latency).then(() => Promise.reject(new Error('health service unavailable'))) : delay(state === 'treinoEmAndamento', latency)),
    ownConversations: () => delay(isNew ? 0 : 1, latency),
  };
}
