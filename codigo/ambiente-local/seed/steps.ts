// Seed steps, in order. Each one is a command of a real service, sent as a persona.
// The family data set of ADR-0035 §4 (family A with two admins, an adult member, a managed dependent,
// a dependent with an account and a pending invite; family B; a user without a family) is added here
// together with the commands of 01-identidade-e-familia (RF-IDF-FAMILIA-*, RF-IDF-MEMBRO-*, RF-IDF-CONVITE-*).

export interface SeedStep {
  /** Stable id: becomes the Idempotency-Key (`seed-<id>`). */
  readonly id: string;
  readonly persona: string;
  /** `/api/<slug>/v1/commands/<Command>` */
  readonly path: string;
  readonly body: unknown;
  readonly familyId?: string;
}

export const SEED_STEPS: readonly SeedStep[] = [];
