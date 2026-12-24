// Journey 02 — Managing the family (module 01, identity and family). Black box against the real dev environment
// (ADR-0066): one empty test account creates its family and manages it alone. Nothing is mocked or intercepted.
// What needs a second adult (roles, removing an adult, the member view) is in journey 03, with two accounts.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-IDF-FAMILIA-002 · C01 Lista vista por um administrador; C03 Abrir um membro
//   RF-IDF-FAMILIA-003 · C01 Renomear
//   RF-IDF-FAMILIA-006 · C02 Não remove a si mesmo
//   RF-IDF-FAMILIA-007 · C01 Remover dependente
//   RF-IDF-MEMBRO-001  · C01 Adicionar dependente; C02 Aviso ao marcar "É dependente"
//   RF-IDF-MEMBRO-002  · C01 Conteúdo do perfil
//   RF-IDF-MEMBRO-008  · C02 Usuário abre o próprio perfil
//   RF-IDF-MEMBRO-009  · C01 Adulto edita o próprio nome
// After each change the screen the person came from shows it at once and keeps it while the projection catches up, and
// the reads wait for the version the command wrote (ADR-0078, RN-APP-DADOS-008).
// Also walks, outside the matrix of the web: RF-IDF-MEMBRO-004 (profile without an account) and the dependent's name.
import { expect, openSignIn, signInWithPassword, stays, test, watchVersions } from '../../support/journey.mjs';

const NAME = 'Lia Teste';
const NEW_NAME = 'Lia Souza';
const FAMILY = 'Casa Teste';
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const familyTab = (page) => page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Família' });
/** Rows of the member list: each one is a link whose text carries the description of the member. */
const members = (page) => page.getByRole('link', { name: /Conta Google ·|Menor de idade|Convite/ });

