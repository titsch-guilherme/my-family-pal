// Journey 01 — A visitor reads the landing in Portuguese (module 06, landing page). Black box against the real dev
// environment (ADR-0066): a new browser in pt-BR opens the home page, answers the cookie notice, reads every section,
// joins the waitlist, opens the features, the legal pages, the 404 and the reserved addresses, and goes to the web-app.
// No account is needed: the landing is public. Nothing is mocked or intercepted; requests are only watched.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-LND-COOKIES-001 · C01 Primeira visita; C02 Aviso não bloqueia a página; C03 Visita com escolha já feita
//   RF-LND-COOKIES-002 · C01 Opções do aviso; C02 Recusar; C04 Fechar sem escolher
//   RF-LND-COOKIES-003 · C01 Antes da escolha
//   RF-LND-COOKIES-004 · C01 Abrir as preferências
//   RF-LND-COOKIES-005 · C01 Escolha lembrada; C03 Mesma escolha no web-app
//   RF-LND-INICIO-001  · C01 Itens do cabeçalho; C02 Logotipo leva à página inicial; C03 Entrar leva ao web-app; C04 Entrar no ambiente dev;
//                        C05 Atalho de seção; C06 Tela pequena
//   RF-LND-INICIO-002  · C01 Conteúdo do hero; C02 Ação primária
//   RF-LND-INICIO-004  · C01 Os três passos
//   RF-LND-INICIO-005  · C01 Cartões dos módulos; C02 Saiba mais
//   RF-LND-INICIO-006  · C01 Conteúdo da seção
//   RF-LND-INICIO-007  · C01 Conteúdo da seção
//   RF-LND-INICIO-008  · C01 Lista de módulos futuros; C03 Sem promessa
//   RF-LND-INICIO-009  · C01 Perguntas e respostas; C03 Conteúdo indexável
//   RF-LND-INICIO-011  · C01 Itens do rodapé; C02 Contato; C03 Links legais
//   RF-LND-ESPERA-001  · C02 Entrar continua disponível
//   RF-LND-ESPERA-002  · C01 Inscrição enviada; C02 E-mail inválido; C03 E-mail já inscrito; C05 Funciona sem
//                        consentimento de cookies
//   RF-LND-ESPERA-003  · C01 Texto junto ao campo; C02 Público adulto
//   RF-LND-RECURSOS-001 · C01 Estrutura da página; C02 Chegada por âncora; C03 Funcionalidade não lançada
//   RF-LND-RECURSOS-002 · C01 Conteúdo da seção
//   RF-LND-RECURSOS-003 · C01 Conteúdo da seção
//   RF-LND-RECURSOS-004 · C01 Conteúdo da seção
//   RF-LND-RECURSOS-005 · C01 Conteúdo da seção
//   RF-LND-LEGAL-001   · C01 Página pública; C02 Seção sobre dependentes; C04 Mesmo comportamento em todos os
//                        ambientes; C05 Texto provisório identificado
//   RF-LND-LEGAL-002   · C01 Página pública
//   RF-LND-LEGAL-003   · C01 Versão visível
//   RF-LND-LEGAL-004   · C01 Conteúdo da página; C02 Excluir pelo navegador; C03 A página não exclui nada; C04 Perfil de
//                        dependente; C05 Sem acesso à conta
//   RF-LND-IDIOMA-004  · C03 Endereços que não têm idioma
//   RF-LND-IDIOMA-005  · C01 Usar no navegador em pt-BR
//   RF-LND-INEXISTENTE-001 · C01 Endereço inexistente; C02 Idioma do 404; C03 Não indexar
//   RF-LND-INEXISTENTE-002 · C01 Link de convite; C02 Endereço do app
// What the published landing does not do as the scenario says stays out of this list and goes to the coverage matrix
// as still to cover, with the reason there.
import { consentCookie, expect, test, watchAnalytics } from '../../support/site.mjs';

const consentNotice = (page) => page.getByRole('region', { name: 'Consentimento de cookies' });
const preferences = (page) => page.getByRole('dialog', { name: 'Preferências de cookies' });
const analyticsChoice = (page) => preferences(page).getByRole('checkbox', { name: /^Análise \(Google Analytics\)/ });
const header = (page) => page.getByRole('banner');
const footer = (page) => page.getByRole('contentinfo');
const heroForm = (page) => page.getByRole('region', { name: 'A rotina da família, num só lugar.' }).getByRole('form', { name: 'Lista de espera' });
const section = (page, name) => page.getByRole('region', { name, exact: true });
const box = async (locator) => {
  const b = await locator.boundingBox();
  expect(b).not.toBeNull();
  return b;
};

