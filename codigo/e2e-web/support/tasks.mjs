// Steps the journeys of Tarefas e calendário (module 08) share. Black box like the journeys (ADR-0066): only the screens,
// nothing mocked or intercepted.
import { expect, openSignIn, signInWithPassword, tick } from './journey.mjs';
import { main, nav } from './nutrition.mjs';

const capital = (text) => text[0].toUpperCase() + text.slice(1);
const dateOf = (iso) => new Date(`${iso}T12:00:00`);
const local = (at) => `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;

/** `2027-01-08` seven days after `2027-01-01`. */
export const plus = (iso, days) => {
  const at = dateOf(iso);
  at.setDate(at.getDate() + days);
  return local(at);
};
/** `2027-04-01` three months after `2027-01-01`; a month without the day uses its last one (ADR-0087). */
export const plusMonths = (iso, months) => {
  const at = dateOf(iso);
  const day = at.getDate();
  at.setMonth(at.getMonth() + months);
  if (at.getDate() !== day) at.setDate(0);
  return local(at);
};
const text = (iso, options) => new Intl.DateTimeFormat('pt-BR', options).format(dateOf(iso));
/** "01/01/2027", as a person types it. */
export const typed = (iso) => iso.split('-').reverse().join('/');
/** "sex., 1 de jan.", as the board writes a day. */
export const shortDate = (iso) => text(iso, { weekday: 'short', day: 'numeric', month: 'short' });
/** "Sexta-feira". */
export const weekday = (iso) => capital(text(iso, { weekday: 'long' }));
/** "1 de janeiro". */
export const longDay = (iso) => text(iso, { day: 'numeric', month: 'long' });
/** `2027-01`. */
export const monthOf = (iso) => iso.slice(0, 7);
export const daysInMonth = (iso) => new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)), 0).getDate();
export const dayNumber = (iso) => String(dateOf(iso).getDate());

/** Today in the clock of the browser, as `aaaa-mm-dd`. */
export const todayOf = async (page) => page.evaluate(() => {
  const at = new Date();
  return `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;
});

export const sheet = (page, name) => page.getByRole('dialog', { name, exact: true });
/** A question with its answers, which closes only when answered. */
export const question = (page, name) => page.locator('[role="dialog"], [role="alertdialog"]').filter({ has: page.getByRole('heading', { name }) });

/** Signs an empty test account in and creates its family. */
export const startFamily = async (page, env, account) => {
  await openSignIn(page, env);
  await signInWithPassword(page, account);
  await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
  await page.getByRole('button', { name: 'Criar família' }).click();
  await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
  await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
};

/** Adds a dependent without an account. */
export const addDependent = async (page, name) => {
  await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
  await page.getByRole('link', { name: 'Adicionar membro' }).click();
  await page.getByLabel('Nome', { exact: true }).fill(name);
  await tick(page.getByRole('checkbox', { name: /É dependente/ }));
  await page.getByRole('button', { name: 'Adicionar à família' }).click();
  await expect(page.getByText(`Perfil de ${name} criado.`)).toBeVisible();
};