test('[RF-IDF-FAMILIA-002][RF-IDF-FAMILIA-003][RF-IDF-FAMILIA-006][RF-IDF-FAMILIA-007][RF-IDF-MEMBRO-001][RF-IDF-MEMBRO-002][RF-IDF-MEMBRO-004][RF-IDF-MEMBRO-008][RF-IDF-MEMBRO-009] 02 administrar a família', async ({ page, env, accounts, browser }) => {
  const versions = watchVersions(page, 'family');
  const account = await test.step('pré-voo: conta de teste vazia; entra, aceita os termos e cria a família', async () => {
    const created = await accounts.create(NAME);
    await openSignIn(page, env);
    await signInWithPassword(page, created);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    return created;
  });

  await test.step('tela Família vista pelo administrador: orientação, a própria linha primeiro e "Adicionar membro"', async () => {
    await familyTab(page).click();
    await expect(page.getByRole('heading', { name: 'Família', level: 1 })).toBeVisible();
    await expect(page.getByText('Você gerencia todos os perfis da família. Dependentes não precisam de conta Google.')).toBeVisible();
    await expect(members(page)).toHaveCount(1);
    const own = members(page).first();
    await expect(own).toContainText(`${NAME} (você)`);
    await expect(own).toContainText('Conta Google · Administrador');
    await expect(own).toContainText('Ativo');
    await expect(page.getByRole('link', { name: 'Adicionar membro' })).toBeVisible();
  });

  await test.step('renomear a família: o novo nome aparece na tela', async () => {
    await page.getByRole('button', { name: 'Renomear a família' }).click();
    await expect(dialog(page).getByText('Aparece para todos os membros e nos próximos convites.')).toBeVisible();
    await dialog(page).getByRole('textbox', { name: 'Nome' }).fill(FAMILY);
    await dialog(page).getByRole('button', { name: 'Salvar' }).click();
    await expect(dialog(page)).toBeHidden();
    await expect(page.getByText(FAMILY).first()).toBeVisible();
    await expect(page.getByText('Família de Lia')).toHaveCount(0);
    await stays(page, (timeout) => expect(page.getByText('Família de Lia')).toHaveCount(0, { timeout }));
    await versions.caughtUp('RenameFamily');
    await expect(page.getByText(FAMILY).first()).toBeVisible();
  });

  await test.step('adicionar membro: marcar "É dependente" mostra o aviso de dados e troca o convite por "Adicionar à família"', async () => {
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await expect(page.getByRole('heading', { name: 'Adicionar membro' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Compartilhar convite' })).toBeDisabled();
    await page.getByLabel('Nome', { exact: true }).fill('Bia');
    await page.getByRole('checkbox', { name: /É dependente/ }).check();
    await expect(page.getByText('Não precisa de conta Google nem de convite.', { exact: false })).toBeVisible();
    const warning = page.getByText('Você é responsável pelo perfil e pelos dados deste dependente.', { exact: false });
    await expect(warning).toBeVisible();
    await expect(warning.getByRole('link', { name: 'Política de privacidade' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Compartilhar convite' })).toHaveCount(0);
  });

  await test.step('adicionar dependente: o perfil nasce na hora, sem convite, e abre; a lista mostra o selo "Dependente"', async () => {
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page.getByText('Perfil de Bia criado.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Bia', level: 2 })).toBeVisible();
    await expect(members(page)).toHaveCount(2);
    // The person comes first, the dependent after.
    await expect(members(page).first()).toContainText(`${NAME} (você)`);
    const row = members(page).nth(1);
    await expect(row).toContainText('Bia');
    await expect(row).toContainText('Menor de idade · gerenciado por você');
    await expect(row).toContainText('Dependente');
    // The list she came from keeps Bia while the projection catches up.
    await stays(page, (timeout) => expect(members(page)).toHaveCount(2, { timeout }));
    await versions.caughtUp('AddDependent');
    await expect(members(page).nth(1)).toContainText('Bia');
  });

  await test.step('perfil do dependente: "Você controla tudo", atalhos, conta opcional sem vínculo e as ações', async () => {
    await expect(page.getByRole('heading', { name: 'Você controla tudo' })).toBeVisible();
    await expect(page.getByText('Metas de macros, cardápio, treinos, objetivos e registros de progresso de Bia são editados por você', { exact: false })).toBeVisible();
    for (const shortcut of ['Metas diárias de macros', 'Objetivos e progresso', 'Treinos']) {
      await expect(page.getByRole('link', { name: shortcut, exact: true })).toBeVisible();
    }
    await expect(page.getByText('Sem conta (opcional)')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Compartilhar convite de vínculo' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Editar nome' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Remover da família' })).toBeVisible();
    // A dependent is never promoted, and converting asks for a linked account first.
    await expect(page.getByRole('button', { name: 'Tornar administrador' })).toHaveCount(0);
    await expect(page.getByText('Para converter em perfil adulto, vincule uma conta Google antes.')).toBeVisible();
  });

  await test.step('editar o nome do dependente: o novo nome vale no perfil e na lista', async () => {
    await page.getByRole('button', { name: 'Editar nome' }).click();
    await dialog(page).getByRole('textbox', { name: 'Nome' }).fill('Bia Maria');
    await dialog(page).getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('heading', { name: 'Bia Maria', level: 2 })).toBeVisible();
    await expect(members(page).nth(1)).toContainText('Bia Maria');
    await stays(page, (timeout) => expect(members(page).nth(1)).toContainText('Bia Maria', { timeout }));
    await versions.caughtUp('UpdateMemberProfile');
    await expect(members(page).nth(1)).toContainText('Bia Maria');
  });

  await test.step('abrir um membro pela lista: o próprio perfil tem nome, e-mail, papel e as ações; não tem "Remover"', async () => {
    await members(page).first().click();
    await expect(page.getByRole('heading', { name: 'Seu perfil' })).toBeVisible();
    await expect(page.getByText(account.email)).toBeVisible();
    await expect(page.getByText('Administrador', { exact: true })).toBeVisible();
    for (const action of ['Editar nome', 'Sair da família', 'Sair da conta', 'Excluir conta']) {
      await expect(page.getByRole('button', { name: action, exact: true })).toBeVisible();
    }
    await expect(page.getByRole('button', { name: 'Remover da família' })).toHaveCount(0);
    // With a dependent in the family the person is still the only adult.
    await expect(page.getByText('Você é o único adulto da família. Se sair, a família é excluída.')).toBeVisible();
  });

  await test.step('editar o próprio nome: o novo nome aparece na lista da família', async () => {
    await page.getByRole('button', { name: 'Editar nome' }).click();
    await expect(dialog(page).getByText('Aparece para toda a família. Até 60 caracteres.')).toBeVisible();
    await dialog(page).getByRole('textbox', { name: 'Nome' }).fill(NEW_NAME);
    await dialog(page).getByRole('button', { name: 'Salvar' }).click();
    await expect(dialog(page)).toBeHidden();
    await expect(members(page).first()).toContainText(`${NEW_NAME} (você)`);
    await expect(page.getByText(`${NAME} (você)`)).toHaveCount(0);
  });

  await test.step('outro navegador, mesma conta: o servidor guardou o nome da família, o da pessoa e o dependente', async () => {
    const other = await browser.newContext({ locale: 'pt-BR' });
    try {
      const second = await other.newPage();
      await openSignIn(second, env);
      await signInWithPassword(second, account);
      await familyTab(second).click();
      await expect(second.getByText(FAMILY).first()).toBeVisible();
      await expect(members(second)).toHaveCount(2);
      await expect(members(second).first()).toContainText(`${NEW_NAME} (você)`);
      await expect(members(second).nth(1)).toContainText('Bia Maria');
    } finally {
      await other.close();
    }
  });

  await test.step('remover o dependente: confirmação reforçada; o perfil sai da lista', async () => {
    await members(page).nth(1).click();
    await page.getByRole('button', { name: 'Remover da família' }).click();
    await expect(dialog(page).getByText('Remover Bia Maria e excluir o perfil?')).toBeVisible();
    await expect(dialog(page).getByText('Metas, objetivos, progresso e treinos de Bia Maria serão apagados.')).toBeVisible();
    await expect(dialog(page).getByText('Não dá para desfazer.')).toBeVisible();
    // Cancel keeps the profile.
    await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
    await expect(members(page)).toHaveCount(2);
    await page.getByRole('button', { name: 'Remover da família' }).click();
    await dialog(page).getByRole('button', { name: 'Remover e excluir' }).click();
    await expect(page.getByText('Perfil de Bia Maria removido.')).toBeVisible();
    await expect(members(page)).toHaveCount(1);
    await expect(page.getByText('Bia Maria')).toHaveCount(0);
    await stays(page, (timeout) => expect(members(page)).toHaveCount(1, { timeout }));
    await versions.caughtUp('RemoveMember');
    await expect(members(page)).toHaveCount(1);
  });
  // Cleanup: the `accounts` fixture deletes the test account by the API, pass or fail (RF-IDF-TESTE-004).
});
