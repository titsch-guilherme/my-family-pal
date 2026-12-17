// Steps shared by the guided session scenarios (ExecucaoTreino, ResumoTreino) over the fake gateways.
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { expect } from 'vitest';
import { GUILHERME } from '../src/adapters/outbound/fake-household.ts';
import type { FakeWorkouts } from '../src/di/local-adapters.local.ts';
import type { ActiveSession } from '../src/domain/session.ts';
import { renderWorkouts } from './harness.tsx';

/** Opens a session screen; the notice question was already answered unless `ask` (RF-SAU-EXECUCAO-004, SAU-P-20). */
export function open(path: string, options: { readonly ask?: boolean; readonly edit?: (fake: FakeWorkouts) => void; readonly fake?: FakeWorkouts } = {}) {
  return renderWorkouts(path, {
    ...(options.fake ? { fake: options.fake } : {}),
    edit: (fake) => {
      if (!options.ask) fake.device.asked = true;
      options.edit?.(fake);
    },
  });
}

export const sessionOf = (fake: FakeWorkouts, memberId = GUILHERME): ActiveSession => fake.state.session.sessions.get(memberId)!;

export async function click(name: string | RegExp, role: 'button' | 'link' | 'checkbox' = 'button') {
  fireEvent.click(await screen.findByRole(role, { name }));
}

export const type = (label: string | RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

export const heading = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name });

/** Waits until the fake gateway saw a change (the screen saves each change as the draft). */
export async function settle(): Promise<void> {
  await new Promise((r) => setTimeout(r, 0));
  await new Promise((r) => setTimeout(r, 0));
}

/** A service that logs one set at a time, each when the test says so: `next` answers the oldest one waiting. */
export function oneByOne(): { readonly edit: (fake: FakeWorkouts) => void; readonly next: () => Promise<void> } {
  const waiting: Array<() => void> = [];
  return {
    edit: (fake) => {
      const session = fake.session as { -readonly [K in keyof typeof fake.session]: (typeof fake.session)[K] };
      const logSet = session.logSet.bind(session);
      session.logSet = async (...args) => {
        await new Promise<void>((resolve) => waiting.push(resolve));
        return logSet(...args);
      };
    },
    next: async () => {
      await waitFor(() => expect(waiting.length).toBeGreaterThan(0));
      waiting.shift()!();
      await settle();
    },
  };
}

/** A service that takes its time: logging a set waits for `release` (the screen must not). */
export function held(): { readonly edit: (fake: FakeWorkouts) => void; readonly release: () => void } {
  let release = () => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  return {
    edit: (fake) => {
      const session = fake.session as { -readonly [K in keyof typeof fake.session]: (typeof fake.session)[K] };
      const logSet = session.logSet.bind(session);
      session.logSet = async (...args) => {
        await gate;
        return logSet(...args);
      };
    },
    release: () => release(),
  };
}
