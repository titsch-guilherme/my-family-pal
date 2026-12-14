// Fake of the local build (ADR-0067: never in a published bundle). Canonical sample data of the prototype: Tuesday,
// 8 December 2026; Guilherme is admin; Ana's invite expired; the menu of the week is a draft with lunch and dinner on
// Tuesday; the workout plan has "Treino A — Peito e tríceps" on Wednesday at 18:00.

import type { HomeGateway } from '../../domain/home-gateway.ts';

const delay = <T>(value: T, ms: number) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

export function createFakeHomeGateway(latency = 150): HomeGateway {
  const days = (['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const).map((weekday) => ({
    weekday,
    workoutId: weekday === 'wed' ? 'W-TREINO-A' : null,
    time: weekday === 'wed' ? '18:00' : null,
  }));
  return {
    myContext: () =>
      delay({ userId: 'U-GUILHERME', displayName: 'Guilherme', family: { familyId: 'F-SILVA', memberId: 'M-GUILHERME', kind: 'adult' as const, role: 'admin' as const } }, latency),
    failedInvites: () => delay([{ inviteId: 'I-ANA', invitedName: 'Ana', targetMemberId: 'M-ANA' }], latency),
    weekMenu: (_familyId, weekStart) =>
      delay(
        weekStart === '2026-12-07'
          ? {
              menuId: 'MENU-2026-12-07',
              weekStart,
              status: 'draft' as const,
              meals: [
                { date: '2026-12-08', meal: 'lunch' as const, recipeId: 'R-CURRY', recipeName: 'Frango ao curry com arroz' },
                { date: '2026-12-08', meal: 'dinner' as const, recipeId: 'R-GRAO', recipeName: 'Salada de grão-de-bico' },
              ],
            }
          : null,
        latency,
      ),
    workoutPlan: () => delay({ active: { model: 'weekly' as const, days }, next: { weekday: 'wed', workoutId: 'W-TREINO-A', workoutName: 'Treino A — Peito e tríceps' } }, latency),
    otherMembers: () => delay(3, latency),
    recipes: () => delay(12, latency),
    ownWorkouts: () => delay(2, latency),
    ownConversations: () => delay(1, latency),
  };
}
