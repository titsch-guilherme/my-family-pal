// Local-only adapters of the operator-access module (ADR-0067): the Vite dev server and the tests load this file;
// `vite build` resolves it to `local-adapters.release.ts`, so the fakes never reach a published bundle.
import { useFlag } from '@mfp/web-config/react';
import { createFakeOperatorDirectory } from '../adapters/outbound/fake-operator-directory.ts';
import { createFakeOperatorTeam } from '../adapters/outbound/fake-operator-team.ts';
import type { OperatorDirectory } from '../domain/operator-directory.ts';
import type { OperatorTeam } from '../domain/team.ts';

export interface LocalAdapters {
  directory(): OperatorDirectory;
  team(): OperatorTeam;
}
const ADAPTERS: LocalAdapters = { directory: createFakeOperatorDirectory, team: createFakeOperatorTeam };

export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? ADAPTERS : undefined);
