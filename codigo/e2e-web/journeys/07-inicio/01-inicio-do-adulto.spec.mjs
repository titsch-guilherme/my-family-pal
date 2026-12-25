// Journey 01 — The Home of a new family (module 07). Black box against the real dev environment (ADR-0066): an empty test
// account creates its family and reads its Home: the date, the profile, the widget panel with nothing in it yet, the
// guide per module and where a step and the empty widgets lead. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-INI-RESUMO-001 · C07 Data por extenso no idioma do app; C08 Avatar leva ao próprio perfil
//   RF-INI-RESUMO-005 · C01 Abrir o assistente pelo Início
//   RF-INI-RESUMO-006 · C01 Módulos futuros não aparecem
//   RF-INI-ATALHO-001 · C03 Sem atalhos
//   RF-INI-ATALHO-003 · C02 Cinco destinos ou menos
//   RF-INI-PAINEL-003 · C03 Semana sem cardápio
//   RF-INI-PAINEL-004 · C03 Ninguém tem plano
//   RF-INI-PAINEL-009 · C01 Tudo vazio na família nova
//   RF-INI-PASSOS-004 · C01 Um guia por módulo na família nova; C04 Cada passo leva à tela certa
// The journey sends nothing to the assistant: it only opens it (RN-INI-RESUMO-005).
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const guide = (page) => page.getByRole('region', { name: /^Prepare / });
const widget = (page, name) => main(page).getByRole('link', { name });
const SETTLED = { timeout: 20_000 };

const openHome = async (page) => {
  await nav(page).getByRole('link', { name: 'Início' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /, Marina$/ })).toBeVisible();
};

test('[RF-INI-RESUMO-001][RF-INI-RESUMO-005][RF-INI-RESUMO-006][RF-INI-ATALHO-001][RF-INI-ATALHO-003][RF-INI-PAINEL-003][RF-INI-PAINEL-004][RF-INI-PAINEL-009][RF-INI-PASSOS-004] 01 início da família nova', async ({ page, env, accounts }) => {
  test.setTimeout(240_000);

  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos e cria a família', async () => {
    const account = await accounts.create('Marina Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    // Without a reload the nutrition screens ask with an empty family (DIV-186); no case counted here is that scenario.
    await page.reload();
    await openHome(page);
  });

  await test.step('data por extenso em pt-BR; sem atalhos nem módulos futuros (RESUMO-001 C07, RESUMO-006 C01, ATALHO-001 C03, ATALHO-003 C02)', async () => {
    const today = await page.evaluate(() => new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }));
    await expect(main(page).getByText(today[0].toUpperCase() + today.slice(1), { exact: true })).toBeVisible();
    await expect(nav(page).getByRole('link')).toHaveText(['Início', 'Alimentação', 'Saúde', 'Assistente', 'Família']);
    await expect(main(page).getByRole('region', { name: /Atalhos/ })).toHaveCount(0);
    await expect(main(page)).not.toContainText(/Calendário|Tarefas/);
  });

  await test.step('cada widget vazio, com a ação do primeiro passo, e o guia acima deles (PAINEL-009 C01, PAINEL-003 C03, PAINEL-004 C03)', async () => {
    const diary = main(page).getByRole('region', { name: 'Diário da família' });
    await expect(diary).toContainText('Registre a primeira refeição', SETTLED);
    await expect(diary.getByRole('link', { name: 'Registrar refeição' })).toBeVisible();
    const empty = [
      widget(page, 'Cardápio de hoje, Sem cardápio esta semana, Gerar cardápio'),
      widget(page, 'Treino de hoje, Nenhum plano de treino, Criar plano'),
      widget(page, 'Cardápio da semana, Sem cardápio esta semana, Gerar cardápio'),
    ];
    for (const card of [diary, ...empty]) {
      await expect(card).toBeVisible(SETTLED);
      // The brand art is decoration (aria-hidden): only its drawing can be found.
      await expect(card.locator('svg.mfp-widget__art')).toBeVisible();
    }
    for (const name of [/^Dia completo, 0 de \d, /, /^Sequência, 0 dias, Complete o primeiro dia$/, 'Semana de treinos, Nenhum treino nesta semana', 'Objetivos, Nenhum objetivo, Criar objetivo']) {
      await expect(widget(page, name)).toBeVisible();
    }
    await expect(guide(page)).toBeVisible();
    const top = async (locator) => (await locator.boundingBox()).y;
    expect(await top(guide(page))).toBeLessThan(await top(diary));
  });

  await test.step('as abas do guia e os passos de Família; "Criar" em "Criar um objetivo" abre a criação de objetivo em Saúde (PASSOS-004 C01, C04)', async () => {
    const tabs = guide(page).getByRole('tablist', { name: 'Primeiros passos' }).getByRole('tab');
    await expect(tabs).toHaveText(['Família', 'Alimentação', 'Saúde']);
    await expect(guide(page)).toContainText('Adicionar membros');
    await expect(guide(page)).toContainText('0 de 1 membro');
    await expect(guide(page)).toContainText('Falar com o assistente');
    await expect(guide(page)).toContainText('0 de 2 passos feitos');
    await guide(page).getByRole('tab', { name: 'Saúde' }).click();
    await expect(page.getByRole('region', { name: 'Prepare os treinos e objetivos' })).toContainText('0 de 4 passos feitos');
    await guide(page).getByRole('link', { name: 'Criar: Criar um objetivo' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Novo objetivo' })).toBeVisible();
    await expect(nav(page).getByRole('link', { name: 'Saúde' })).toHaveAttribute('aria-current', 'page');
    await openHome(page);
  });

  await test.step('o avatar abre o próprio perfil em Família (RESUMO-001 C08)', async () => {
    await main(page).getByRole('link', { name: 'Seu perfil' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Família' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Seu perfil' })).toBeVisible();
  });

  await test.step('"Peça algo ao assistente…" abre o Assistente com o foco no campo, sem enviar nada (RESUMO-005 C01)', async () => {
    await openHome(page);
    await main(page).getByRole('link', { name: 'Peça algo ao assistente…' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Assistente' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Mensagem para o assistente' })).toBeFocused();
    await expect(page.getByText('Como posso ajudar hoje?')).toBeVisible();
    await expect(nav(page).getByRole('link', { name: 'Assistente' })).toHaveAttribute('aria-current', 'page');
  });

  await test.step('"Gerar cardápio" do widget vazio abre o Cardápio em Alimentação', async () => {
    await openHome(page);
    await widget(page, /^Cardápio de hoje, /).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
    await expect(nav(page).getByRole('link', { name: 'Alimentação' })).toHaveAttribute('aria-current', 'page');
  });
});
