// Local-only adapters of the calendar module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load
// this file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fake and its
// fictitious data never reach a published bundle. Inside the local build the `dev.fakeAdapters` flag of config.json
// still picks fake (memory profile) or HTTP (full profile).
import { useFlag } from '@mfp/web-config/react';
import { createFakeCalendarGateway, createFakeCalendarState, type FakeCase } from '../adapters/outbound/fake-calendar-gateway.ts';
import type { CalendarGateway } from '../domain/calendar-gateway.ts';

export interface LocalAdapters {
  /** The fake gateway of the page load, shared by the module's screens. */
  readonly gateway: () => CalendarGateway;
  /** The example data's "now". */
  readonly now: () => Date;
}

/** "Now" of the example data: Tuesday 2026-12-08, 9:40 (the tests use it too). */
export const FAKE_NOW = () => new Date(2026, 11, 8, 9, 40);

/** Prototype states (`?state=`) that need other data than the month of the example. */
const CASES: Readonly<Record<string, FakeCase>> = {
  vazio: 'empty',
  dependente: 'dependent',
  dependenteEvento: 'dependent',
  conexaoComProblema: 'reauth',
  vazia: 'empty',
  problema: 'reauth',
  linkParado: 'stale',
  outroAdulto: 'otherAdult',
  limite: 'limit',
  carregando: 'loading',
  preenchido: 'freeDay',
  camadaFalhou: 'mealsFailed',
};

const devCase = (): FakeCase => CASES[new URLSearchParams(globalThis.location?.search ?? '').get('state') ?? ''] ?? 'month';

let fake: CalendarGateway | undefined;

const adapters: LocalAdapters = {
  gateway: () => (fake ??= createFakeCalendarGateway(createFakeCalendarState(devCase()), FAKE_NOW, 150)),
  now: FAKE_NOW,
};

/** The local adapters when config.json turns `dev.fakeAdapters` on (memory profile); `undefined` otherwise. */
export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? adapters : undefined);
