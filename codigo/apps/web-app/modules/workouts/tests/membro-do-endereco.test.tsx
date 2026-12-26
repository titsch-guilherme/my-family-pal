// @vitest-environment jsdom
// DIV-2144: the person of `?member=` is never replaced by the viewer without a word in Treinos, in the library and in
// the guided session, when the family could not be read, when the person has just joined and when the person has left.
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GUILHERME, THEO } from '../src/adapters/outbound/fake-household.ts';
import type { FakeWorkouts } from '../src/di/local-adapters.local.ts';
import type { Household } from '../src/domain/workouts.ts';
import { dialog, readFamilyAgain, renderWorkouts } from './harness.tsx';

const GONE = 'm-saiu';
/** Screens of one person, with no choice of whose workouts they show. */
const ONE_PERSON = ['/workouts/new', '/workouts/exercises', '/workouts/exercises/dumbbell-pullover/history', '/workouts/session', '/workouts/plans'];
const CHOICE = ['/workouts'];

/** Every member id the screen asks the services about. */
function watch(fake: FakeWorkouts, household?: (real: () => Promise<Household>) => Promise<Household>) {
  const members = new Set<string>();
  const gateways = fake as unknown as Record<string, Record<string, (...args: unknown[]) => unknown>>;
  for (const gateway of [gateways.library!, gateways.session!]) {
    for (const name of Object.keys(gateway)) {
      const real = gateway[name];
      if (typeof real !== 'function') continue;
      gateway[name] = (...args) => {
        const text = JSON.stringify(args) ?? '';
        for (const id of [GUILHERME, THEO, GONE]) if (text.includes(`"${id}"`)) members.add(id);
        return real.apply(gateway, args);
      };
    }
  }
  if (household) {
    const real = fake.household.getHousehold.bind(fake.household);
    (fake.household as { getHousehold: () => Promise<Household> }).getHousehold = () => household(real);
  }
  return members;
}
const loadError = () => screen.findByText('Não foi possível carregar', { exact: false });
const chosen = () => screen.queryAllByRole('link', { name: /Você|Theo|Marina/ }).find((x) => x.getAttribute('aria-pressed') === 'true')?.textContent;

describe('DIV-2144 Pessoa pedida no endereço de Treinos', () => {
  afterEach(cleanup);

  it.each([...ONE_PERSON, ...CHOICE])('%s: com uma leitura antiga da família, sem a pessoa, mostra o erro', async (path) => {
    let members = new Set<string>();
    const stale = async (real: () => Promise<Household>): Promise<Household> => {
      const h = await real();
      return { ...h, members: h.members.filter((m) => m.memberId !== THEO), stale: true };
    };
    await renderWorkouts(`${path}?member=${THEO}`, { edit: (fake) => void (members = watch(fake, stale)) });
    expect(await loadError()).toBeTruthy();
    expect([...members]).not.toContain(GUILHERME);
  });

  it.each(ONE_PERSON)('%s: quem saiu da família dá erro, em vez da tela de quem usa o app', async (path) => {
    let members = new Set<string>();
    await renderWorkouts(`${path}?member=${GONE}`, { edit: (fake) => void (members = watch(fake)) });
    expect(await loadError()).toBeTruthy();
    expect([...members]).not.toContain(GUILHERME);
  });

  it.each(CHOICE)('%s: quem saiu da família dá lugar a "Você", à vista no seletor', async (path) => {
    await renderWorkouts(`${path}?member=${GONE}`);
    await waitFor(() => expect(chosen()).toContain('Você'));
  });

  it('a pessoa da família abre a própria tela', async () => {
    let members = new Set<string>();
    await renderWorkouts(`/workouts?member=${THEO}`, { edit: (fake) => void (members = watch(fake)) });
    await waitFor(() => expect([...members]).toContain(THEO));
    expect(chosen()).toContain('Theo');
  });

  it('quem sai da família com a folha de criar aberta fecha a folha, que gravaria em quem usa o app', async () => {
    let gone = false;
    const household = async (real: () => Promise<Household>): Promise<Household> => {
      const h = await real();
      return gone ? { ...h, members: h.members.filter((m) => m.memberId !== THEO) } : h;
    };
    await renderWorkouts(`/workouts?member=${THEO}`, { edit: (fake) => void watch(fake, household) });
    fireEvent.click(await screen.findByRole('button', { name: 'Adicionar treino' }));
    expect(await dialog()).toBeTruthy();
    gone = true;
    await readFamilyAgain();
    await waitFor(() => expect(chosen()).toContain('Você'));
    // The sheet is out while the viewer's plan loads, and came back with it.
    expect((await screen.findAllByText('Empurrar, puxar e pernas'))[0]).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
