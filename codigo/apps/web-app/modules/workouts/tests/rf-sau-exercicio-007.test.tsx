// @vitest-environment jsdom
// RF-SAU-EXERCICIO-007 — Vídeo de execução do exercício.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GUILHERME, MARINA } from '../src/adapters/outbound/fake-household.ts';
import type { FakeWorkouts } from '../src/di/local-adapters.local.ts';
import { button, dialog, renderWorkouts } from './harness.tsx';

afterEach(cleanup);

const PULLOVER = '/workouts/exercises/dumbbell-pullover';
const LINK = 'https://youtu.be/abc123XYZ_0';
const withVideo = (fake: FakeWorkouts) => void fake.state.library.videos.set('dumbbell-pullover', { url: LINK, addedBy: MARINA, addedAt: '2026-12-05T12:00:00.000Z' });
const saved = (fake: FakeWorkouts) => fake.state.library.videos.get('dumbbell-pullover');
const card = async () => within((await screen.findByRole('heading', { name: 'Vídeo da família' })).closest('section')!);
const typeLink = async (link: string) => {
  const sheet = within(await dialog());
  fireEvent.change(sheet.getByRole('textbox', { name: 'Link do YouTube' }), { target: { value: link } });
  fireEvent.click(sheet.getByRole('button', { name: 'Salvar' }));
  return sheet;
};

describe('RF-SAU-EXERCICIO-007', () => {
  it('[RF-SAU-EXERCICIO-007] C01 Adicionar o vídeo', async () => {
    const fake = await renderWorkouts(PULLOVER);
    expect((await card()).getByText('Guarde o link de um vídeo do YouTube que mostra a execução. Só a sua família vê.')).toBeTruthy();
    fireEvent.click(await button('Adicionar vídeo'));
    await typeLink('https://www.youtube.com/watch?v=abc123XYZ_0&si=origem');
    // O detalhe mostra o link guardado e quem o adicionou.
    expect(await screen.findByText(/^youtu\.be\/abc123XYZ_0 · adicionado por Guilherme em 8 de dez\.$/)).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(saved(fake)).toMatchObject({ url: LINK, addedBy: GUILHERME });
  });

  it('[RF-SAU-EXERCICIO-007] C03 Link que não é do YouTube', async () => {
    const fake = await renderWorkouts(PULLOVER);
    fireEvent.click(await button('Adicionar vídeo'));
    const sheet = await typeLink('https://example.com/video');
    expect(sheet.getByRole('alert').textContent).toBe('Use um link do YouTube.');
    expect(saved(fake)).toBeUndefined();
    // O erro sai quando o texto muda.
    fireEvent.change(sheet.getByRole('textbox', { name: 'Link do YouTube' }), { target: { value: LINK } });
    expect(sheet.queryByRole('alert')).toBeNull();
  });

  it('[RF-SAU-EXERCICIO-007] C04 Abrir o vídeo', async () => {
    await renderWorkouts(PULLOVER, { edit: withVideo });
    const link = await screen.findByRole('link', { name: 'Ver vídeo' });
    // Fora do app: outra aba do navegador, que entrega o link ao app do YouTube quando existe, sem dizer de onde veio.
    expect(link.getAttribute('href')).toBe(LINK);
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    // Nada do YouTube na página antes do toque: nem player, nem miniatura, nem pré-conexão.
    expect(document.querySelectorAll('iframe, video, embed, object')).toHaveLength(0);
    expect(document.querySelectorAll('[src*="youtu"], [src*="ytimg"], link[href*="youtu"]')).toHaveLength(0);
  });

  it('[RF-SAU-EXERCICIO-007] C05 Trocar o vídeo', async () => {
    const fake = await renderWorkouts(PULLOVER, { edit: withVideo });
    expect(await screen.findByText(/adicionado por Marina em 5 de dez\.$/)).toBeTruthy();
    fireEvent.click(await button('Trocar vídeo'));
    await typeLink('https://m.youtube.com/shorts/outro_VID-1');
    expect(await screen.findByText(/^youtu\.be\/outro_VID-1 · adicionado por Guilherme/)).toBeTruthy();
    expect(saved(fake)?.url).toBe('https://youtu.be/outro_VID-1');
  });

  it('[RF-SAU-EXERCICIO-007] C05 Tirar o vídeo', async () => {
    const fake = await renderWorkouts(PULLOVER, { edit: withVideo });
    fireEvent.click(await button('Tirar vídeo'));
    expect(await button('Adicionar vídeo')).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Ver vídeo' })).toBeNull();
    expect(saved(fake)).toBeUndefined();
  });

  it('[RF-SAU-EXERCICIO-007] C05 sem resposta do serviço, o vídeo fica e a pessoa é avisada', async () => {
    const fake = await renderWorkouts(PULLOVER, { edit: withVideo });
    await button('Tirar vídeo');
    fake.state.library.failNext = true;
    fireEvent.click(await button('Tirar vídeo'));
    expect(await screen.findByText('Não foi possível mudar o vídeo. Tente de novo.')).toBeTruthy();
    expect(saved(fake)?.url).toBe(LINK);
    expect(screen.getByRole('link', { name: 'Ver vídeo' })).toBeTruthy();
  });

  it('[RF-SAU-EXERCICIO-007] dependente com conta só vê', async () => {
    const asDependent = (fake: FakeWorkouts) => {
      const { getHousehold } = fake.household;
      (fake.household as { getHousehold: typeof getHousehold }).getHousehold = async (call) => ({ ...(await getHousehold(call)), viewerKind: 'dependent' });
    };
    await renderWorkouts(PULLOVER, { edit: (fake) => (withVideo(fake), asDependent(fake)) });
    expect(await screen.findByRole('link', { name: 'Ver vídeo' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Trocar vídeo' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Tirar vídeo' })).toBeNull();
    cleanup();
    // Sem vídeo, não há o que mostrar a quem não pode adicionar.
    await renderWorkouts(PULLOVER, { edit: asDependent });
    expect(await screen.findByRole('heading', { name: 'Pullover com halter' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Vídeo da família' })).toBeNull();
  });

  it('[RF-SAU-EXERCICIO-007] C06 Na execução', async () => {
    const fake = await renderWorkouts('/workouts/session?state=descanso', { edit: withVideo });
    fireEvent.click(await screen.findByRole('link', { name: 'Pullover com halter' }));
    expect(await screen.findByRole('link', { name: 'Ver vídeo' })).toBeTruthy();
    fake.state.household.now += 10_000;
    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    // O descanso e o tempo de treino andaram os 10 segundos em que o detalhe ficou aberto.
    await waitFor(() => expect(screen.getByRole('timer', { name: 'Descanso: faltam 48 segundos' })).toBeTruthy());
    expect(screen.getByRole('button', { name: 'Pausar o treino' }).textContent).toBe('32:24 de treino');
  });
});
