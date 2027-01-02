// Journey 03 — The legal pages of the landing opened from the web-app (module 06, landing page). Black box against the
// real dev environment (ADR-0066): an empty test account reaches the terms of the first access and opens the public
// Terms of use that the landing publishes in the same environment. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-LND-LEGAL-002 · C02 Link do aceite no primeiro acesso
//   RF-LND-LEGAL-003 · C02 Mesma versão nos canais
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

test('[RF-LND-LEGAL-002][RF-LND-LEGAL-003] 03 termos a partir do app', async ({ page, context, env, accounts }) => {
  const origin = new URL(env.baseUrl).origin;

  await test.step('pré-voo: conta de teste vazia; entra e para no aceite dos termos', async () => {
    const account = await accounts.create('Rui Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await expect(page.getByRole('heading', { name: 'Antes de começar' })).toBeVisible();
  });

  for (const [name, path, heading] of [
    ['Termos de Uso', 'terms', 'Termos de uso'],
    ['Política de Privacidade', 'privacy', 'Política de privacidade'],
  ]) {
    await test.step(`${name}: o aceite abre a página pública do mesmo ambiente, que mostra como vigente a versão pedida (LEGAL-002 C02, LEGAL-003 C02)`, async () => {
      const link = page.getByRole('link', { name: new RegExp(name) });
      const asked = (await link.innerText()).match(/Versão (\d+(?:\.\d+)*)/)?.[1];
      expect(asked, 'the acceptance says which version it asks for').toBeTruthy();
      const [opened] = await Promise.all([context.waitForEvent('page'), link.click()]);
      await opened.waitForLoadState();
      await expect(opened).toHaveURL(new RegExp(`^${origin}/(pt-br/)?${path}/`));
      await expect(opened.getByRole('heading', { level: 1 })).toHaveText(heading);
      const current = (await opened.getByText(/^Versão \d+.*Vigente desde /).innerText()).match(/^Versão (\d+(?:\.\d+)*)/)?.[1];
      expect(current).toBe(asked);
      await opened.close();
    });
  }
});
