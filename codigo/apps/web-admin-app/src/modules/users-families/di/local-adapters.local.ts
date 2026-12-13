// Local-only adapters of the users-families module (ADR-0067): the Vite dev server (pnpm local:up) and the tests load this file;
// `vite build` (dev and prod artifacts) resolves it to `local-adapters.release.ts`, so the fake and its fictitious data
// never reach a published bundle.
import { useFlag } from '@mfp/web-config/react';
import { createFakeFamilyDirectory } from '../adapters/outbound/fake-family-directory.ts';
import type { FamilyDirectory } from '../domain/family-directory.ts';

/** The fake directory when config.json turns `dev.fakeAdapters` on (local memory profile); `undefined` otherwise. */
export const useLocalDirectory = (): (() => FamilyDirectory) | undefined => (useFlag('dev.fakeAdapters', false) ? createFakeFamilyDirectory : undefined);
