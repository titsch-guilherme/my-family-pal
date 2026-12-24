// @vitest-environment jsdom
// A read that failed on opening a screen can be tried again by the person (RN-APP-DADOS-007; E2E journey 07 against dev,
// 2026-12-17: Saúde opened right after creating the family stayed in "Não foi possível carregar" with no way out).
import { HttpError } from '@mfp/web-networking';
import { cleanup, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { renderWorkouts } from './harness.tsx';
import { click } from './session-helpers.ts';

afterEach(cleanup);

it('shows the error with "Tentar de novo", and the list once the read works', async () => {
  let refused = 2;
  await renderWorkouts('/workouts', {
    edit: (f) => {
      const list = f.library.listWorkouts.bind(f.library);
      f.library.listWorkouts = async (...args) => {
        if (refused-- > 0) throw new HttpError({ kind: 'http', status: 404, correlationId: 'fake' });
        return list(...args);
      };
    },
  });
  expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível carregar');
  await click('Tentar de novo');
  expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível carregar');
  await click('Tentar de novo');
  expect(await screen.findByRole('list', { name: 'Dias do plano de treino' })).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
});
