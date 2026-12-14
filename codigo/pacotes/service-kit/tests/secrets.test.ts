import { describe, expect, it } from 'vitest';
import { resolveSecretVariables } from '../src/secrets.ts';

describe('resolveSecretVariables (TRV-009)', () => {
  const read = async (id: string) => `value-of-${id}`;

  it('fills the secret from its id, so only the name sits in the Lambda configuration', async () => {
    expect(await resolveSecretVariables({ PSEUDONYM_SECRET_ID: 'mfp/dev/observability/pseudonym-secret', OTHER: 'x' }, undefined, read)).toEqual({
      PSEUDONYM_SECRET_ID: 'mfp/dev/observability/pseudonym-secret',
      PSEUDONYM_SECRET: 'value-of-mfp/dev/observability/pseudonym-secret',
      OTHER: 'x',
    });
  });

  it('keeps a value already present and reads nothing without an id', async () => {
    let calls = 0;
    const counting = async (id: string) => {
      calls += 1;
      return id;
    };
    expect(await resolveSecretVariables({ PSEUDONYM_SECRET: 'local', PSEUDONYM_SECRET_ID: 'p' }, undefined, counting)).toMatchObject({ PSEUDONYM_SECRET: 'local' });
    expect(await resolveSecretVariables({}, undefined, counting)).toEqual({});
    expect(calls).toBe(0);
  });

  it('reads every listed secret', async () => {
    expect(await resolveSecretVariables({ A_ID: 'a', B_ID: 'b' }, ['A', 'B'], read)).toMatchObject({ A: 'value-of-a', B: 'value-of-b' });
  });
});
