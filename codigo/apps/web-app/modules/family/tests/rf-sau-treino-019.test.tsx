// @vitest-environment jsdom
// RF-SAU-TREINO-019 — Padrões de série do membro: reading and changing them, in Preferências (the adult's own) and in the
// dependent's profile (the guardian). What a new exercise takes from them is in the workouts module, same file name.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createFakeStateFor } from '../src/adapters/outbound/fake-family-gateway.ts';
import { createHttpFamilyGateway } from '../src/adapters/outbound/http-family-gateway.ts';
import { trainingDefaultsOf, trainingValue } from '../src/domain/training-defaults.ts';
import { NOW, button, renderFamily } from './harness.tsx';

afterEach(cleanup);

const row = () => screen.findByRole('button', { name: /^Padrões de treino/ });
const sheet = async () => within(await screen.findByRole('dialog', { name: 'Padrões de treino' }));
const type = (form: Awaited<ReturnType<typeof sheet>>, label: RegExp, value: string) => fireEvent.change(form.getByRole('textbox', { name: label }), { target: { value } });
const typed = (form: Awaited<ReturnType<typeof sheet>>) => form.getAllByRole<HTMLInputElement>('textbox').map((input) => input.value);

describe('RF-SAU-TREINO-019 Padrões de série do membro', () => {
  it('[RF-SAU-TREINO-019] C01 Mudar os padrões: os quatro valores são salvos juntos e a linha mostra o resumo', async () => {
    const { state } = await renderFamily('/family/preferences');
    await waitFor(async () => expect((await row()).textContent).toContain('3 × 12 · 3 × 60 s por tempo · descanso 1:30'));
    fireEvent.click(await row());
    const form = await sheet();
    expect(form.getByText('Valem para os exercícios que entrarem nos seus treinos daqui em diante. Os que já estão nos treinos não mudam.')).toBeTruthy();
    expect(await waitFor(() => typed(form))).toEqual(['3', '12', '60', '1:30']);
    type(form, /^Séries/, '4');
    type(form, /^Repetições/, '10');
    type(form, /^Tempo por série/, '45');
    type(form, /^Descanso entre séries/, '2:00');
    fireEvent.click(form.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(state.trainingDefaults.get('m-guilherme')).toEqual({ sets: 4, reps: 10, durationSeconds: 45, restSeconds: 120 });
    expect((await row()).textContent).toContain('4 × 10 · 4 × 45 s por tempo · descanso 2:00');
  });

  it('[RF-SAU-TREINO-019] C05 Responsável define os do dependente, e os dele não mudam', async () => {
    const { state } = await renderFamily('/family/members/m-lia1');
    fireEvent.click(await row());
    const form = await sheet();
    expect(form.getByText('Valem para os exercícios que entrarem nos treinos de Lia daqui em diante. Os que já estão nos treinos não mudam.')).toBeTruthy();
    await waitFor(() => typed(form));
    type(form, /^Séries/, '2');
    fireEvent.click(form.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect([...state.trainingDefaults]).toEqual([['m-lia1', { sets: 2, reps: 12, durationSeconds: 60, restSeconds: 90 }]]);
  });

  it('[RF-SAU-TREINO-019] C06 Valor fora do limite: o campo diz o limite e nenhum padrão muda', async () => {
    const { state } = await renderFamily('/family/preferences');
    fireEvent.click(await row());
    const form = await sheet();
    await waitFor(() => typed(form));
    type(form, /^Séries/, '25');
    type(form, /^Repetições/, '10');
    expect(form.queryByText('Use de 1 a 20 séries.')).toBeNull();
    fireEvent.click(form.getByRole('button', { name: 'Salvar' }));
    expect(await form.findByText('Use de 1 a 20 séries.')).toBeTruthy();
    expect(form.getByRole('textbox', { name: /^Séries/ }).getAttribute('aria-invalid')).toBe('true');
    expect(form.queryByText('Use de 1 a 200 repetições.')).toBeNull();
    expect(state.trainingDefaults.size).toBe(0);
    type(form, /^Séries/, '20');
    expect(form.queryByText('Use de 1 a 20 séries.')).toBeNull();
  });

  it('[RF-SAU-TREINO-019] C06 os limites dos quatro valores', () => {
    const valid = { sets: ['1', '20'], reps: ['1', '200'], durationSeconds: ['5', '7200'], restSeconds: ['0:00', '10:00', '0', '1,5'] } as const;
    const invalid = { sets: ['0', '21', '', '2,5', 'x'], reps: ['0', '201'], durationSeconds: ['4', '7201'], restSeconds: ['10:01', '1:75', '90', '-1', ''] } as const;
    for (const field of ['sets', 'reps', 'durationSeconds', 'restSeconds'] as const) {
      for (const text of valid[field]) expect([field, text, trainingValue(field, text)]).not.toContain(null);
      for (const text of invalid[field]) expect([field, text, trainingValue(field, text)]).toContain(null);
    }
    expect(trainingValue('restSeconds', '1,5')).toBe(90);
    expect(trainingDefaultsOf({ sets: '4', reps: '10', durationSeconds: '45', restSeconds: '11:00' })).toBeNull();
  });

  it('[RF-SAU-TREINO-019] C07 Outro adulto não muda os padrões: não há "Padrões de treino" no perfil dele', async () => {
    const { gateway } = await renderFamily('/family/members/m-marina1');
    await screen.findByRole('heading', { name: 'Marina' });
    await button(/Remover/);
    expect(screen.queryByText('Padrões de treino')).toBeNull();
    await expect(gateway.setTrainingDefaults('f-1', 'm-marina1', { sets: 4, reps: 10, durationSeconds: 45, restSeconds: 120 })).rejects.toMatchObject({ status: 403 });
  });

  it('[RF-SAU-TREINO-019] C07 o dependente com conta não vê os padrões: quem muda é o responsável', async () => {
    const state = createFakeStateFor('dependente', () => NOW);
    await renderFamily('/family/preferences', { state, as: state.currentUserId });
    expect(await screen.findByRole('button', { name: /^Idioma/ })).toBeTruthy();
    expect(screen.queryByText('Padrões de treino')).toBeNull();
  });

  it('[RF-SAU-TREINO-019] C01 o que foi digitado fica quando salvar falha, e a folha diz por quê', async () => {
    const { state } = await renderFamily('/family/preferences', { gateway: { setTrainingDefaults: async () => Promise.reject(new Error('offline')) } });
    fireEvent.click(await row());
    const form = await sheet();
    await waitFor(() => typed(form));
    type(form, /^Séries/, '4');
    fireEvent.click(form.getByRole('button', { name: 'Salvar' }));
    expect(await form.findByRole('alert')).toBeTruthy();
    expect(typed(form)[0]).toBe('4');
    expect(state.trainingDefaults.size).toBe(0);
  });

  it('[RF-SAU-TREINO-019] C01 a folha que não conseguiu ler os padrões não mostra valores: oferece tentar de novo', async () => {
    let fail = true;
    const defaults = { sets: 4, reps: 10, durationSeconds: 45, restSeconds: 120 };
    await renderFamily('/family/preferences', { gateway: { getTrainingDefaults: async () => (fail ? Promise.reject(new Error('offline')) : defaults) } });
    fireEvent.click(await row());
    const form = await sheet();
    const retry = await form.findByRole('button', { name: 'Tentar de novo' });
    expect(form.queryByRole('textbox')).toBeNull();
    fail = false;
    fireEvent.click(retry);
    await waitFor(() => expect(typed(form)).toEqual(['4', '10', '45', '2:00']));
  });

  it('[RF-SAU-TREINO-019] C01 pela API: comando e leitura do serviço de saúde, e a leitura espera a versão gravada (ADR-0078)', async () => {
    const defaults = { sets: 4, reps: 10, durationSeconds: 45, restSeconds: 120 };
    const request = vi.fn(async (req: { path: string; body?: unknown; query?: Record<string, string>; headers?: Record<string, string> }) => ({
      status: 200,
      headers: new Headers(),
      correlationId: 'c',
      data: req.path.includes('/commands/') ? { commandId: 'c1', status: 'completed', versions: [{ aggregateId: 'trainingdefaults/m-1', version: 3 }] } : defaults,
    }));
    const gateway = createHttpFamilyGateway({ request } as never);
    await gateway.setTrainingDefaults('f-1', 'm-1', defaults);
    expect(gateway.versionedCommands?.()).toBe(1);
    expect(await gateway.getTrainingDefaults('f-1', 'm-1')).toEqual(defaults);
    const [sent, read] = request.mock.calls.map(([req]) => req);
    expect(sent!.path).toBe('/api/health/v1/commands/SetTrainingDefaults');
    expect(sent!.body).toEqual({ familyId: 'f-1', memberId: 'm-1', ...defaults });
    expect(read!.path).toBe('/api/health/v1/queries/GetTrainingDefaults');
    expect(read!.query).toEqual({ familyId: 'f-1', memberId: 'm-1', versions: 'trainingdefaults/m-1:3' });
    for (const req of [sent, read]) expect(req!.headers?.['X-Time-Zone']).toBeTruthy();
  });
});
