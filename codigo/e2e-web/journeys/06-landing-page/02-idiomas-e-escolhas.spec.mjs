// Journey 02 — Languages, search engines and the visitor who accepts (module 06, landing page). Black box against the
// real dev environment (ADR-0066): browsers in English, Portuguese and French open the landing, the visitor switches
// the language and comes back, a search engine reads the alternates and the sitemap, and a visitor accepts the cookie
// notice. No account is needed; nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-LND-IDIOMA-001 · C01 Páginas nos dois idiomas; C02 Atributo de idioma; C03 Nome e logotipo
//   RF-LND-IDIOMA-002 · C01 Endereço sem idioma, navegador em inglês; C02 Endereço sem idioma, navegador em português;
//                       C03 Escolha anterior; C04 Endereço com idioma explícito; C05 Outro idioma no navegador
//   RF-LND-IDIOMA-003 · C01 Trocar na página de recursos; C02 Nome dos idiomas; C03 Escolha lembrada
//   RF-LND-IDIOMA-004 · C01 Um endereço por idioma; C02 Indicação das versões; C04 Sitemap
//   RF-LND-IDIOMA-006 · C02 Data de vigência
//   RF-LND-LEGAL-001  · C03 Idiomas
//   RF-LND-COOKIES-002 · C03 Aceitar
// The measurement itself (GA4 loading after "Accept", the hits without personal data, the cookies erased when the
// consent is withdrawn) cannot be seen in dev, which has no GA4 measurement id: those cases are in the matrix as not
// covered, with that reason.
import { consentCookie, expect, test } from '../../support/site.mjs';

const PAGES = ['', 'features/', 'privacy/', 'terms/', 'delete-account/'];
const MAIN_DOMAIN = 'https://my-family-pal.com';
const suggestion = (page) => page.getByRole('region', { name: 'Sugestão de idioma' });

