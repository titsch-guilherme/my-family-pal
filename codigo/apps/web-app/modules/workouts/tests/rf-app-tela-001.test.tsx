// @vitest-environment jsdom
// RF-APP-TELA-001 in the workout screen: the rest shrinks to one line while a set is being typed. The shared components
// are tested in @mfp/ui (keyboard-and-sheets.test.tsx); the layout, in tooling/check-keyboard.mjs.
import { act, cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NOW } from '../src/adapters/outbound/fake-household.ts';
import { click, heading, open, sessionOf } from './session-helpers.ts';

const viewport = Object.assign(new EventTarget(), { height: 768, offsetTop: 0, scale: 1 });
const keyboard = (height: number) =>
  act(() => {
    viewport.height = window.innerHeight - height;
    viewport.dispatchEvent(new Event('resize'));
  });

beforeEach(() => {
  viewport.height = window.innerHeight;
  Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport });
});
afterEach(() => {
  cleanup();
  Object.defineProperty(window, 'visualViewport', { configurable: true, value: undefined });
});

describe('RF-APP-TELA-001 Teclado aberto: campo e ação principal visíveis', () => {
  it('[RF-APP-TELA-001] C03 Série do treino durante o descanso', async () => {
    const fake = await open('/workouts/session?state=descanso');
    await heading('Pullover com halter');
    expect(screen.queryByRole('button', { name: 'Registrar série' })).toBeNull();

    act(() => screen.getByRole('textbox', { name: 'Carga da série 2' }).focus());
    keyboard(300);
    // On a busy machine the heading shows before the screen has subscribed to the keyboard; it reads the state when it does.
    await waitFor(() => expect(screen.getByRole('timer').classList.contains('mfp-rest-timer--compact')).toBe(true));
    expect(screen.getByRole('timer').textContent).toBe('Descanso00:58Pular');
    expect(screen.getByRole('button', { name: 'Registrar série' })).toBeTruthy();

    // The count goes on.
    fake.state.household.now = NOW + 10_000;
    await waitFor(() => expect(screen.getByRole('timer').textContent).toContain('00:48'));

    // Back to its size when the keyboard closes; the rest is still the same one.
    keyboard(0);
    expect(screen.getByRole('button', { name: 'Mais 15 segundos' })).toBeTruthy();
    expect(sessionOf(fake).rest).not.toBeNull();

    act(() => screen.getByRole('textbox', { name: 'Carga da série 2' }).focus());
    keyboard(300);
    await click('Registrar série');
    await waitFor(() => expect(sessionOf(fake).exercises[sessionOf(fake).exercises.findIndex((e) => e.exerciseName === 'Pullover com halter')]!.sets[1]!.completedAt).toBeTruthy());
  });
});
