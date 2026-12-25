import { HttpError } from '@mfp/web-networking';
import { SettingsRefusal, type SettingsRefusalReason } from '../../domain/settings.ts';

/** `code` of the problems the screen explains. */
const REFUSAL: Readonly<Record<string, SettingsRefusalReason>> = { role_not_allowed: 'role-not-allowed', reauth_required: 'sign-in-needed' };

/** `otherwise`: what a failure that is not an answer of the API means for this step. */
export const refusalOf = (error: unknown, otherwise: SettingsRefusalReason): SettingsRefusal => {
  if (!(error instanceof HttpError)) return new SettingsRefusal(otherwise, { cause: error });
  const known = error.problem?.code ? REFUSAL[error.problem.code] : undefined;
  return new SettingsRefusal(known ?? (error.isClientError ? 'not-done' : otherwise), { cause: error });
};
