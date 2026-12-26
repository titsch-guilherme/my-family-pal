// Release twin of `local-password-gateway.local.ts` (ADR-0067): published bundles always talk to the service.
import type { PasswordGateway } from './password-gateway.ts';

export const useLocalPasswordGateway = (): PasswordGateway | undefined => undefined;
