// Journey 07 — Who may open the assistant, choosing with a button and rating an answer (module 04). Black box against the
// real dev environment (ADR-0066), with the real model: Ana has two dependents called Pedro. What the model writes is never
// compared: only what the system draws and what the page sends. Three requests to the model.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-IA-CONVERSA-001 · C02 Sem sessão ou sem família
//   RF-IA-CONVERSA-004 · C03 Escolha por botão
//   RF-IA-CONVERSA-011 · C02 Consultando e salvando
//   RF-IA-CONVERSA-015 · C05 Aparelho sem transcrição local (the browser of the journeys does not recognize speech itself)
//   RF-IA-CONVERSA-017 · C01 Avaliar; C02 Não ajudou; C03 Sem enviar a conversa (what leaves the page); C04 Trocar ou retirar;
//                        C05 Sem obrigação
import { ANSWER, SETTLED, addDependent, answered, ask, button, chat, field, newConversation, openAssistant, reopenConversation, seen } from '../../support/assistant.mjs';
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const WEIGHT = 'Registra meu peso de hoje: 82 quilos';
const WHICH = 'Qual foi o último peso registrado do Pedro?';
const PEDROS = ['Pedro Alves · Dependente', 'Pedro Souza · Dependente'];

const rating = (page) => chat(page).getByRole('group', { name: 'Avaliar esta resposta' });
const helped = (page) => rating(page).getByRole('button', { name: 'Ajudou', exact: true });
const notHelped = (page) => rating(page).getByRole('button', { name: 'Não ajudou', exact: true });
const thanks = (page) => chat(page).getByText('Obrigado pelo retorno.');
const reasons = (page) => chat(page).getByRole('region', { name: 'O que aconteceu?' });

const SEND = /\/agent\/v1\/commands\/SendMessage$/;
/** The options the service offered in an answer, as it sent them: a stream of events, one JSON in each `data:` line. */
const offeredIn = async (response) => {
  const found = [];
  const look = (value) => {
    if (!value || typeof value !== 'object') return;
    if (typeof value.optionId === 'string' && typeof value.label === 'string') found.push(value);
    Object.values(value).forEach(look);
  };
  for (const line of (await response.text()).split('\n')) if (line.startsWith('data:')) look(JSON.parse(line.slice(5)));
  return found;
};

/** What the page sends with a rating, and that the service took it. Watched from outside (no interception). */
const sentWith = async (page, act) => {
  const answer = page.waitForResponse((response) => /\/agent\/v1\/commands\/RateAssistantMessage$/.test(response.url()));
  await act();
  const response = await answer;
  expect(response.ok()).toBe(true);
  return response.request().postDataJSON();
};