test('[RF-LND-COOKIES-001][RF-LND-COOKIES-002][RF-LND-COOKIES-003][RF-LND-COOKIES-004][RF-LND-COOKIES-005][RF-LND-INICIO-001][RF-LND-INICIO-002][RF-LND-INICIO-004][RF-LND-INICIO-005][RF-LND-INICIO-006][RF-LND-INICIO-007][RF-LND-INICIO-008][RF-LND-INICIO-009][RF-LND-INICIO-011][RF-LND-ESPERA-001][RF-LND-ESPERA-002][RF-LND-ESPERA-003][RF-LND-RECURSOS-001][RF-LND-RECURSOS-002][RF-LND-RECURSOS-003][RF-LND-RECURSOS-004][RF-LND-RECURSOS-005][RF-LND-LEGAL-001][RF-LND-LEGAL-002][RF-LND-LEGAL-003][RF-LND-LEGAL-004][RF-LND-IDIOMA-004][RF-LND-IDIOMA-005][RF-LND-INEXISTENTE-001][RF-LND-INEXISTENTE-002] 01 visitar a landing', async ({ page, context, site }) => {
  const url = (path) => `${site.baseUrl}${path}`;
  const origin = new URL(site.baseUrl).origin;
  const analytics = watchAnalytics(page);

  await test.step('primeira visita: o aviso de cookies aparece, sem nada de medição antes da escolha (COOKIES-001 C01, COOKIES-003 C01)', async () => {
    await page.goto(url('/pt-br/'));
    const notice = consentNotice(page);
    await expect(notice).toBeVisible();
    await expect(notice).toContainText('Usamos o Google Analytics para entender como o site é usado');
    await expect(notice).toContainText('Só ativamos se você aceitar');
    await expect(notice.getByRole('link', { name: 'Política de privacidade' })).toHaveAttribute('href', '/pt-br/privacy/#cookies');
    expect(await consentCookie(context)).toBeNull();
    const cookies = (await context.cookies()).map((c) => c.name);
    expect(cookies.filter((name) => name !== 'mfp_lang')).toEqual([]);
    await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
    expect(analytics).toEqual([]);
  });

  await test.step('opções do aviso: Aceitar e Recusar lado a lado, Personalizar abre o painel com a análise desligada (COOKIES-002 C01, COOKIES-004 C01)', async () => {
    const notice = consentNotice(page);
    const accept = notice.getByRole('button', { name: 'Aceitar', exact: true });
    const refuse = notice.getByRole('button', { name: 'Recusar', exact: true });
    await expect(accept).toBeVisible();
    await expect(refuse).toBeVisible();
    const [a, r] = [await box(accept), await box(refuse)];
    expect(Math.abs(a.height - r.height)).toBeLessThanOrEqual(1);
    expect(Math.abs(a.y - r.y)).toBeLessThanOrEqual(1);
    const look = (button) => button.evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).color, getComputedStyle(el).borderColor]);
    expect(await look(accept)).toEqual(await look(refuse));
    await notice.getByRole('button', { name: 'Personalizar' }).click();
    await expect(preferences(page)).toBeVisible();
    await expect(preferences(page)).toContainText('nenhuma escolha ainda');
    await expect(analyticsChoice(page)).not.toBeChecked();
    await preferences(page).getByRole('button', { name: 'Fechar sem salvar' }).click();
    await expect(preferences(page)).toBeHidden();
    await expect(consentNotice(page)).toBeVisible();
    expect(await consentCookie(context)).toBeNull();
  });

  await test.step('cabeçalho: logotipo, os quatro atalhos na ordem, a troca de idioma e Entrar (INICIO-001 C01)', async () => {
    await expect(header(page).getByRole('link', { name: 'My Family Pal, início' }).locator('img:visible')).toHaveAttribute('src', /logotipo-horizontal/);
    await expect(header(page).getByRole('navigation', { name: 'Principal' }).getByRole('link')).toHaveText(['Recursos', 'Como funciona', 'Privacidade', 'Perguntas']);
    await expect(header(page).getByRole('link', { name: 'View the site in English' })).toBeVisible();
    await expect(header(page).getByRole('link', { name: 'Entrar' })).toBeVisible();
  });

  await test.step('a página navega sem responder ao aviso: os atalhos rolam até a seção e põem a âncora (INICIO-001 C05)', async () => {
    await header(page).getByRole('link', { name: 'Como funciona' }).click();
    await expect(page).toHaveURL(/\/pt-br\/#how-it-works$/);
    await expect(section(page, 'Comece em três passos')).toBeInViewport();
    await header(page).getByRole('link', { name: 'Perguntas' }).click();
    await expect(page).toHaveURL(/\/pt-br\/#faq$/);
    await expect(section(page, 'Perguntas frequentes')).toBeInViewport();
    await expect(consentNotice(page)).toBeVisible();
  });

  await test.step('o aviso não cobre a chamada principal do hero: canto direito no computador, topo da página no celular (COOKIES-001 C02)', async () => {
    for (const viewport of [{ width: 1280, height: 720 }, { width: 390, height: 664 }]) {
      await page.setViewportSize(viewport);
      await page.goto(url('/pt-br/'));
      const [notice, form] = [await box(consentNotice(page)), await box(heroForm(page))];
      const apart = notice.x + notice.width <= form.x || form.x + form.width <= notice.x || notice.y + notice.height <= form.y || form.y + form.height <= notice.y;
      expect(apart, `${viewport.width}×${viewport.height}`).toBe(true);
    }
    // In the page flow on the phone: above the header, which it pushes down.
    const [notice, top] = [await box(consentNotice(page)), await box(header(page))];
    expect(notice.y + notice.height).toBeLessThanOrEqual(top.y);
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  await test.step('sair sem escolher vale como recusa: nada é medido e o aviso volta na página seguinte (COOKIES-002 C04)', async () => {
    // The approved notice has no close button (DIV-542): the visitor leaves it unanswered.
    await page.goto(url('/pt-br/features/'));
    await expect(consentNotice(page)).toBeVisible();
    expect(await consentCookie(context)).toBeNull();
    expect(analytics).toEqual([]);
    await page.goto(url('/pt-br/'));
    await expect(consentNotice(page)).toBeVisible();
  });

  await test.step('hero: proposta de valor, uma só ação e a inscrição para adultos; Entrar segue no cabeçalho (INICIO-002 C01 e C02, ESPERA-001 C02, ESPERA-003 C01 e C02)', async () => {
    const hero = section(page, 'A rotina da família, num só lugar.');
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText('A rotina da família, num só lugar.');
    const support = hero.getByText(/^Planeje um cardápio da semana/);
    for (const word of ['cardápio', 'treinos', 'assistente', 'famílias']) await expect(support).toContainText(word);
    await expect(hero.getByRole('button')).toHaveCount(1);
    await expect(hero.getByRole('button')).toHaveText('Quero ser avisado');
    const form = heroForm(page);
    await expect(form.getByRole('textbox')).toHaveCount(1);
    await expect(form.getByRole('textbox')).toHaveAccessibleName('Seu e-mail');
    await expect(form).toContainText('Usaremos seu e-mail só para avisar do lançamento. Você pode sair da lista quando quiser.');
    await expect(form).toContainText('Inscrição para pessoas adultas.');
    await expect(form.getByRole('link', { name: 'Como tratamos a lista de espera' })).toHaveAttribute('href', '/pt-br/privacy/#waitlist');
    await expect(header(page).getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/app/?lang=pt-BR');
  });

  await test.step('como funciona: três passos na ordem, com crianças sem conta no segundo (INICIO-004 C01)', async () => {
    const steps = section(page, 'Comece em três passos').getByRole('listitem');
    await expect(steps.getByRole('heading', { level: 3 })).toHaveText(['Entre com o Google', 'Convide pelo link', 'Planeje a semana']);
    await expect(steps.nth(1)).toContainText('app de mensagens');
    await expect(steps.nth(1)).toContainText('Para as crianças, basta o nome: o perfil fica com você.');
    await expect(steps.nth(2)).toContainText('cardápio');
  });

  await test.step('módulos: um cartão por módulo com título, frase e Saiba mais (INICIO-005 C01)', async () => {
    const modules = section(page, 'Um lugar para o que a casa precisa');
    for (const [name, more, title = name] of [
      ['Alimentação', 'Saiba mais sobre Alimentação'],
      ['Saúde e exercícios', 'Saiba mais sobre Saúde e exercícios'],
      ['Assistente', 'Saiba mais sobre o Assistente', 'Assistente Em breve'],
    ]) {
      const card = modules.getByRole('article', { name });
      await expect(card.getByRole('heading', { level: 3 })).toHaveText(title);
      await expect(card.getByRole('paragraph').first()).not.toBeEmpty();
      await expect(card.getByRole('link', { name: more })).toBeVisible();
    }
  });

  await test.step('assistente: faz o que se faz nas telas, com as suas permissões e confirmação, e um exemplo (INICIO-006 C01)', async () => {
    const assistant = section(page, 'Um assistente que faz, não só responde. Em breve');
    await expect(assistant).toContainText('Tudo o que dá para fazer nas telas, dá para pedir ao assistente.');
    await expect(assistant.getByRole('listitem')).toContainText([
      'Age com as suas permissões, nunca mais do que isso.',
      'Pede sua confirmação antes de apagar, substituir ou mudar o acesso de alguém.',
    ]);
    const example = assistant.getByRole('figure', { name: 'Exemplo de conversa' });
    await expect(example).toContainText('Monte o cardápio da semana.');
    await expect(example.getByRole('region', { name: 'Salvar o cardápio da semana' })).toContainText('Confirmação necessária');
    await expect(assistant.getByRole('textbox')).toHaveCount(0);
  });

  await test.step('privacidade: dados na família, crianças como dependentes sem conta, cuidado com a saúde e o link para a política (INICIO-007 C01)', async () => {
    const privacy = section(page, 'Os dados da família ficam na família');
    await expect(privacy).toContainText('Nada do que a família registra aparece para quem está fora dela.');
    await expect(privacy).toContainText('O perfil de um dependente é cuidado pelos administradores da família. Conta Google para ele é opcional.');
    await expect(privacy).toContainText('Metas, peso, medidas e treinos são dados sensíveis: só a família vê.');
    await privacy.getByRole('link', { name: 'Como tratamos os dados das crianças' }).click();
    await expect(page).toHaveURL(/\/pt-br\/privacy\/#dependents$/);
    await expect(page.getByRole('heading', { level: 2, name: 'Dados de dependentes' })).toBeInViewport();
    await page.goBack();
    await expect(privacy).toBeVisible();
  });

  await test.step('em breve: os módulos futuros sem data nem botão, com o aviso de que a ordem não está definida (INICIO-008 C01 e C03)', async () => {
    const next = section(page, 'O que vem depois');
    const names = await next.getByRole('heading', { level: 3 }).allInnerTexts();
    for (const wanted of [/calendário/i, /tarefas/i, /medicação/i, /estudo/i, /finanças/i]) {
      expect(names.some((name) => wanted.test(name)), `${wanted} em ${names.join(', ')}`).toBe(true);
    }
    await expect(next.getByRole('button')).toHaveCount(0);
    await expect(next.getByRole('link')).toHaveCount(0);
    expect(await next.innerText()).not.toMatch(/\b20\d\d\b/);
    await expect(next).toContainText('A ordem ainda está em definição.');
  });

  await test.step('perguntas frequentes: entrar, convidar, crianças, onde funciona, privacidade, idiomas e exclusão (INICIO-009 C01)', async () => {
    const faq = section(page, 'Perguntas frequentes');
    for (const [question, answer] of [
      ['Como eu entro?', 'Com a sua conta Google'],
      ['Como convido a família?', 'compartilha o link pelo app de mensagens que preferir'],
      ['Crianças precisam de conta?', 'Você adiciona a criança só com o nome'],
      ['Onde funciona?', 'Os apps para Android e iPhone chegam em breve.'],
      ['Quem da família vê os meus dados de saúde?', 'Os dados das crianças ficam com os administradores.'],
      ['Está em inglês também?', 'em português do Brasil e em inglês dos EUA'],
      ['Como excluo minha conta?', 'No app, em Perfil, Excluir conta.'],
    ]) {
      const item = faq.locator('details').filter({ hasText: question });
      await item.locator('summary').click();
      await expect(item.getByText(answer)).toBeVisible();
      await item.locator('summary').press('Enter');
      await expect(item.getByText(answer)).toBeHidden();
    }
  });

  await test.step('perguntas frequentes: as respostas já estão na página com a pergunta fechada, e abrem pelo toque e pelo teclado (INICIO-009 C03)', async () => {
    const faq = section(page, 'Perguntas frequentes');
    const first = faq.locator('details').first();
    await expect(first).not.toHaveAttribute('open');
    const answer = (await first.evaluate((el) => el.textContent ?? '')).replace(await first.locator('summary').innerText(), '').trim();
    expect(answer.length).toBeGreaterThan(20);
    await first.locator('summary').click();
    await expect(first).toHaveAttribute('open');
    await first.locator('summary').press('Enter');
    await expect(first).not.toHaveAttribute('open');
  });

  await test.step('rodapé: legais, preferências de cookies, idiomas pelo próprio nome, ano e contato (INICIO-011 C01 e C02)', async () => {
    const foot = footer(page);
    for (const name of ['Política de privacidade', 'Termos de uso', 'Excluir sua conta']) await expect(foot.getByRole('link', { name })).toBeVisible();
    await expect(foot.getByRole('button', { name: 'Preferências de cookies' })).toBeVisible();
    await expect(foot.getByRole('navigation', { name: 'Idioma' }).getByRole('link')).toHaveText(['English (US)', 'Português (Brasil)']);
    await expect(foot).toContainText(`© ${new Date().getFullYear()} My Family Pal`);
    await expect(foot.getByRole('link', { name: 'support@my-family-pal.com' })).toHaveAttribute('href', 'mailto:support@my-family-pal.com');
  });

  await test.step('recusar: o aviso fecha e nada de medição é carregado (COOKIES-002 C02)', async () => {
    await consentNotice(page).getByRole('button', { name: 'Recusar', exact: true }).click();
    await expect(consentNotice(page)).toBeHidden();
    const choice = await consentCookie(context);
    expect(choice).not.toBeNull();
    expect(choice).not.toContain('accepted');
    await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
    expect(analytics).toEqual([]);
  });

  await test.step('lista de espera depois de recusar: e-mail inválido não sai, o válido recebe o link e a repetição não revela nada (ESPERA-002 C01, C02, C03 e C05)', async () => {
    const posts = [];
    page.on('request', (request) => {
      if (request.method() === 'POST') posts.push(request.url());
    });
    const form = heroForm(page);
    await form.getByRole('textbox', { name: 'Seu e-mail' }).fill('ana@');
    await form.getByRole('button', { name: 'Quero ser avisado' }).click();
    await expect(form.getByRole('alert')).toHaveText('Digite um e-mail válido');
    await expect(form.getByRole('textbox', { name: 'Seu e-mail' })).toHaveAttribute('aria-invalid', 'true');
    expect(posts).toEqual([]);

    const email = `e2e-landing-${Date.now()}@example.com`;
    const sent = `Enviamos um link de confirmação para ${email}.`;
    await form.getByRole('textbox', { name: 'Seu e-mail' }).fill(email);
    await form.getByRole('button', { name: 'Quero ser avisado' }).click();
    const hero = section(page, 'A rotina da família, num só lugar.');
    await expect(hero.getByRole('status')).toContainText(sent);
    expect(posts.length).toBeGreaterThan(0);

    await page.reload();
    await heroForm(page).getByRole('textbox', { name: 'Seu e-mail' }).fill(email);
    await heroForm(page).getByRole('button', { name: 'Quero ser avisado' }).click();
    await expect(section(page, 'A rotina da família, num só lugar.').getByRole('status')).toContainText(sent);
    await expect(page.getByText(/já está na lista|já inscrit/i)).toHaveCount(0);
  });

  await test.step('escolha lembrada: a página e outra aba não perguntam de novo (COOKIES-001 C03, COOKIES-005 C01)', async () => {
    await page.reload();
    await expect(section(page, 'A rotina da família, num só lugar.')).toBeVisible();
    await expect(consentNotice(page)).toBeHidden();
    const other = await context.newPage();
    await other.goto(url('/pt-br/features/'));
    await expect(other.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(consentNotice(other)).toBeHidden();
    await other.close();
  });

  await test.step('preferências pelo rodapé mostram a escolha atual, a análise desligada (COOKIES-004 C01)', async () => {
    await footer(page).getByRole('button', { name: 'Preferências de cookies' }).click();
    await expect(preferences(page)).toBeVisible();
    await expect(analyticsChoice(page)).not.toBeChecked();
    await expect(preferences(page)).not.toContainText('nenhuma escolha ainda');
    await preferences(page).getByRole('button', { name: 'Cancelar' }).click();
    await expect(preferences(page)).toBeHidden();
  });

  await test.step('Saiba mais de Alimentação abre os recursos já na seção (INICIO-005 C02, RECURSOS-001 C02)', async () => {
    await section(page, 'Um lugar para o que a casa precisa').getByRole('link', { name: 'Saiba mais sobre Alimentação' }).click();
    await expect(page).toHaveURL(/\/pt-br\/features\/#nutrition$/);
    await expect(section(page, 'Alimentação')).toBeInViewport();
    await expect(header(page)).toBeVisible();
    await expect(footer(page)).toBeVisible();
  });

  await test.step('recursos: as quatro seções na ordem, cada uma com a sua âncora, e o assistente com o selo Em breve (RECURSOS-001 C01 e C03)', async () => {
    await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText(['Alimentação', 'Saúde e exercícios', 'Assistente Em breve', 'Família e convites', 'Em todas as telas que você usa']);
    const index = page.getByRole('navigation', { name: 'Nesta página' });
    for (const [name, title, anchor] of [
      ['Saúde e exercícios', 'Saúde e exercícios', 'health-and-fitness'],
      ['Assistente', 'Assistente Em breve', 'assistant'],
      ['Família e convites', 'Família e convites', 'family'],
      ['Alimentação', 'Alimentação', 'nutrition'],
    ]) {
      await index.getByRole('link', { name }).click();
      await expect(page).toHaveURL(new RegExp(`/pt-br/features/#${anchor}$`));
      await expect(section(page, title)).toBeInViewport();
    }
  });

  await test.step('recursos: família, com a entrada pelo Google, o convite por link, as crianças sem conta e quem vê o quê (RECURSOS-002 C01)', async () => {
    const family = section(page, 'Família e convites');
    await expect(family).toContainText('Cada adulto entra com a própria conta Google');
    await expect(family).toContainText('Compartilhe por qualquer app de mensagens.');
    await expect(family).toContainText('Os administradores cuidam do perfil');
    await expect(family).toContainText('Os adultos veem e editam as informações uns dos outros.');
  });

  await test.step('recursos: assistente, com quatro pedidos e o resultado de cada um, as permissões, a confirmação e nada enviado sozinho (RECURSOS-005 C01)', async () => {
    const assistant = section(page, 'Assistente Em breve');
    await expect(assistant.getByRole('list', { name: 'O que dá para pedir' }).getByRole('listitem')).toHaveText([
      /^Coloque leite e ovos na lista de compras\s*Pronto\./,
      /^Registre o Treino A de hoje para mim\s*O Treino A de hoje está registrado\./,
      /^Repita nesta semana o cardápio da semana passada\s*Isso substitui o cardápio atual\. Toque em Confirmar/,
      /^Convide o Pedro para a família\s*O link está pronto e vale por 7 dias\. Toque em Compartilhar/,
    ]);
    await expect(assistant).toContainText('Ele só faz o que você pode fazer na família.');
    await expect(assistant).toContainText('Apagar, substituir ou mudar o acesso de alguém pede um toque em Confirmar.');
    await expect(assistant).toContainText('Ele não envia e-mails nem mensagens por canal nenhum por conta própria.');
  });

  await test.step('recursos: alimentação com receitas, cardápio e código de barras; saúde com treinos para outro adulto, objetivos e medidas (RECURSOS-003 C01, RECURSOS-004 C01)', async () => {
    const food = section(page, 'Alimentação');
    await expect(food).toContainText('Receitas da família');
    await expect(food).toContainText('cardápio');
    await expect(food).toContainText('Metas de macros por pessoa');
    await expect(food).toContainText('código de barras');
    const health = section(page, 'Saúde e exercícios');
    await expect(health).toContainText('Monte treinos para você ou para outro adulto da família.');
    await expect(health).toContainText('Objetivos');
    await expect(health).toContainText('peso e medidas');
    await expect(health).toContainText('não substitui profissionais de saúde');
  });

  await test.step('o logotipo volta à página inicial no idioma atual (INICIO-001 C02)', async () => {
    await header(page).getByRole('link', { name: 'My Family Pal, início' }).click();
    await expect(page).toHaveURL(url('/pt-br/'));
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  });

  await test.step('tela pequena: os atalhos vão para um menu que abre e fecha pelo teclado, com Entrar e o idioma ao alcance (INICIO-001 C06)', async () => {
    // The header is pre-rendered: the menu button is visible before the page script that opens it has run.
    await page.waitForLoadState('load');
    await page.setViewportSize({ width: 375, height: 800 });
    const menu = header(page).getByRole('button', { name: 'Abrir menu' });
    await expect(menu).toBeVisible();
    await expect(header(page).getByRole('link', { name: 'Recursos' })).toBeHidden();
    await menu.focus();
    await page.keyboard.press('Enter');
    await expect(header(page).getByRole('link', { name: 'Recursos' })).toBeVisible();
    await expect(header(page).getByRole('link', { name: 'Entrar' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'View the site in English' })).toBeVisible();
    const close = header(page).getByRole('button', { name: /menu/i });
    await close.focus();
    await page.keyboard.press('Enter');
    await expect(header(page).getByRole('link', { name: 'Recursos' })).toBeHidden();
    await header(page).getByRole('button', { name: 'Abrir menu' }).click();
    await expect(header(page).getByRole('link', { name: 'Recursos' })).toBeVisible();
    await header(page).getByRole('button', { name: /menu/i }).click();
    await expect(header(page).getByRole('link', { name: 'Recursos' })).toBeHidden();
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  await test.step('política de privacidade: pública, com versão provisória, data no formato do idioma, índice e a seção de dependentes (LEGAL-001 C01, C02 e C05, LEGAL-003 C01)', async () => {
    await footer(page).getByRole('link', { name: 'Política de privacidade' }).click();
    await expect(page).toHaveURL(url('/pt-br/privacy/'));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Política de privacidade');
    await expect(page.getByText(/^Versão \d+\.\d+ \(provisória\)\. Vigente desde \d{1,2} de [a-zç]+ de \d{4}\.$/)).toBeVisible();
    await expect(page.getByRole('status')).toContainText('Texto provisório');
    const index = page.getByRole('navigation', { name: 'Nesta página' }).getByRole('link');
    expect(await index.count()).toBeGreaterThanOrEqual(5);
    await index.filter({ hasText: 'Dados de dependentes' }).click();
    await expect(page).toHaveURL(/\/pt-br\/privacy\/#dependents$/);
    await expect(page.getByRole('heading', { level: 2, name: 'Dados de dependentes' })).toBeInViewport();
  });

  await test.step('mesmo ambiente: nenhum link da política aponta para outro domínio (LEGAL-001 C04)', async () => {
    const hrefs = await page.locator('a[href]').evaluateAll((links) => links.map((a) => a.href));
    const foreign = hrefs.filter((href) => !href.startsWith('mailto:') && new URL(href).origin !== origin);
    expect(foreign).toEqual([]);
  });

  await test.step('termos de uso: públicos, com versão, vigência e o mesmo modelo da política (LEGAL-002 C01)', async () => {
    await footer(page).getByRole('link', { name: 'Termos de uso' }).click();
    await expect(page).toHaveURL(url('/pt-br/terms/'));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Termos de uso');
    await expect(page.getByText(/^Versão \d+\.\d+.*Vigente desde \d{1,2} de [a-zç]+ de \d{4}\.$/)).toBeVisible();
    expect(await page.getByRole('navigation', { name: 'Nesta página' }).getByRole('link').count()).toBeGreaterThanOrEqual(3);
    await expect(footer(page)).toBeVisible();
  });

  await test.step('exclusão de conta pelo rodapé: passos, o que sai, dependentes e contato, sem formulário (INICIO-011 C03, LEGAL-004 C01, C03, C04 e C05)', async () => {
    await footer(page).getByRole('link', { name: 'Excluir sua conta' }).click();
    await expect(page).toHaveURL(url('/pt-br/delete-account/'));
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Como excluir sua conta');
    await expect(main).toContainText('Toque em Excluir conta');
    await expect(main).toContainText('entre de novo com o Google ou, se você entra com e-mail e senha, digite a sua senha atual');
    await expect(main).toContainText('my-family-pal.com/app');
    await expect(section(page, 'O que é excluído')).toContainText('Sua participação na família');
    await expect(main).toContainText('Excluir a sua conta exclui a família inteira');
    await expect(main).toContainText('O prazo da exclusão está na Política de privacidade.');
    await expect(section(page, 'Excluir os dados de uma criança')).toContainText('removido por um administrador na tela Família');
    await expect(section(page, 'Excluir os dados de uma criança')).toContainText('não exclui a própria conta');
    await expect(section(page, 'Não consegue entrar?').getByRole('link', { name: 'support@my-family-pal.com' })).toHaveAttribute('href', /^mailto:support@my-family-pal\.com/);
    await expect(main.locator('form')).toHaveCount(0);
    await expect(main.getByRole('textbox')).toHaveCount(0);
  });

  await test.step('Excluir pelo navegador leva ao web-app do mesmo ambiente (LEGAL-004 C02)', async () => {
    await page.getByRole('link', { name: 'Excluir pelo navegador' }).click();
    await expect(page).toHaveURL(new RegExp(`^${origin}/app/`));
    await expect(page.getByRole('button', { name: 'Continuar com Google' })).toBeVisible();
  });

  await test.step('o web-app respeita a escolha de cookies feita na landing (COOKIES-005 C03)', async () => {
    await expect(consentNotice(page)).toBeHidden();
    await expect(page.getByRole('region', { name: 'Cookie consent' })).toHaveCount(0);
  });

  await test.step('Entrar da landing em pt-BR abre o web-app do mesmo ambiente em português, sem pedir senha na landing (INICIO-001 C03 e C04, IDIOMA-005 C01)', async () => {
    await page.goto(url('/pt-br/'));
    await expect(page.getByLabel('Senha')).toHaveCount(0);
    await header(page).getByRole('link', { name: 'Entrar' }).click();
    await expect(page).toHaveURL(`${origin}/app/?lang=pt-BR`);
    await expect(page.getByRole('button', { name: 'Continuar com Google' })).toBeVisible();
    await expect(page.getByText('Tem um convite? Abra o link recebido.')).toBeVisible();
  });

  await test.step('404 em pt-BR: código 404 no próprio endereço, cabeçalho, rodapé, caminhos de volta e fora dos buscadores (INEXISTENTE-001 C01 a C03)', async () => {
    const response = await page.goto(url('/pt-br/page-that-does-not-exist'));
    // Not a redirect to a page that answers 200 (DIV-175); the host only adds the final slash.
    expect(response.status()).toBe(404);
    await expect(page).toHaveURL(/\/pt-br\/page-that-does-not-exist\/?$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Esta página não está aqui.');
    await expect(page.getByRole('link', { name: 'Ir para o início' })).toHaveAttribute('href', '/pt-br/');
    await expect(page.getByRole('link', { name: 'Ver recursos' })).toHaveAttribute('href', '/pt-br/features/');
    await expect(header(page)).toBeVisible();
    await expect(footer(page)).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    const sitemap = await (await page.request.get(url('/sitemap.xml'))).text();
    expect(sitemap).toContain('<urlset');
    expect(sitemap).not.toContain('page-that-does-not-exist');
    expect(sitemap).not.toMatch(/\/404\b/);
  });

  await test.step('endereços publicados sem a barra final continuam abrindo (RNF-LANDING-COMPAT-001)', async () => {
    for (const path of ['/pt-br', '/pt-br/features', '/pt-br/terms', '/pt-br/privacy', '/pt-br/delete-account']) {
      const response = await page.goto(url(path));
      expect(response.status(), path).toBe(200);
      await expect(page).toHaveURL(url(`${path}/`));
    }
  });

  await test.step('endereços reservados: o convite abre a página de convite sem prefixo de idioma, e /app/ responde pelo web-app (INEXISTENTE-002 C01 e C02, IDIOMA-004 C03)', async () => {
    await page.goto(url('/invite/abc123'));
    await expect(page).toHaveURL(url('/invite/abc123'));
    await expect(page.getByRole('heading', { name: 'Este convite não está mais disponível' })).toBeVisible();
    // Longer than the old check and shorter than a real token: unavailable, not a connection error (DIV-183).
    for (const path of ['/invite/nao-existe-e2e-01', '/app/invite/nao-existe-e2e-01']) {
      await page.goto(url(path));
      await expect(page.getByRole('heading', { name: 'Este convite não está mais disponível' })).toBeVisible();
    }
    await expect(page.getByRole('heading', { name: 'Esta página não está aqui.' })).toHaveCount(0);

    await page.goto(url('/app/anything-e2e'));
    await expect(page).toHaveURL(new RegExp(`^${origin}/app/`));
    await expect(page.getByRole('heading', { name: 'Esta página não está aqui.' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
  });
});
