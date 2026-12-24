// @vitest-environment jsdom
// Mocked cases of the cards of data (RF-IA-CONVERSA-016).
import { act, fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { day, dayOfLia, emptyDay, weight, workoutOfToday } from '../src/adapters/outbound/prototype-views.ts';
import type { Conversation, ViewCardPart } from '../src/domain/conversation.ts';
import { open, ScriptedGateway, ScriptedWorkouts } from './harness.tsx';

const TEXT = 'Aqui está o seu dia até agora.';
const showing = (part: ViewCardPart): Conversation => ({
  conversationId: 'c1',
  messages: [
    { messageId: 'q', role: 'user', state: 'complete', parts: [{ type: 'text', text: 'como está meu dia?' }] },
    { messageId: 'a', role: 'assistant', state: 'complete', parts: [{ type: 'text', text: TEXT }, part] },
  ],
});
const card = async (part: ViewCardPart, workouts?: ScriptedWorkouts): Promise<HTMLElement> => {
  await open(new ScriptedGateway(), showing(part), '/assistant', workouts);
  return screen.getByRole('region', { name: part.title });
};
const linksOf = (region: HTMLElement) => within(region).getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')]);

describe('RF-IA-CONVERSA-016 Cartões de visualização', () => {
  it('[RF-IA-CONVERSA-016] C05 Números vêm do serviço', async () => {
    const part = day();
    const region = await card(part);
    for (const { value, goal } of part.stats ?? []) {
      expect(region.textContent).toContain(value);
      expect(region.textContent).toContain(`/ ${goal}`);
    }
    for (const { title, detail, trailing } of part.rows ?? []) {
      const row = within(region).getByText(title).closest('li');
      expect(row?.textContent).toBe(`${title}${detail ?? 'Não registrado'}${trailing ?? ''}`);
    }
    // The text of the assistant stays out of the card, and does not say the list again.
    expect(screen.getByText(TEXT).closest('section')).not.toBe(region);
    expect(linksOf(region)).toEqual([['Abrir diário', '/diary']]);
  });

  it('[RF-IA-CONVERSA-016] C06 Cartão de outro membro', async () => {
    const region = await card(dayOfLia());
    expect(within(region).getByText('Lia')).toBeTruthy();
    expect(linksOf(region)).toEqual([['Abrir diário', '/diary?member=lia']]);
  });

  it('[RF-IA-CONVERSA-016] C07 Sem dados', async () => {
    const region = await card(emptyDay());
    expect(within(region).getByText('Nada registrado hoje.')).toBeTruthy();
    expect(within(region).queryByRole('list')).toBeNull();
    expect(region.querySelector('dl')).toBeNull();
    expect(linksOf(region)).toEqual([['Abrir diário', '/diary']]);
  });

  it('shows the day without a goal as it is, with no bar to compare', async () => {
    const region = await card({ ...day(), stats: [{ labelKey: 'assistant.view.stat.energy', value: '1.420 kcal', tone: 'energy' }, { labelKey: 'assistant.view.stat.fat', value: '48 g', tone: 'fat' }] });
    expect(region.textContent).toContain('1.420 kcal');
    expect(region.textContent).not.toContain('/');
    expect(region.querySelector('.mfp-view-card__ring, .mfp-view-card__bar')).toBeNull();
  });

  it('opens the workout of today', async () => {
    const region = await card(workoutOfToday());
    expect(within(region).getAllByRole('listitem')).toHaveLength(7);
    expect(linksOf(region)).toEqual([['Abrir treino', '/workouts/puxar-1']]);
  });

  it('starts the workout of another member for that member', async () => {
    const workouts = new ScriptedWorkouts();
    const region = await card({ ...workoutOfToday(), target: { memberId: 'lia', displayName: 'Lia' } }, workouts);
    await act(async () => void fireEvent.click(within(region).getByRole('button', { name: 'Começar treino' })));
    expect(workouts.calls).toContain('start puxar-1 for lia');
  });

  it('keeps the numbers of a trend in text, since its line is decorative', async () => {
    const region = await card(weight());
    expect([...region.querySelectorAll('dt, dd')].map((each) => each.textContent)).toEqual(['Mais recente', '82,4 kg', 'Em 30 dias', '−1,6 kg']);
    expect(region.querySelector('.mfp-view-card__spark')?.getAttribute('aria-hidden')).toBe('true');
    expect(linksOf(region)).toEqual([['Abrir medidas', '/measurements?member=guilherme']]);
  });

  it('teaches an exercise', async () => {
    const guide = await card({ type: 'view_card', kind: 'exercise_guide', title: 'Puxada na polia', subtitle: 'Costas', tags: ['Bíceps', 'Polia'], steps: ['Segure a barra.', 'Puxe.'], link: { destination: 'health.exercise', entityId: 'puxada' } });
    expect(within(guide).getByText('Como fazer')).toBeTruthy();
    expect(within(guide).getAllByRole('listitem').map((step) => step.textContent)).toEqual(['Segure a barra.', 'Puxe.']);
    expect(linksOf(guide)).toEqual([['Abrir exercício', '/workouts/exercises/puxada']]);
  });

  it('marks the record and the lack of sync of a workout', async () => {
    const summary = await card({ type: 'view_card', kind: 'workout_summary', title: 'Puxar 1', syncState: 'not_synced', stats: [{ labelKey: 'assistant.view.stat.records', value: '1', tone: 'record' }], rows: [{ title: 'Puxada na polia', detail: 'Maior carga: 32 kg × 8', state: 'record' }] });
    for (const text of ['Não sincronizado', 'Recorde', 'Maior carga: 32 kg × 8']) expect(within(summary).getByText(text)).toBeTruthy();
    expect(within(summary).queryByRole('link')).toBeNull();
  });
});