test('[RF-LND-IDIOMA-001][RF-LND-IDIOMA-002][RF-LND-IDIOMA-003][RF-LND-IDIOMA-004][RF-LND-IDIOMA-006][RF-LND-LEGAL-001][RF-LND-COOKIES-002] 02 idiomas e escolhas', async ({ browser, site }) => {
  const url = (path) => `${site.baseUrl}${path}`;
  const visitor = async (locale) => {
    const context = await browser.newContext({ locale });
    return { context, page: await context.newPage() };
  };

  await test.step('navegador em inglês: o endereço sem idioma abre em en-US, sem sugestão (IDIOMA-002 C01)', async () => {
    const { context, page } = await visitor('en-US');
    await page.goto(url('/'));
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The family routine, all in one place.');
    await expect(suggestion(page)).toHaveCount(0);
    await test.step('e um endereço pt-BR abre em pt-BR mesmo assim (IDIOMA-002 C04)', async () => {
      await page.goto(url('/pt-br/features/'));
      await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
      await expect(page.getByRole('heading', { level: 2, name: 'Alimentação' })).toBeVisible();
    });
    await context.close();
  });

  await test.step('trocar o idioma nos recursos mantém a seção de alimentação (IDIOMA-003 C01)', async () => {
    const { context, page } = await visitor('en-US');
    await page.goto(url('/features/#nutrition'));
    await expect(page.getByRole('region', { name: 'Meals', exact: true })).toBeInViewport();
    await page.getByRole('contentinfo').getByRole('link', { name: 'Português (Brasil)' }).click();
    await expect(page).toHaveURL(url('/pt-br/features/#nutrition'));
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(page.getByRole('region', { name: 'Alimentação', exact: true })).toBeInViewport();
    await context.close();
  });

  await test.step('navegador em francês: en-US, sem sugestão (IDIOMA-002 C05)', async () => {
    const { context, page } = await visitor('fr-FR');
    await page.goto(url('/'));
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The family routine, all in one place.');
    await expect(suggestion(page)).toHaveCount(0);
    await context.close();
  });

  await test.step('navegador em português, sem escolha anterior', async () => {
    const { context, page } = await visitor('pt-BR');

    await test.step('o endereço sem idioma abre em en-US, sem redirecionar, com a sugestão discreta (IDIOMA-002 C02)', async () => {
      await page.goto(url('/'));
      await expect(page).toHaveURL(url('/'));
      await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
      await expect(suggestion(page)).toContainText('Ver em português?');
      await expect(suggestion(page).getByRole('link', { name: 'Ver em português' })).toHaveAttribute('href', '/pt-br/');
      await suggestion(page).getByRole('button', { name: 'Continuar em inglês' }).click();
      await expect(suggestion(page)).toBeHidden();
      await expect(page).toHaveURL(url('/'));
    });

    await test.step('o rodapé chama cada idioma pelo próprio nome (IDIOMA-003 C02)', async () => {
      const languages = page.getByRole('contentinfo').getByRole('navigation', { name: 'Language' });
      await expect(languages.getByRole('link')).toHaveText(['English (US)', 'Português (Brasil)']);
    });

    await test.step('trocar para português e voltar outro dia: a escolha manual vale (IDIOMA-002 C03, IDIOMA-003 C03)', async () => {
      await page.getByRole('contentinfo').getByRole('link', { name: 'Português (Brasil)' }).click();
      await expect(page).toHaveURL(url('/pt-br/'));
      await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
      const later = await context.newPage();
      await later.goto(url('/'));
      await expect(later).toHaveURL(url('/pt-br/'));
      await expect(later.getByRole('heading', { level: 1 })).toHaveText('A rotina da família, num só lugar.');
      await later.close();
    });
    await context.close();
  });

  await test.step('cada página existe nos dois idiomas, no endereço certo, com o idioma declarado e o mesmo nome e logotipo (IDIOMA-001 C01, C02 e C03, IDIOMA-004 C01)', async () => {
    const { context, page } = await visitor('en-US');
    const logos = new Set();
    for (const path of PAGES) {
      for (const [prefix, lang, home] of [['/', 'en-US', 'My Family Pal, home'], ['/pt-br/', 'pt-BR', 'My Family Pal, início']]) {
        const response = await page.goto(url(`${prefix}${path}`));
        expect(response?.status(), `${prefix}${path}`).toBe(200);
        await expect(page).toHaveURL(url(`${prefix}${path}`));
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        const logo = page.getByRole('banner').getByRole('link', { name: home });
        await expect(logo).toHaveAttribute('href', prefix);
        logos.add(await logo.innerHTML());
      }
    }
    expect(logos.size).toBe(1);
    await context.close();
  });

  await test.step('buscadores: cada página indica as versões en-US, pt-BR e a padrão, com o canônico no domínio principal, e o sitemap lista as duas (IDIOMA-004 C02 e C04)', async () => {
    const { context, page } = await visitor('en-US');
    for (const path of PAGES) {
      for (const prefix of ['/', '/pt-br/']) {
        await page.goto(url(`${prefix}${path}`));
        const alternate = (lang) => page.locator(`link[rel="alternate"][hreflang="${lang}"]`);
        await expect(alternate('en-US')).toHaveAttribute('href', `${MAIN_DOMAIN}/${path}`);
        await expect(alternate('pt-BR')).toHaveAttribute('href', `${MAIN_DOMAIN}/pt-br/${path}`);
        await expect(alternate('x-default')).toHaveAttribute('href', `${MAIN_DOMAIN}/${path}`);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${MAIN_DOMAIN}${prefix}${path}`);
      }
    }
    const sitemap = await (await page.request.get(url('/sitemap.xml'))).text();
    for (const path of PAGES) {
      expect(sitemap).toContain(`<loc>${MAIN_DOMAIN}/${path}</loc>`);
      expect(sitemap).toContain(`hreflang="pt-BR" href="${MAIN_DOMAIN}/pt-br/${path}"`);
    }
    await context.close();
  });

  await test.step('a política existe nos dois idiomas com a mesma versão, e a vigência sai no formato de cada um (LEGAL-001 C03, IDIOMA-006 C02)', async () => {
    const { context, page } = await visitor('en-US');
    await page.goto(url('/privacy/'));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy Policy');
    const en = await page.getByText(/^Version \d+\.\d+/).innerText();
    const enSections = await page.getByRole('navigation', { name: /on this page/i }).getByRole('link').count();
    await page.goto(url('/pt-br/privacy/'));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Política de privacidade');
    const pt = await page.getByText(/^Versão \d+\.\d+/).innerText();
    const ptSections = await page.getByRole('navigation', { name: 'Nesta página' }).getByRole('link').count();
    expect(en.match(/\d+\.\d+/)?.[0]).toBe(pt.match(/\d+\.\d+/)?.[0]);
    expect(enSections).toBe(ptSections);
    const [, month, day, year] = en.match(/([A-Z][a-z]+) (\d{1,2}), (\d{4})/) ?? [];
    expect(month, en).toBeTruthy();
    const months = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    const index = new Date(`${month} 1, 2000`).getMonth();
    expect(pt).toContain(`${day} de ${months[index]} de ${year}`);
    await context.close();
  });

  await test.step('aceitar: o aviso fecha e a escolha fica guardada como aceite (COOKIES-002 C03)', async () => {
    const { context, page } = await visitor('pt-BR');
    await page.goto(url('/pt-br/'));
    const notice = page.getByRole('region', { name: 'Consentimento de cookies' });
    await notice.getByRole('button', { name: 'Aceitar', exact: true }).click();
    await expect(notice).toBeHidden();
    expect(await consentCookie(context)).toContain('accepted');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(notice).toBeHidden();
    await context.close();
  });
});
