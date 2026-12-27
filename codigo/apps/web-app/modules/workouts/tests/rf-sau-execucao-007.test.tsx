// @vitest-environment jsdom
// RF-SAU-EXECUCAO-007 Resumo do treino concluído, on the web-app over the fake gateways ("Puxar 1": 21 sets, 2 records).
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { EXERCISES } from '../src/adapters/outbound/fake-session-gateway.ts';
import { GUILHERME, NOW } from '../src/adapters/outbound/fake-household.ts';
import { click, heading, oneByOne, open, sessionOf } from './session-helpers.ts';

afterEach(cleanup);

const stat = (label: string) => screen.getByText(label, { selector: 'dt' }).nextElementSibling?.textContent;

describe('RF-SAU-EXECUCAO-007 Resumo do treino concluído', () => {
  it('[RF-SAU-EXECUCAO-007] C01 Resumo', async () => {
    await open('/workouts/session/summary?state=resumo');
    expect(await heading('Treino concluído')).toBeTruthy();
    expect(stat('Duração')).toBe('58 min');
    expect(stat('Volume')).toBe('6.748 kg');
    expect(stat('Séries')).toBe('21');
    expect(stat('Recordes')).toBe('2');
    expect(screen.getByRole('img', { name: /^Frente · Principal: costas/ })).toBeTruthy();
    expect(screen.getByRole('img', { name: /^Costas · Auxiliar:/ })).toBeTruthy();
    expect(document.querySelectorAll('.mm-part--primary').length).toBeGreaterThan(0);
    expect(document.querySelectorAll('.mm-part--secondary').length).toBeGreaterThan(0);
    const row = screen.getByRole('heading', { name: /Remada baixa no cabo/ }).closest('section')!;
    expect(within(row).getAllByRole('row')[1]!.textContent).toBe('150 kg × 1066,5 kg');
    // The workout's order (r12): the row after the swap, then the Pullover. 1RM 22 × (1 + 10/30) = 29,33, rounded to 0,5 kg (RN-SAU-EXERCICIO-006).
    const sections = [...document.querySelectorAll('.mfp-rs-ex h3')].map((h) => h.firstChild?.textContent?.trim());
    expect(sections).toEqual(['Barra fixa', 'Remada baixa no cabo', 'Remada unilateral com halter', 'Pullover com halter']);
    const unilateral = screen.getByRole('heading', { name: /Remada unilateral com halter/ }).closest('section')!;
    expect(within(unilateral).getAllByRole('row').slice(1).map((r) => r.textContent)).toEqual(['122 kg × 1029,5 kg', '222 kg × 1029,5 kg', '322 kg × 1029,5 kg']);
    expect(screen.getByText('— (mais de 12)')).toBeTruthy();
    await click('Ver os outros 3 exercícios');
    expect(screen.getByRole('heading', { name: /Tríceps corda/ })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-007] C02 Recordes em destaque', async () => {
    await open('/workouts/session/summary?state=resumo');
    expect(await screen.findByText('Mandou bem, Guilherme. Você bateu 2 recordes hoje.')).toBeTruthy();
    expect(document.querySelector('.mfp-stat--accent dd')?.textContent).toBe('2');
    expect(screen.getAllByText('Recorde')).toHaveLength(2);
  });

  it('[RF-SAU-EXECUCAO-007] C03 Séries não feitas', async () => {
    const fake = await open('/workouts/session/summary?state=porFazer');
    expect(await heading('Resumo do treino')).toBeTruthy();
    expect(screen.getByText('18 de 21 séries feitas')).toBeTruthy();
    expect(screen.getByText('Falta Tríceps corda. Volte para terminar ou salve assim.')).toBeTruthy();
    expect(screen.queryByRole('alertdialog')).toBeNull();
    await click('Salvar treino');
    const dialog = await screen.findByRole('alertdialog', { name: 'Concluir com 18 de 21 séries?' });
    expect(within(dialog).getByRole('button', { name: 'Voltar ao treino' })).toBeTruthy();
    expect(fake.state.session.finished).toEqual([]);
    await click('Salvar assim');
    await waitFor(() => expect(fake.state.session.finished).toHaveLength(1));
  });

  it('[RF-SAU-EXECUCAO-007] C04 Volume com halteres', async () => {
    await open('/workouts/session/summary?state=resumo', {
      edit: (f) => {
        const s = sessionOf(f);
        const done = { loadKg: 14, reps: 12, completedAt: new Date(NOW).toISOString() };
        f.state.session.sessions.set(GUILHERME, { ...s, exercises: [{ ...EXERCISES['dumbbell-pullover']!, best: {}, restSeconds: 60, sets: [done, done, done] }] });
      },
    });
    expect(await heading('Treino concluído')).toBeTruthy();
    // 14 kg × 12 per dumbbell × 2 dumbbells × 3 sets.
    expect(stat('Volume')).toBe('1.008 kg');
    expect(screen.getByText('3 séries · por halter')).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-007] C01 Resumo: a última série do treino leva à última página', async () => {
    await open('/workouts/session?state=ultimo');
    await heading('Tríceps corda');
    await click('Adicionar série');
    await click('Registrar série');
    expect(await heading('Treino concluído')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Última página: resumo do treino' }).getAttribute('aria-current')).toBe('step');
    expect(screen.getByText('Resumo · última página')).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-007] C05 Ir ao resumo e voltar', async () => {
    const fake = await open('/workouts/session?state=ultimo');
    await heading('Tríceps corda');
    const before = sessionOf(fake).exercises;
    await click('Concluir treino');
    await heading('Treino concluído');
    const page = document.querySelector<HTMLElement>('.mfp-rs-page')!;
    expect(page.style.touchAction).toBe('pan-y pinch-zoom');
    fireEvent.touchStart(page, { touches: [{ clientX: 100, clientY: 300 }] });
    fireEvent.touchEnd(page, { changedTouches: [{ clientX: 300, clientY: 300 }] });
    expect(await heading('Tríceps corda')).toBeTruthy();
    expect(sessionOf(fake).exercises).toEqual(before);
    // Swiping left on the last exercise goes to the summary, and a segment of the bar goes to its exercise.
    const body = document.querySelector('.mfp-sx-body')!;
    fireEvent.touchStart(body, { touches: [{ clientX: 300, clientY: 300 }] });
    fireEvent.touchEnd(body, { changedTouches: [{ clientX: 100, clientY: 300 }] });
    await heading('Treino concluído');
    await click('Exercício 1 de 7: Barra fixa (feito)');
    expect(await heading('Barra fixa')).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-007] C05 Ir ao resumo e voltar: a nota escrita no resumo continua lá', async () => {
    const fake = await open('/workouts/session/summary?state=resumo');
    await heading('Treino concluído');
    const note = () => screen.getByLabelText<HTMLInputElement>(/^Nota/);
    const toSummary = async () => {
      await click(/^Exercício 7 de 7/);
      await click('Concluir treino');
      await heading('Treino concluído');
    };
    fireEvent.change(note(), { target: { value: 'Ombro incomodou' } });
    await click('Exercício 1 de 7: Barra fixa (feito)');
    await heading('Barra fixa');
    expect(sessionOf(fake).note).toBe('Ombro incomodou');
    await toSummary();
    expect(note().value).toBe('Ombro incomodou');
    // Erased, it is gone from the session too; with nothing changed, leaving sends nothing.
    fireEvent.change(note(), { target: { value: '' } });
    await click('Voltar ao treino', 'link');
    await waitFor(() => expect(sessionOf(fake).note).toBeUndefined());
    await toSummary();
    const drafts = fake.state.session.drafts.length;
    await click('Voltar ao treino', 'link');
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Treino concluído' })).toBeNull());
    expect(fake.state.session.drafts).toHaveLength(drafts);
  });

  it('[RF-SAU-EXECUCAO-007] C05 A nota de um treino salvo ou descartado não volta como rascunho', async () => {
    for (const end of ['Salvar treino', 'Descartar treino']) {
      const fake = await open('/workouts/session/summary?state=resumo');
      await heading('Treino concluído');
      fireEvent.change(screen.getByLabelText(/^Nota/), { target: { value: 'Ombro incomodou' } });
      const drafts = fake.state.session.drafts.length;
      await click(end);
      if (end === 'Descartar treino') await click('Descartar');
      await waitFor(() => expect(screen.queryByRole('heading', { name: 'Treino concluído' })).toBeNull());
      expect(fake.state.session.drafts).toHaveLength(drafts);
      cleanup();
    }
  });

  it('[RF-SAU-EXECUCAO-007] C06 Corrigir uma série no resumo', async () => {
    const fake = await open('/workouts/session/summary?state=resumo');
    await heading('Treino concluído');
    const section = screen.getByRole('heading', { name: /Pullover com halter/ }).closest('section')!;
    fireEvent.click(within(section).getByRole('button', { name: /^Corrigir a série 1/ }));
    fireEvent.change(within(section).getByLabelText('Série 1 · kg'), { target: { value: '16' } });
    fireEvent.click(within(section).getByRole('button', { name: 'Pronto' }));
    expect(await within(section).findByText('16 kg × 14')).toBeTruthy();
    // 2 kg more in each dumbbell, 14 times.
    expect(stat('Volume')).toBe('6.804 kg');
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.sets[0]).toMatchObject({ loadKg: 16, reps: 14 }));
    expect(within(section).queryByLabelText('Série 1 · kg')).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-007] C06 Corrigir uma série no resumo: duas correções seguidas chegam antes de salvar', async () => {
    const service = oneByOne();
    const fake = await open('/workouts/session/summary?state=resumo', { edit: service.edit });
    await heading('Treino concluído');
    const section = () => within(screen.getByRole('heading', { name: /Pullover com halter/ }).closest('section')!);
    const correct = (set: number, load: string) => {
      fireEvent.click(section().getByRole('button', { name: new RegExp(`^Corrigir a série ${set}`) }));
      fireEvent.change(section().getByLabelText(`Série ${set} · kg`), { target: { value: load } });
      fireEvent.click(section().getByRole('button', { name: 'Pronto' }));
    };
    correct(1, '16');
    correct(2, '17');
    const save = () => screen.getByRole('button', { name: 'Salvar treino' }) as HTMLButtonElement;
    await service.next();
    // The answer of the first does not undo the second, and nothing is saved before it gets there.
    expect(section().getByRole('button', { name: /^Corrigir a série 1: 16 kg/ })).toBeTruthy();
    expect(section().getByRole('button', { name: /^Corrigir a série 2: 17 kg/ })).toBeTruthy();
    expect(save().disabled).toBe(true);
    await service.next();
    await waitFor(() => expect(save().disabled).toBe(false));
    fireEvent.click(save());
    await waitFor(() => expect(fake.state.session.finished).toHaveLength(1));
    expect(fake.state.session.finished[0]!.session.exercises[3]!.sets.map((s) => s.loadKg)).toEqual([16, 17, 14]);
  });

  it('[RF-SAU-EXECUCAO-007] C06 Corrigir uma série no resumo, com falha do serviço', async () => {
    const fake = await open('/workouts/session/summary?state=resumo', { edit: (f) => ((f.session as { logSet: unknown }).logSet = async () => Promise.reject(Object.assign(new Error('down'), { status: 503 }))) });
    await heading('Treino concluído');
    const section = within(screen.getByRole('heading', { name: /Pullover com halter/ }).closest('section')!);
    fireEvent.click(section.getByRole('button', { name: /^Corrigir a série 1/ }));
    fireEvent.change(section.getByLabelText('Série 1 · kg'), { target: { value: '16' } });
    fireEvent.click(section.getByRole('button', { name: 'Pronto' }));
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect(section.getByRole('button', { name: /^Corrigir a série 1: 14 kg/ })).toBeTruthy();
    expect(sessionOf(fake).exercises[3]!.sets[0]!.loadKg).toBe(14);
  });

  it('[RF-SAU-EXECUCAO-007] C01 Resumo: sem a última série, que o serviço recusou, o resumo não abre', async () => {
    const fake = await open('/workouts/session?state=ultimo', {
      edit: (f) => {
        const session = f.session as { logSet: typeof f.session.logSet };
        const logSet = session.logSet.bind(session);
        let down = true;
        session.logSet = async (...args) => {
          if (!down) return logSet(...args);
          down = false;
          throw Object.assign(new Error('down'), { status: 503 });
        };
      },
    });
    await heading('Tríceps corda');
    await click('Adicionar série');
    await click('Registrar série');
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect(await heading('Tríceps corda')).toBeTruthy();
    // The set is still there to log; this time the service takes it, and the summary opens with it.
    await click('Registrar série');
    expect(await heading('Treino concluído')).toBeTruthy();
    expect(sessionOf(fake).exercises.at(-1)!.sets.at(-1)!.completedAt).toBeTruthy();
  });
});
