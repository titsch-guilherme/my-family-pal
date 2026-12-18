// Local-only adapters of the goals module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load this
// file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fakes, their
// personas and fictitious data never reach a published bundle. Inside the local build the `dev.fakeAdapters` flag of
// config.json still picks fake (memory profile) or HTTP (full profile).
import { useFlag } from '@mfp/web-config/react';
import { createFakeHealthGateway, createFakeState, type FakeVariant } from '../adapters/outbound/fake-health-gateway.ts';
import type { HealthGateway } from '../domain/health-gateway.ts';

export interface LocalAdapters {
  /** The fake gateway of the page load (seeded for `?state=`), so /goals and /measurements share the data. */
  readonly gateway: () => HealthGateway;
}

/** Prototype states that need other fake data (05-design/telas/3-aprovado/saude-e-exercicios). */
export function variantOf(state: string | null): FakeVariant {
  switch (state) {
    case 'criarMedida':
    case 'criarValores':
    case 'semObjetivo':
      return 'noWaistGoal';
    case 'excluirSimples':
      return 'waistStartOnly';
    case 'umRegistro':
      return 'singleWeight';
    case 'dependenteConta':
    case 'dependenteProprio':
      return 'theoViewer';
    case 'outroAdulto':
      return 'marinaViewer';
    default:
      return 'default';
  }
}

const askedState = (): string | null => {
  try {
    return new URLSearchParams(globalThis.location?.search ?? '').get('state');
  } catch {
    return null;
  }
};

let fake: HealthGateway | undefined;

const adapters: LocalAdapters = {
  gateway: () => (fake ??= createFakeHealthGateway(createFakeState(variantOf(askedState())), 120)),
};

/** The local adapters when config.json turns `dev.fakeAdapters` on (memory profile); `undefined` otherwise. */
export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? adapters : undefined);
