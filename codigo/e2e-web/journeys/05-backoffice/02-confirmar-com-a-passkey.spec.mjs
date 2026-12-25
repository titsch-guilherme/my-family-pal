// Journey: only a passkey confirms an action that cannot be undone or that gives access to the dashboard. Who came in with
// the reserve is asked for it, and the action ends by itself when they come back.
import { expect, givePasskeyDevice, test } from '../../support/admin-journey.mjs';
import { answerWithPasskey, firstAccess, signInWithCode, signInWithPasskey } from '../../support/managed-login.mjs';

const menu = (page) => page.getByRole('navigation', { name: 'Navegação do backoffice' });

test('[RF-BKO-ACESSO-001][RF-BKO-ACESSO-004][RF-BKO-ACESSO-006] 02 confirmar com a passkey', async ({ page, env, operators }) => {
  const bia = await operators.create('Bia Teste', ['support']);
  const invited = await operators.create('Rafa Teste', ['platform-admin']);
  const device = await givePasskeyDevice(page);
  const rowOfBia = page.getByRole('row').filter({ hasText: bia.email });

  const signOut = async () => {
    await menu(page).getByRole('button', { name: 'Sair' }).click();
    await expect(page.getByRole('button', { name: 'Entrar com passkey' })).toBeVisible();
  };
  const confirm = async (action) => {
    const dialog = page.getByRole('dialog').or(page.getByRole('alertdialog'));
    await dialog.getByLabel('Motivo', { exact: true }).fill('Jornada E2E');
    await dialog.getByRole('button', { name: action, exact: true }).click();
  };

  const rafa = await firstAccess(page, env, invited);

  await test.step('RF-BKO-ACESSO-001 C01: sai e entra só com a passkey', async () => {
    expect(await device.passkeys()).toBe(1);
    await signOut();
    await signInWithPasskey(page, env, rafa);
  });

  await test.step('RF-BKO-ACESSO-004 C02 Reautenticação recente: a ação vai direto, sem pedir a passkey de novo', async () => {
    await menu(page).getByRole('link', { name: 'Operadores' }).click();
    await rowOfBia.getByRole('button', { name: 'Mudar papel: Bia Teste' }).click();
    await page.getByRole('dialog').getByRole('checkbox', { name: 'Leitura' }).click();
    await confirm('Confirmar');
    await expect(rowOfBia).toContainText('Leitura');
  });

  await test.step('RF-BKO-ACESSO-006 C03 (RN-BKO-ACESSO-005): quem entrou com a reserva confirma com a passkey, e a ação termina na volta', async () => {
    await signOut();
    await signInWithCode(page, env, rafa);
    await menu(page).getByRole('link', { name: 'Operadores' }).click();
    await rowOfBia.getByRole('button', { name: 'Desativar: Bia Teste' }).click();
    await confirm('Desativar');
    await answerWithPasskey(page, env, rafa);
    await expect(rowOfBia).toContainText('Desativado');
  });
});
