// Release twin of `local-adapters.local.ts` (ADR-0067). Same exports, no simulated code.
import type { OperatorDirectory } from '../domain/operator-directory.ts';

export const useLocalDirectory = (): (() => OperatorDirectory) | undefined => undefined;
