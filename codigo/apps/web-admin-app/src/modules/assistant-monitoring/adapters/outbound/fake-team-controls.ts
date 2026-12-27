import { alertId, type AlertKind, type Target, type TeamControls } from '../../domain/controls.ts';
import { pausesOf } from './fake-open-family.ts';

const FAMILY: Target = { familyId: 'fam_7Q2K', familyName: 'Família de Guilherme', userId: null, userName: null };
const PERSON: Target = { ...FAMILY, userId: 'usr_GU1L', userName: 'Guilherme' };
const todayAt = (hour: number, minute: number): Date => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute);
};

/** Pauses and alerts of the approved prototypes: synthetic data. */
export function createFakeTeamControls(): TeamControls {
  const alert = (kind: AlertKind, about: Target, detectedAt: Date, serviceRefusals: number, executorBlocks: number) => ({
    ...about,
    id: alertId(kind, about),
    kind,
    detectedAt,
    counts: { serviceRefusals, executorBlocks, limitedRequests: 0 },
  });
  return {
    current: async ({ family } = {}) => ({
      pauses: family ? pausesOf(family.familyId) : [
        { ...PERSON, until: null, reason: 'conta em análise (caso 4911)', by: 'Rafa', since: todayAt(11, 20) },
        { ...FAMILY, familyId: 'fam_5L6M', familyName: 'Família Lima', until: '2026-12-20', reason: 'uso fora do padrão em análise', by: 'Rafa', since: new Date(2026, 11, 11, 9, 0) },
      ],
      alerts: [
        alert('service-refusals', PERSON, todayAt(11, 8), 7, 1),
        alert('early-monthly-cap', { ...FAMILY, familyId: 'fam_9S1D', familyName: 'Família Souza' }, new Date(2026, 11, 8, 9, 0), 0, 0),
      ],
      thresholds: { 'service-refusals': 5, 'executor-blocks': 3, 'limited-requests': 3, 'early-monthly-cap': 10 },
    }),
  };
}
