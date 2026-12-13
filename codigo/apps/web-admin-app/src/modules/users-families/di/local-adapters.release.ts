// Release twin of `local-adapters.local.ts` (ADR-0067): what the production build of the users-families module gets instead of
// the fake. Same exports, no simulated code.
import type { FamilyDirectory } from '../domain/family-directory.ts';

export const useLocalDirectory = (): (() => FamilyDirectory) | undefined => undefined;
