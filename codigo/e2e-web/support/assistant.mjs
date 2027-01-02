// What the journeys of the assistant (module 04) share: the conversation, the panel of the workout mode and the workout
// made in the pre-flight. Everything is found as a person finds it, by role and name (ADR-0066).
import { expect, openSignIn, signInWithPassword, tick } from './journey.mjs';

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

/** Opens an area of the app: on a phone, what does not fit in the bar is under "Mais". */
const goTo = async (page, area) => {
  const link = nav(page).getByRole('link', { name: area, exact: true });
  const more = nav(page).getByRole('button', { name: 'Mais', exact: true });
  await expect(link.or(more).first()).toBeVisible();
  if (await link.isVisible()) return link.click();
  await more.click();
  return page.getByRole('dialog', { name: 'Mais' }).getByRole('link', { name: area, exact: true }).click();
};

export const openAssistant = async (page) => {
  await goTo(page, 'Assistente');
  await expect(page.getByRole('heading', { level: 1, name: 'Assistente' })).toBeVisible();
};

export const ask = async (page, text) => {
  await field(page).fill(text);
  await button(page, 'Enviar').click();
};

/** The answer ended: "Enviar" is back where "Parar" was. */
export const answered = (page) => expect(button(page, 'Parar')).toBeHidden(ANSWER);

/** A status that may last less than a look of the locators, which space them up to half a second: it is looked for in every frame. */
export const seen = (page, text) => page.waitForFunction((status) => document.querySelector('[role="log"]')?.innerText.includes(status), text, { polling: 'raf', ...ANSWER });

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

/** Before the sign-in on a phone: the notice covers the button there until the person answers it. */
export const refuseCookies = (page) => page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();

/** Signs an empty test account in, accepts the terms, creates its family and ends on the Home. */
export const startFamily = async (page, env, account) => {
  await openSignIn(page, env);
  await refuseCookies(page);
  await signInWithPassword(page, account);
  await button(page, 'Aceitar e criar conta').click();
  await button(page, 'Criar família').click();
  await expect(page).toHaveURL(/\/home$/);
};

/** Adds a dependent to the family; ends on the profile. */
export const addDependent = async (page, name) => {
  await goTo(page, 'Família');
  await page.getByRole('link', { name: 'Adicionar membro' }).click();
  await page.getByLabel('Nome', { exact: true }).fill(name);
  await tick(page.getByRole('checkbox', { name: /É dependente/ }));
  await page.getByRole('button', { name: 'Adicionar à família' }).click();
  await expect(page).toHaveURL(/\/family\/members\//);
};

/** Starts a conversation of its own, so that the only cards on the screen are the ones of this request. */
export const newConversation = async (page) => {
  await button(page, 'Nova conversa').click();
  await expect(chat(page)).toHaveCount(0);
};

/** Opens a conversation from the list, after a reload: what is on the screen then comes from the service. */
export const reopenConversation = async (page, title) => {
  await page.getByRole('link', { name: 'Conversas' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Conversas' })).toBeVisible();
  await page.reload();
  await main(page).getByRole('button', { name: title }).click();
  await expect(chat(page)).toBeVisible(SETTLED);
};
