// Local-only adapters of the operator-access module (ADR-0067): the Vite dev server and the tests load this file;
// `vite build` resolves it to `local-adapters.release.ts`, so the fake never reaches a published bundle.
import { useFlag } from '@mfp/web-config/react';
import { createFakeOperatorDirectory } from '../adapters/outbound/fake-operator-directory.ts';
import type { OperatorDirectory } from '../domain/operator-directory.ts';

export const useLocalDirectory = (): (() => OperatorDirectory) | undefined => (useFlag('dev.fakeAdapters', false) ? createFakeOperatorDirectory : undefined);