test('[RF-IA-CONVERSA-001][RF-IA-CONVERSA-004][RF-IA-CONVERSA-011][RF-IA-CONVERSA-015][RF-IA-CONVERSA-017] 07 escolher e avaliar', async ({ page, env, accounts }) => {
  test.setTimeout(480_000);
  page.setDefaultTimeout(30_000);
  const ana = await accounts.create('Ana Teste');

  await test.step('sem sessão, o endereço do assistente leva à entrada; sem família, ao começo da conta (CONVERSA-001 C02)', async () => {
    await page.goto(`${env.appUrl}assistant`);
    await expect(button(page, 'Continuar com Google')).toBeVisible();
    await expect(field(page)).toHaveCount(0);
    await openSignIn(page, env);
    await signInWithPassword(page, ana);
    await button(page, 'Aceitar e criar conta').click();
    await expect(button(page, 'Criar família')).toBeVisible();
    await page.goto(`${env.appUrl}assistant`);
    await expect(button(page, 'Criar família')).toBeVisible();
    await expect(field(page)).toHaveCount(0);
  });

  await test.step('com a família, o assistente abre; este navegador não transcreve a fala, e o microfone não aparece (CONVERSA-001 C02, CONVERSA-015 C05)', async () => {
    await button(page, 'Criar família').click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    for (const name of ['Pedro Alves', 'Pedro Souza']) await addDependent(page, name);
    await openAssistant(page);
    await expect(field(page)).toBeEnabled();
    // The button of the photo comes with the answer of the service: by then the one of the voice would be there too.
    await expect(button(page, 'Anexar foto')).toBeVisible();
    await expect(button(page, 'Ditar')).toHaveCount(0);
  });

  await test.step('registrar o peso mostra "Salvando…" enquanto o assistente age (CONVERSA-011 C02)', async () => {
    // Watched from before the touch: the status goes away as soon as the action ends.
    const saving = seen(page, 'Salvando…');
    await ask(page, WEIGHT);
    await saving;
    await expect(rating(page)).toHaveCount(0);
    await answered(page);
    await expect(chat(page).getByText('Salvando…')).toHaveCount(0);
  });

  await test.step('"Ajudou" fica marcada e agradece; tocar de novo a retira (CONVERSA-017 C01 e C04)', async () => {
    await expect(helped(page)).toHaveAttribute('aria-pressed', 'false');
    await expect(notHelped(page)).toHaveAttribute('aria-pressed', 'false');
    expect(await sentWith(page, () => helped(page).click())).toMatchObject({ rating: 'helped' });
    await expect(helped(page)).toHaveAttribute('aria-pressed', 'true');
    await expect(thanks(page)).toBeVisible();
    expect(await sentWith(page, () => helped(page).click())).not.toHaveProperty('rating');
    await expect(helped(page)).toHaveAttribute('aria-pressed', 'false');
    await expect(thanks(page)).toHaveCount(0);
  });

  await test.step('"Não ajudou" oferece os quatro motivos e a opção de enviar a conversa, desmarcada; sem marcá-la, só a nota e o motivo saem da página (CONVERSA-017 C02 e C03)', async () => {
    // The touch already sends the rating, alone; the reason follows with "Enviar".
    const alone = await sentWith(page, () => notHelped(page).click());
    expect(alone).toMatchObject({ rating: 'not_helped' });
    expect(alone).not.toHaveProperty('reason');
    for (const reason of ['Não entendeu o pedido', 'Informação errada', 'Fez algo que não pedi', 'Outro']) await expect(button(reasons(page), reason)).toBeVisible();
    await expect(reasons(page).getByRole('checkbox', { name: 'Enviar esta conversa para a equipe analisar' })).not.toBeChecked();
    await button(reasons(page), 'Informação errada').click();
    const sent = await sentWith(page, () => button(reasons(page), 'Enviar').click());
    expect(sent).toMatchObject({ rating: 'not_helped', reason: 'wrong_information', shareConversation: false });
    // Nothing else goes: neither the request nor the answer.
    expect(Object.keys(sent).sort()).toEqual(['conversationId', 'messageId', 'rating', 'reason', 'shareConversation']);
    await expect(thanks(page)).toBeVisible();
    await expect(reasons(page)).toHaveCount(0);
  });

  await test.step('a avaliação ficou guardada: está lá ao reabrir a conversa (CONVERSA-017 C01 e C02)', async () => {
    await reopenConversation(page, /Registra meu peso/);
    await expect(notHelped(page)).toHaveAttribute('aria-pressed', 'true', SETTLED);
    await expect(helped(page)).toHaveAttribute('aria-pressed', 'false');
  });

  let options;
  let reading;
  await test.step('com dois Pedros, a pergunta traz um botão para cada um, com o nome e o papel (CONVERSA-004 C03)', async () => {
    await newConversation(page);
    // Looked for from here to the last answer: a reading that ends at once comes and goes without a frame of its own.
    reading = seen(page, 'Consultando seus dados…');
    const asked = page.waitForResponse(SEND);
    await ask(page, WHICH);
    for (const pedro of PEDROS) await expect(button(chat(page), pedro)).toBeVisible(ANSWER);
    await answered(page);
    options = await offeredIn(await asked);
  });

  await test.step('o toque em um deles continua o pedido com ele: a resposta vem, e "Consultando seus dados…" apareceu no caminho, sem exigir avaliação (CONVERSA-004 C03, CONVERSA-011 C02, CONVERSA-017 C05)', async () => {
    const chosen = page.waitForRequest(SEND);
    await button(chat(page), PEDROS[0]).click();
    // The request goes on with the member of the button: the option it sends is the one the service offered with that name.
    const { choice } = (await chosen).postDataJSON();
    expect(options.find(({ optionId }) => optionId === choice.optionId)?.label).toBe(PEDROS[0]);
    await answered(page);
    await reading;
    await expect(rating(page)).toBeVisible();
    for (const pedro of PEDROS) await expect(button(chat(page), pedro)).toBeDisabled();
    // Nothing was rated, and the field takes the next request all the same.
    await expect(reasons(page)).toHaveCount(0);
    await field(page).fill('Outro pedido');
    await expect(button(page, 'Enviar')).toBeEnabled();
  });
});