export const openTasks = async (page) => {
  await nav(page).getByRole('link', { name: 'Tarefas', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tarefas', exact: true })).toBeVisible();
};

/** The tasks of one member on the board of the day. */
export const group = (page, name) => main(page).getByRole('region', { name: `Tarefas de ${name}`, exact: true });
export const openOnes = (page) => main(page).getByRole('region', { name: 'Tarefas livres' });
/** The row of a task in a group, or in the whole board. */
export const row = (scope, title) => scope.getByRole('listitem').filter({ hasText: title });
export const circle = (scope, title) => scope.getByRole('checkbox', { name: new RegExp(`^(Marcar ${title} como feita|Desmarcar ${title})$`) });

/** Taps the circle and waits for the board to show it. */
export const mark = async (scope, title) => {
  await scope.getByRole('checkbox', { name: `Marcar ${title} como feita`, exact: true }).click();
  await expect(scope.getByRole('checkbox', { name: `Desmarcar ${title}`, exact: true })).toBeChecked();
};
export const unmark = async (scope, title) => {
  await scope.getByRole('checkbox', { name: `Desmarcar ${title}`, exact: true }).click();
  await expect(scope.getByRole('checkbox', { name: `Marcar ${title} como feita`, exact: true })).not.toBeChecked();
};

/** Opens the options of a task and gives the sheet back. */
export const options = async (page, scope, title) => {
  await row(scope, title).first().getByRole('button', { name: new RegExp(`^${title}`) }).click();
  await expect(sheet(page, title)).toBeVisible();
  return sheet(page, title);
};
export const choose = async (page, scope, title, option) => {
  const opened = await options(page, scope, title);
  await opened.getByRole('button', { name: option }).click();
};

const shownDay = (page) => main(page).locator('p[aria-live="polite"]').first();
/** Goes from one day to another with "Próximo" and "Anterior". */
export const goTo = async (page, from, to) => {
  const step = to > from ? 1 : -1;
  for (let day = from; day !== to; day = plus(day, step)) {
    await main(page).getByRole('button', { name: step > 0 ? 'Próximo' : 'Anterior', exact: true }).click();
    await expect(shownDay(page)).toContainText(shortDate(plus(day, step)));
  }
};
export const backToToday = async (page) => {
  await main(page).getByRole('button', { name: 'Hoje', exact: true }).click();
  await expect(shownDay(page)).toHaveText(/^Hoje /);
};

/** Types a date: the field opens the calendar and "Digitar" takes dd/mm/aaaa. `null` takes the date out. */
export const setDate = async (page, scope, label, iso) => {
  await scope.getByRole('button', { name: new RegExp(`^(${label})`) }).click();
  const calendar = page.getByRole('dialog', { name: new RegExp(`^(${label})`) });
  if (iso === null) {
    await calendar.getByRole('button', { name: 'Sem data' }).click();
  } else {
    await calendar.getByRole('button', { name: 'Digitar' }).click();
    await calendar.getByRole('textbox').fill(typed(iso));
    await page.keyboard.press('Enter');
  }
  await expect(calendar).toBeHidden();
};

/** Leaves chosen exactly the options of a group of buttons that stay pressed. */
export const press = async (buttons, chosen) => {
  // `all()` does not wait, and the form of a task is read first.
  await expect(buttons.first()).toBeVisible();
  for (const button of await buttons.all()) {
    const name = (await button.getAttribute('aria-label')) ?? (await button.innerText()).trim().split('\n').at(-1);
    if (((await button.getAttribute('aria-pressed')) === 'true') !== chosen.includes(name)) await button.click();
  }
};

/** Fills the task form already open with only what is given. */
export const fillTask = async (page, { title, members, open, rotate, every, unit, weekdays, parts, date, time, repeat, afterDone, rightAway, until, stars = 0, minutes, keep }) => {
  const form = main(page);
  if (title !== undefined) await form.getByLabel('Título', { exact: true }).fill(title);
  if (open) await form.getByRole('button', { name: 'Livre', exact: true }).click();
  if (members) await press(form.getByRole('group', { name: 'Membros' }).getByRole('button'), members);
  if (date !== undefined) await setDate(page, form, 'Data|Começa em', date);
  if (time) await form.getByLabel('Hora').fill(time);
  if (repeat) await tick(form.getByRole('checkbox', { name: 'Repetir' }));
  if (rotate) await form.getByRole('button', { name: 'Revezar', exact: true }).click();
  if (afterDone) await form.getByRole('button', { name: 'Depois de feita', exact: true }).click();
  if (rightAway) await form.getByRole('button', { name: 'Logo em seguida', exact: true }).click();
  if (unit) await form.getByRole('button', { name: unit, exact: true }).click();
  for (let n = 1; n < (every ?? 1); n += 1) await form.getByRole('button', { name: 'Aumentar o intervalo' }).click();
  if (weekdays) await press(form.getByRole('group', { name: 'Dias da semana' }).getByRole('button'), weekdays);
  if (parts) await press(form.getByRole('group', { name: 'Partes do dia' }).getByRole('button'), parts);
  if (until) await setDate(page, form, 'Termina em', until);
  if (stars || minutes) {
    await form.getByRole('button', { name: /^Mais opções/ }).click();
    for (let n = 0; n < stars; n += 1) await form.getByRole('button', { name: 'Mais uma estrela' }).click();
    if (minutes) await form.getByLabel('Duração em minutos').fill(String(minutes));
  }
  if (keep) await tick(form.getByRole('checkbox', { name: /^Guardar na caixa de tarefas/ }));
};

export const save = async (page) => {
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();
};

/** Opens the form of a new "Rotina" or "Tarefa doméstica" from the board. */
export const openNew = async (page, kind) => {
  await page.getByRole('button', { name: 'Adicionar tarefa' }).click();
  await sheet(page, 'Adicionar tarefa').getByRole('link', { name: new RegExp(`^${kind}`) }).click();
  await expect(page.getByRole('heading', { level: 1, name: kind === 'Rotina' ? 'Nova rotina' : 'Nova tarefa doméstica' })).toBeVisible();
};
const create = (kind) => async (page, task) => {
  await openNew(page, kind);
  await fillTask(page, task);
  await save(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Tarefas', exact: true })).toBeVisible();
};
export const newRoutine = create('Rotina');
export const newChore = create('Tarefa doméstica');
