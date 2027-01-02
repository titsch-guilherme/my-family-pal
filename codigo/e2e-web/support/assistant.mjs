// What the journeys of the assistant (module 04) share: the conversation, the panel of the workout mode and the workout
// made in the pre-flight. Everything is found as a person finds it, by role and name (ADR-0066).
import { expect, tick } from './journey.mjs';

export const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
export const main = (page) => page.getByRole('main');
export const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
export const button = (page, name) => page.getByRole('button', { name, exact: true });
export const workouts = (page) => page.getByRole('list', { name: 'Treinos' }).getByRole('listitem');
export const chat = (page) => page.getByRole('log', { name: 'Assistente' });
export const field = (page) => page.getByRole('textbox', { name: 'Mensagem para o assistente' });
export const panel = (page) => page.getByRole('region', { name: 'Treino em andamento' });

/** A whole answer of the model: many times what a screen takes. */
export const ANSWER = { timeout: 90_000 };
export const SETTLED = { timeout: 20_000 };

/** The requests that reach the assistant, watched from outside (no interception). */
export const watchAssistant = (page) => {
  let count = 0;
  page.on('request', (request) => {
    if (request.method() === 'POST' && /\/agent\/v1\/commands\/SendMessage$/.test(request.url())) count += 1;
  });
  return () => count;
};

export const openAssistant = async (page) => {
  await nav(page).getByRole('link', { name: 'Assistente', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Assistente' })).toBeVisible();
};

export const ask = async (page, text) => {
  await field(page).fill(text);
  await button(page, 'Enviar').click();
};

/** The answer ended: "Enviar" is back where "Parar" was. */
export const answered = (page) => expect(button(page, 'Parar')).toBeHidden(ANSWER);

/** Makes a workout from "Novo treino" with exercises of the library, and saves it. */
export const buildWorkout = async (page, name, exercises) => {
  await main(page).getByRole('button', { name: 'Novo treino' }).click();
  await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
  for (const exercise of exercises) {
    await page.getByRole('searchbox', { name: 'Buscar exercício' }).fill(exercise);
    await tick(page.getByRole('checkbox', { name: `Escolher ${exercise}`, exact: true }));
  }
  await page.getByRole('button', { name: new RegExp(`^Adicionar ${exercises.length}`) }).click();
  await page.getByRole('textbox', { name: 'Nome do treino' }).fill(name);
  await button(page, 'Salvar').click();
  await expect(workouts(page).filter({ hasText: name })).toBeVisible(SETTLED);
};
