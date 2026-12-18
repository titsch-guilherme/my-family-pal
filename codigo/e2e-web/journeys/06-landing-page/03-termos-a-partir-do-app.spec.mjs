// Journey 03 — The legal pages of the landing opened from the web-app (module 06, landing page). Black box against the
// real dev environment (ADR-0066): an empty test account reaches the terms of the first access and opens the public
// Terms of use that the landing publishes in the same environment. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-LND-LEGAL-002 · C02 Link do aceite no primeiro acesso
// RF-LND-LEGAL-003 C02 (the same version in every channel) stays to cover: the acceptance screen of the web-app does
// not show which version it asks for, so the journey has nothing to compare with the public page.
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

test('[RF-LND-LEGAL-002] 03 termos a partir do app', async ({ page, context, env, accounts }) => {
  const origin = new URL(env.baseUrl).origin;

  await test.step('pré-voo: conta de teste vazia; entra e para no aceite dos termos', async () => {
    const account = await accounts.create('Rui Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await expect(page.getByRole('heading', { name: 'Antes de começar' })).toBeVisible();
  });

  await test.step('Termos de uso do aceite abrem a página pública do mesmo ambiente (LEGAL-002 C02)', async () => {
    const link = page.getByRole('link', { name: /Termos de Uso/ });
    const [opened] = await Promise.all([context.waitForEvent('page').catch(() => null), link.click()]);
    const target = opened ?? page;
    await target.waitForLoadState();
    await expect(target).toHaveURL(new RegExp(`^${origin}/(pt-br/)?terms/`));
    await expect(target.getByRole('heading', { level: 1 })).toHaveText(/Termos de uso|Terms of Use/i);
    await expect(target.getByText(/^(Versão|Version) \d+\.\d+/)).toBeVisible();
  });
});
