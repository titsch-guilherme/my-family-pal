// Local-only adapters of the tasks module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load this
// file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fake and its
// fictitious data never reach a published bundle. Inside the local build the `dev.fakeAdapters` flag of config.json
// still picks fake (memory profile) or HTTP (full profile).
import { useFlag } from '@mfp/web-config/react';
import { createFakeTasksGateway, createFakeTasksState, type FakeCase } from '../adapters/outbound/fake-tasks-gateway.ts';
import type { TasksGateway } from '../domain/tasks-gateway.ts';

export interface LocalAdapters {
  /** The fake gateway of the page load, shared by the module's screens. */
  readonly gateway: () => TasksGateway;
  /** The example data's "now". */
  readonly now: () => Date;
}

/** "Now" of the example data: Tuesday 2026-12-08, 9:40 (the tests use it too). */
export const FAKE_NOW = () => new Date(2026, 11, 8, 9, 40);

/** Prototype states (`?state=`) that need other data than the board of today. */
const CASES: Readonly<Record<string, FakeCase>> = { vazio: 'empty', comemoracao: 'almostDone', semMovimento: 'almostDone', dependente: 'dependent',
  jaPega: 'taken', carregando: 'loading', novoCiclo: 'newCycle',
  excluidaPorOutro: 'deleted', mudadaPorOutro: 'changed', alcanceMembros: 'shared', modeloRepetido: 'inBox', caixaCheia: 'fullBox',
  vazia: 'empty', negativo: 'negative', aguardando: 'waiting', naoAceito: 'declined', saldoMudou: 'spent',
  ...Object.fromEntries(['pedido', 'reservadas', 'ajustar', 'ajustarErro', 'lista', 'pedidos', 'acoes', 'excluir', 'resgatar'].map((id) => [id, 'request' as const])),
};

const devCase = (): FakeCase => CASES[new URLSearchParams(globalThis.location?.search ?? '').get('state') ?? ''] ?? 'today';

// Chosen once per page load: the pages opened next no longer carry `?state=`.
let chosen: FakeCase | undefined;
const theCase = (): FakeCase => (chosen ??= devCase());
let fake: TasksGateway | undefined;

const adapters: LocalAdapters = {
  gateway: () => (fake ??= createFakeTasksGateway(createFakeTasksState(theCase()), FAKE_NOW, 150)),
  now: () => (theCase() === 'newCycle' ? new Date(2026, 11, 11, 9, 40) : FAKE_NOW()),
};

/** The local adapters when config.json turns `dev.fakeAdapters` on (memory profile); `undefined` otherwise. */
export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? adapters : undefined);
