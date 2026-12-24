import type { OperatorRole } from './operator.ts';

export type FormField = 'name' | 'email' | 'roles' | 'reason';

export interface TeamForm {
  readonly name: string;
  readonly email: string;
  readonly roles: readonly OperatorRole[];
  readonly reason: string;
}

/** RN-BKO-ACESSO-006: only addresses of the team's domain. */
const TEAM_EMAIL = /^[^@\s]+@my-family-pal\.com$/i;

/** The fields of `asked` that still need the operator. */
export const invalidFields = (form: TeamForm, asked: readonly FormField[]): readonly FormField[] => {
  const valid: Record<FormField, boolean> = {
    name: form.name.trim() !== '',
    email: TEAM_EMAIL.test(form.email.trim()),
    roles: form.roles.length > 0,
    reason: form.reason.trim() !== '',
  };
  return asked.filter((field) => !valid[field]);
};
