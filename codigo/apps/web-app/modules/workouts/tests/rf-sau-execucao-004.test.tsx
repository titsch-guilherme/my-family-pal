// @vitest-environment jsdom
// RF-SAU-EXECUCAO-004 Timer de descanso, on the web-app over the fake gateways (the fake clock stops at 19:42).
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { NOW } from '../src/adapters/outbound/fake-household.ts';
import { click, heading, open, sessionOf } from './session-helpers.ts';

afterEach(cleanup);

/** What the screen reader says when the rest ends (component RestTimer, "Acessibilidade"). */
const DONE = 'Descanso acabou: série 2 de Pullover com halter';

describe('RF-SAU-EXECUCAO-004 Timer de descanso', () => {
  it('[RF-SAU-EXECUCAO-004] C01 Descanso automático', async () => {
    await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    await click('Registrar série');
    const timer = await screen.findByRole('timer', { name: 'Descanso: faltam 60 segundos' });
    expect(timer.textContent).toContain('01:00');
    expect(timer.textContent).toContain('Depois: série 2 · 14 kg × 12');
  });

  it('[RF-SAU-EXECUCAO-004] C02 Ajustar e pular', async () => {
    const fake = await open('/workouts/session?state=descanso');
    await heading('Pullover com halter');
    expect((await screen.findByRole('timer')).textContent).toContain('00:58');
    await click('Mais 15 segundos');
    await waitFor(() => expect(screen.getByRole('timer').textContent).toContain('01:13'));
    await click('Menos 15 segundos');
    await waitFor(() => expect(screen.getByRole('timer').textContent).toContain('00:58'));
    await click('Pular descanso');
    await waitFor(() => expect(screen.queryByRole('timer')).toBeNull());
    expect(sessionOf(fake).rest).toBeNull();
    expect(screen.getByRole('textbox', { name: 'Carga da série 2' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Registrar série' })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-004] C03 Fim do descanso com o app em segundo plano', async () => {
    const fake = await open('/workouts/session?state=descanso', { edit: (f) => (f.device.permission = 'granted') });
    await heading('Pullover com halter');
    fake.state.household.now = NOW + 60_000;
    expect(await screen.findByText('Descanso acabou')).toBeTruthy();
    // The notice goes out in an effect, which can run after the text is on the screen.
    await waitFor(() => expect(fake.device.notices).toEqual(['Descanso acabou: série 2 de Pullover com halter']));
  });

  it('[RF-SAU-EXECUCAO-004] C08 O fim do descanso é dito uma vez só, com o exercício dele, mesmo indo para outro', async () => {
    const fake = await open('/workouts/session?state=descanso');
    await heading('Pullover com halter');
    fake.state.household.now = NOW + 60_000;
    const said = 'Descanso acabou: série 2 de Pullover com halter';
    const region = await screen.findByText(said);
    await click('Próximo exercício');
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Pullover com halter' })).toBeNull());
    expect(region.textContent).toBe(said);
  });

  it('[RF-SAU-EXECUCAO-004] C04 Treino visível fora do app (apps mobile)', async () => {
    // Live Activity and the fixed notification exist only on iOS and Android (ADR-0039, DEC-026): the web-app keeps the
    // rest inside the tab, with the same "Pular descanso" and "+15 s".
    await open('/workouts/session?state=segundoPlano');
    expect(screen.queryByLabelText(/Fora do app/)).toBeNull();
    cleanup();
    await open('/workouts/session?state=descanso');
    expect(await screen.findByRole('timer')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Pular descanso' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Mais 15 segundos' })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-004] C05 Web sem segundo plano', async () => {
    const fake = await open('/workouts/session?state=descanso', { edit: (f) => (f.device.permission = 'denied') });
    await heading('Pullover com halter');
    fake.state.household.now = NOW + 60_000;
    const done = await screen.findByText(DONE);
    expect(done.closest('[role=status]')?.getAttribute('aria-live')).toBe('assertive');
    expect(fake.device.notices).toEqual([]);
  });

  it('[RF-SAU-EXECUCAO-004] C03 o fim é anunciado uma vez, numa região que já existia, e o foco fica no painel (DIV-2585)', async () => {
    const fake = await open('/workouts/session?state=descanso');
    await heading('Pullover com halter');
    const live = () => [...document.querySelectorAll('[aria-live=assertive]')];
    const [region] = live();
    expect(region?.textContent).toBe('');
    screen.getByRole('button', { name: 'Mais 15 segundos' }).focus();
    fake.state.household.now = NOW + 60_000;
    await waitFor(() => expect(region?.textContent).toBe(DONE));
    expect(live()).toEqual([region]);
    expect(document.activeElement?.className).toContain('mfp-rest-timer--done');
  });

  it('[RF-SAU-EXECUCAO-004] C03 quem está fora do painel não perde o lugar no fim do descanso (DIV-2585)', async () => {
    const fake = await open('/workouts/session?state=descanso');
    await heading('Pullover com halter');
    const history = screen.getByRole('button', { name: 'Histórico' });
    history.focus();
    fake.state.household.now = NOW + 60_000;
    await screen.findByText(DONE);
    expect(document.activeElement).toBe(history);
  });

  it('[RF-SAU-EXECUCAO-004] C06 Superset', async () => {
    const fake = await open('/workouts/session?state=superset');
    await heading('Rosca direta');
    expect(screen.getByText('Superset · 1 de 2: Rosca direta → Tríceps corda. O descanso começa depois de Tríceps corda e soma os dois: 2:30.')).toBeTruthy();
    await click('Registrar série');
    expect(await heading('Tríceps corda')).toBeTruthy();
    expect(screen.queryByRole('timer')).toBeNull();
    await click('Registrar série');
    expect(await screen.findByRole('timer', { name: 'Descanso: faltam 150 segundos' })).toBeTruthy();
    expect(sessionOf(fake).rest?.totalSeconds).toBe(150);
  });

  it('[RF-SAU-EXECUCAO-004] C06 Superset criado no treino com a sessão aberta', async () => {
    const fake = await open('/workouts/session?state=serie', {
      edit: (f) => {
        const library = f.library as { getWorkout: typeof f.library.getWorkout };
        const exercise = (exerciseId: string, supersetGroup: number | null) => ({ exerciseId, supersetGroup });
        library.getWorkout = (async () => ({
          workoutId: 'w-pull-1',
          name: 'Puxar 1',
          exercises: [
            exercise('pull-up', null),
            exercise('barbell-bent-over-row', null),
            exercise('one-arm-dumbbell-row', null),
            exercise('dumbbell-pullover', 1),
            exercise('lat-pulldown', 1),
            exercise('barbell-curl', 2),
            exercise('triceps-rope-pushdown', 2),
          ],
        })) as unknown as typeof library.getWorkout;
      },
    });
    await heading('Pullover com halter');
    expect(await screen.findByText(/^Superset · 1 de 2: Pullover com halter/)).toBeTruthy();
    // Only the grouping follows the workout: the sets done stay.
    await waitFor(() => expect(sessionOf(fake).exercises.map((e) => e.supersetGroup ?? null)).toEqual([null, null, null, 1, 1, 2, 2]));
    expect(sessionOf(fake).exercises[0]!.sets.every((s) => s.completedAt)).toBe(true);
  });

  it('[RF-SAU-EXECUCAO-004] C07 Som nos últimos 3 segundos', async () => {
    const fake = await open('/workouts/session?state=descanso');
    await heading('Pullover com halter');
    const endsAt = sessionOf(fake).rest!.endsAt;
    expect(fake.device.pulses).toBe(0);
    for (const left of [3, 2, 1]) {
      fake.state.household.now = endsAt - left * 1000;
      await waitFor(() => expect(fake.device.pulses).toBe(4 - left));
    }
    fake.state.household.now = endsAt;
    await screen.findByText('Descanso acabou');
    // Three pulses, one per second, on the notice channel (the Web Audio pulse mixes with the person's music), and the
    // long "rest complete" tone when the rest ends (r29): Classic, the default.
    expect(fake.device.pulses).toBe(3);
    await waitFor(() => expect(fake.device.sounds).toEqual(['classic:pulse', 'classic:pulse', 'classic:pulse', 'classic:final']));
  });

  it('[RF-SAU-EXECUCAO-004] C08 Movimento reduzido', async () => {
    const fake = await open('/workouts/session?state=descanso', { edit: (f) => (f.device.reducedMotion = true) });
    await heading('Pullover com halter');
    expect(document.querySelector('.mfp-sx--still .mfp-rest-timer')).toBeTruthy();
    fake.state.household.now = NOW + 60_000;
    const done = await screen.findByText(DONE);
    expect(done.closest('[role=status]')?.getAttribute('aria-live')).toBe('assertive');
  });

  it('[RF-SAU-EXECUCAO-004] C09 Pausar o descanso', async () => {
    const fake = await open('/workouts/session?state=descanso', { edit: (f) => (f.state.household.now += 18_000) });
    await heading('Pullover com halter');
    expect(await screen.findByRole('timer', { name: 'Descanso: faltam 40 segundos' })).toBeTruthy();
    await click('Pausar');
    expect(await screen.findByRole('timer', { name: 'Descanso em pausa em 40 segundos' })).toBeTruthy();
    // Past the end of the rest: no sound, no notice, and the workout's clock goes on.
    fake.state.household.now += 60_000;
    await click('Adicionar série');
    expect(await screen.findByRole('timer', { name: 'Descanso em pausa em 40 segundos' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Pausar o treino' }).textContent).toBe('33:32 de treino');
    expect(fake.device.pulses).toBe(0);
    expect(fake.device.notices).toEqual([]);
    await click('Retomar');
    expect(await screen.findByRole('timer', { name: 'Descanso: faltam 40 segundos' })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-004] C10 Guardar o novo descanso', async () => {
    const fake = await open('/workouts/session?state=descanso');
    await heading('Pullover com halter');
    expect(screen.queryByRole('button', { name: /sempre$/ })).toBeNull();
    await click('Mais 15 segundos');
    await click('Usar 1:15 sempre');
    expect(await screen.findByRole('button', { name: 'Descanso 1:15' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /sempre$/ })).toBeNull();
    await click('Pular descanso');
    await click('Registrar série');
    expect(await screen.findByRole('timer', { name: 'Descanso: faltam 75 segundos' })).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake).exercises[3]).toMatchObject({ restSeconds: 75, restChanged: true }));
    cleanup();
    await open('/workouts/session/summary', { fake });
    expect(await screen.findByText('Pullover com halter · Descanso 1:15')).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: /Atualizar o treino com essas mudanças/ })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-004] C07 Som nos últimos 3 segundos, desligado no menu', async () => {
    const fake = await open('/workouts/session?state=descanso', { edit: (f) => (f.state.household.now += 30_000) });
    await heading('Pullover com halter');
    await click('Mais ações do exercício');
    await click(/^Som do fim do descanso: ligado/);
    expect(await screen.findByRole('button', { name: /^Som do fim do descanso: desligado/ })).toBeTruthy();
    fake.state.household.now += 26_000;
    await click('Fechar');
    await screen.findByRole('timer', { name: 'Descanso: faltam 2 segundos' });
    expect(fake.device.pulses).toBe(0);
  });
});
