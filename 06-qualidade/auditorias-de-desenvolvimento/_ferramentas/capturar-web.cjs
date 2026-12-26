#!/usr/bin/env node
// Capturas do web-app para a auditoria de desenvolvimento (ADR-0043).
//
// Lê `<modulo>/roteiro-de-captura.json`, abre cada captura com plataforma "web" no Playwright,
// em cada tamanho de tela pedido (compact 390, medium 673, expanded 1024, large 1440), executa os
// passos, salva a imagem (e o vídeo, se `video: true`) na pasta de imagens (DEC-602) e registra no
// manifesto `capturas.json` pelo `auditoria_dev.py registrar-captura`.
//
// Uso (na raiz do repositório, com o web-app de pé, ex.: `pnpm local:up --profile memory --only web-app`):
//   node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/capturar-web.cjs <modulo> \
//        [--base http://localhost:3000/app] [--so id1,id2] [--dados "adaptadores simulados"] [--tema claro|escuro]
// Na `config.json` do módulo: `web.base` (endereço padrão, ex.: a landing em http://localhost:3300) e
// `web.pagina_inteira` (captura a página inteira, não só a primeira tela: páginas longas como a landing).
// No roteiro, por item: `web.cookies` = "recusar" (padrão: fecha o aviso), "aceitar" ou "manter" (o aviso é o estado
// capturado); `web.flags` = flags somadas ao /config.json só nesta captura; `web.userAgent` = navegador simulado (ex.: celular Android, para a página que muda por aparelho); `web.idioma` = idioma do navegador (padrão pt-BR; ex.: en-US, ou pt-BR numa página en-US para a sugestão de idioma).
// `rolar_ate` = texto que fica no meio da tela, para o estado que só aparece abaixo da primeira dobra (`rolagem.cjs`).
// Passos: clicar, preencher, marcar, esperar, ausente, tecla, pausa, topo, desfocar, ir; `capturar` marca onde a imagem é tirada num fluxo com vídeo.
// Precisa do pacote `playwright` resolvível (global, NODE_PATH ou `pnpm dlx`). Dados sempre sintéticos.
//
// Prova de origem: antes de capturar, o script confere que o servidor em `localhost` roda a partir DESTA worktree
// (o processo que escuta a porta tem a pasta de trabalho dentro da raiz do repositório atual). Servidor de outra
// worktree mostra código velho com o commit desta: o gate aceitaria captura errada. Para só conferir, sem capturar:
//   node .../capturar-web.cjs <modulo> --conferir-servidor sim
// Servidor que não dá para conferir (contêiner, outra máquina em `localhost` por túnel): `--servidor-externo "<motivo>"`,
// que fica gravado nos dados da captura.
'use strict';
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { rolarAte } = require('./rolagem.cjs');

const TAMANHOS = { compact: [390, 844], medium: [673, 841], expanded: [1024, 768], large: [1440, 900] };

function args() {
  const a = process.argv.slice(2);
  const o = { modulo: a[0], base: null, so: null, dados: 'web-app com adaptadores simulados (dev.fakeAdapters)', tema: 'claro' };
  for (let i = 1; i < a.length; i += 2) {
    const k = a[i].replace(/^--/, '');
    o[k] = a[i + 1];
  }
  if (!o.modulo) throw new Error('informe o módulo, ex.: 01-identidade-e-familia');
  return o;
}

const raiz = spawnSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).stdout.trim();

// Pasta de trabalho de cada processo que escuta a porta (macOS e Linux, via lsof; no Linux, /proc como reserva).
function servidoresDaPorta(porta) {
  const r = spawnSync('lsof', ['-nP', `-iTCP:${porta}`, '-sTCP:LISTEN', '-Fp'], { encoding: 'utf8' });
  const pids = [...new Set((r.stdout || '').split('\n').filter((l) => l.startsWith('p')).map((l) => l.slice(1)))];
  return pids.map((pid) => {
    let cwd = '';
    const c = spawnSync('lsof', ['-a', '-p', pid, '-d', 'cwd', '-Fn'], { encoding: 'utf8' });
    const linha = (c.stdout || '').split('\n').find((l) => l.startsWith('n'));
    if (linha) cwd = linha.slice(1);
    if (!cwd) { try { cwd = fs.readlinkSync(`/proc/${pid}/cwd`); } catch { /* sem /proc */ } }
    return { pid, cwd };
  });
}

// Recusa capturar de um servidor local que não é desta worktree. Devolve o texto que entra nos dados da captura.
function conferirServidor(base, externo) {
  let u;
  try { u = new URL(base); } catch { throw new Error(`endereço inválido: ${base}`); }
  if (!['localhost', '127.0.0.1', '[::1]', '::1'].includes(u.hostname)) return `servidor remoto ${u.host}`;
  if (externo) return `servidor local não conferido (${externo})`;
  const porta = u.port || (u.protocol === 'https:' ? '443' : '80');
  const procs = servidoresDaPorta(porta);
  const real = (p) => { try { return fs.realpathSync(p); } catch { return p; } };
  const aqui = real(raiz);
  const dentro = (p) => p && (real(p) === aqui || real(p).startsWith(aqui + path.sep));
  if (!procs.length) {
    throw new Error(`nenhum servidor escutando em ${u.host}. Suba o app a partir desta worktree (${raiz}) e rode de novo.`);
  }
  const fora = procs.filter((p) => !dentro(p.cwd));
  if (fora.length) {
    const quem = fora.map((p) => `pid ${p.pid} em ${p.cwd || 'pasta desconhecida'}`).join('; ');
    throw new Error(`o servidor em ${u.host} não é desta worktree (${quem}).\n`
      + `  Esta worktree: ${raiz}\n`
      + '  A captura sairia com o código de lá e o commit daqui. Pare esse servidor e suba o app a partir desta worktree,\n'
      + '  ou use outra porta com --base. Se o servidor não pode ser conferido (contêiner, túnel): --servidor-externo "<motivo>".');
  }
  return `servidor desta worktree (pid ${procs.map((p) => p.pid).join(', ')})`;
}
// auditoria_dev.py needs Python 3.12+; the python3 of macOS is 3.9.
const PY = process.env.MFP_PYTHON || (spawnSync('python3.14', ['--version']).status === 0 ? 'python3.14' : 'python3');
const FERRAMENTA = path.join(raiz, '06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py');

function resolverModulo(m) {
  const base = path.join(raiz, '06-qualidade/auditorias-de-desenvolvimento');
  const d = fs.readdirSync(base).find((x) => x === m || x.startsWith(m + '-') || x.endsWith('-' + m));
  if (!d) throw new Error(`módulo sem pasta de auditoria: ${m}`);
  return d;
}

async function localizar(page, alvo) {
  const nome = typeof alvo === 'string' ? alvo : alvo.texto;
  const exato = typeof alvo === 'object' && alvo.exato;
  const ultimo = typeof alvo === 'object' && alvo.ultimo;   // ex.: o botão de confirmar no diálogo, com o mesmo nome da ação
  const indice = typeof alvo === 'object' && Number.isInteger(alvo.indice) ? alvo.indice : null;   // ex.: o 3º "Copiar de outro dia", o da 3ª refeição
  // `papel` escolhe entre dois controles com o mesmo nome (ex.: a aba "Saúde" do guia e o destino "Saúde").
  const papeis = typeof alvo === 'object' && alvo.papel ? [alvo.papel] : ['button', 'link', 'tab', 'menuitem', 'checkbox', 'switch', 'radio'];
  for (const papel of papeis) {
    const l = page.getByRole(papel, { name: nome, exact: !!exato });
    if (await l.count()) return indice !== null ? l.nth(indice) : ultimo ? l.last() : l.first();
  }
  return page.getByText(nome, { exact: !!exato }).first();
}

const puxar = (alvo) => alvo.evaluate(async (el) => {
  const toque = async (tipo, y) => {
    const t = new Touch({ identifier: 1, target: el, clientX: 190, clientY: y });
    // Um evento por quadro, como o dedo: a tela redesenha entre um e outro.
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
    el.dispatchEvent(new TouchEvent(tipo, { bubbles: true, cancelable: true, touches: tipo === 'touchend' ? [] : [t], changedTouches: [t] }));
  };
  await toque('touchstart', 200);
  for (let y = 220; y <= 360; y += 20) await toque('touchmove', y);
  await toque('touchend', 360);
});

async function passo(page, p, base) {
  if (p.clicar) return (await localizar(page, p.clicar)).click();
  // Campo de busca (`type="search"`) tem o papel searchbox. Os de data e de senha não têm papel: vale o rótulo (a data com o valor `AAAA-MM-DD`).
  if (p.preencher) return page.getByRole('textbox', { name: p.preencher.campo, exact: true }).or(page.getByRole('searchbox', { name: p.preencher.campo, exact: true })).or(page.locator('input[list]').and(page.getByRole('combobox', { name: p.preencher.campo, exact: true }))).or(page.locator('input[type="date"], input[type="password"]').and(page.getByLabel(p.preencher.campo, { exact: true }))).first().fill(p.preencher.valor);
  if (p.marcar) {
    const cb = page.getByRole('checkbox', { name: p.marcar }).or(page.getByRole('switch', { name: p.marcar })).first();
    return cb.check({ force: true }).catch(() => page.getByText(p.marcar, { exact: true }).first().click());
  }
  if (p.esperar) return page.getByText(p.esperar).first().waitFor({ timeout: 8000 });
  // `{"ausente": "Nome"}`: falha a captura se houver um controle ou texto com esse nome (a ação que o cenário não oferece).
  if (p.ausente) {
    const n = (await page.getByRole('button', { name: p.ausente, exact: true }).count()) + (await page.getByText(p.ausente, { exact: true }).count());
    if (n) throw new Error(`"${p.ausente}" não devia estar na tela`);
    return undefined;
  }
  if (p.tecla) return page.keyboard.press(p.tecla);
  if (p.pausa) return page.waitForTimeout(p.pausa);
  // `{"topo": true}`: volta ao topo a página e cada área rolada (um clique pode ter rolado a tela para alcançar o alvo).
  // `{"topo": "tudo"}` desfaz também a rolagem horizontal (ex.: a tabela que rolou para o clique na última coluna).
  if (p.topo) return page.evaluate((tudo) => { window.scrollTo(0, 0); document.querySelectorAll('*').forEach((e) => { if (e.scrollTop > 0) e.scrollTop = 0; if (tudo && e.scrollLeft > 0) e.scrollLeft = 0; }); }, p.topo === 'tudo');
  // `{"teclado": "Campo"}`: foca o campo como se o teclado do celular tivesse aberto. A imagem é a área acima do teclado.
  if (p.teclado) {
    await page.evaluate(() => Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => window.visualViewport.height + 300 }));
    return page.getByRole('textbox', { name: p.teclado, exact: true }).focus();
  }
  // `desfocar`: tira o foco do campo preenchido, como no protótipo, que desenha o campo em repouso.
  if (p.desfocar) return page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
  // `{"offline": true}` corta a rede da página (estados sem conexão, RF-APP-DADOS-003); `false` religa.
  if (p.offline !== undefined) return page.context().setOffline(!!p.offline);
  // `{"sessao": {"chave": "valor"}}` grava no sessionStorage da aba (ex.: a demora dos dados simulados, para ver a primeira carga).
  if (p.sessao) return page.evaluate((v) => { for (const [k, x] of Object.entries(v)) sessionStorage.setItem(k, String(x)); }, p.sessao);
  // `{"zoom": {"percentual": 200, "janela": [640, 1136]}}`: o zoom do navegador, que deixa menos px para a página (RNF-USAB-005).
  if (p.zoom) return page.setViewportSize({ width: Math.round(p.zoom.janela[0] * 100 / p.zoom.percentual), height: Math.round(p.zoom.janela[1] * 100 / p.zoom.percentual) });
  // `{"bloquear_copia": true}`: o navegador recusa escrever na área de transferência (RF-IDF-CONVITE-015).
  if (p.bloquear_copia) return page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new DOMException('blocked', 'NotAllowedError')); });
  // `{"tocar": "Texto"}`: toca também no controle indisponível (`aria-disabled`), que responde com um aviso.
  if (p.tocar) return (await localizar(page, p.tocar)).click({ force: true });
  // `{"puxar": "Texto na tela"}`: puxa a lista para atualizar, com o dedo sobre esse texto.
  if (p.puxar) return puxar(page.getByText(p.puxar).first());
  // `{"opcoes": "Campo"}`: abre a lista de um `select` na própria página. A lista nativa é desenhada pelo sistema, fora da imagem.
  if (p.opcoes) return page.getByRole('combobox', { name: p.opcoes, exact: true }).evaluate((el) => { el.size = el.options.length; el.style.height = 'auto'; });
  // `{"voltar": true}`: o voltar do navegador, sem recarregar a página (o que o cenário mudou nos dados simulados continua).
  if (p.voltar) return page.goBack();
  if (p.ir) return page.goto(/^https?:/.test(p.ir) ? p.ir : base.replace(/\/$/, '') + '/' + p.ir.replace(/^\//, ''), { waitUntil: 'networkidle' });
  if (p.capturar) return undefined; // marca de onde sai a imagem; tratada no laço principal
  throw new Error('passo desconhecido: ' + JSON.stringify(p));
}

const modulosDaApresentacao = () => JSON.parse(fs.readFileSync(path.join(raiz, '01-requisitos-funcionais/_artefatos/apresentacoes/apresentacoes.json'), 'utf8')).pages.map((p) => p.id);

async function fecharCookies(page, modo = 'recusar') {
  if (modo === 'manter') return;
  const nome = modo === 'aceitar' ? /^(Aceitar|Accept)$/ : /^(Recusar|Decline)$/;
  const b = page.getByRole('button', { name: nome });
  if (await b.count()) await b.first().click().catch(() => {});
}

(async () => {
  const o = args();
  const mod = resolverModulo(o.modulo);
  const pastaMod = path.join(raiz, '06-qualidade/auditorias-de-desenvolvimento', mod);
  const roteiro = JSON.parse(fs.readFileSync(path.join(pastaMod, 'roteiro-de-captura.json'), 'utf8'));
  const cfgWeb = (JSON.parse(fs.readFileSync(path.join(pastaMod, 'config.json'), 'utf8')).web) || {};
  const base = o.base || cfgWeb.base || 'http://localhost:3000/app';
  const soIds = o.so ? new Set(o.so.split(',')) : null;
  // Todos os servidores que as capturas pedidas vão abrir: a base e os passos `ir` com endereço completo (ex.: a landing).
  const enderecos = new Set([base]);
  for (const c of roteiro.capturas) {
    if (!(c.plataformas || []).includes('web') || (soIds && !soIds.has(c.id))) continue;
    for (const p of (c.web || {}).passos || []) if (p.ir && /^https?:/.test(p.ir)) enderecos.add(new URL(p.ir).origin);
  }
  const origens = [...enderecos].map((e) => `${new URL(e).host}: ${conferirServidor(e, o['servidor-externo'])}`);
  const origem = origens.join('; ');
  console.log(`origem: ${origem}`);
  if (o['conferir-servidor']) return;
  o.dados = `${o.dados} · ${origem}`;
  const { chromium } = require('playwright');
  const pastaImagens = spawnSync(PY, ['-I', FERRAMENTA, 'pasta-imagens', mod, 'midia'], { cwd: raiz, encoding: 'utf8' });
  if (pastaImagens.status !== 0) throw new Error(pastaImagens.stderr || pastaImagens.stdout || String(pastaImagens.error));
  const midia = pastaImagens.stdout.trim();
  const tmpVideo = path.join(pastaMod, '_local', 'video-tmp');
  const so = o.so ? new Set(o.so.split(',')) : null;
  const browser = await chromium.launch();
  let n = 0;
  const falhas = [];
  for (const c of roteiro.capturas) {
    if (!(c.plataformas || []).includes('web') || (so && !so.has(c.id))) continue;
    if (!c.web) {
      // Item escrito antes da tela existir (DEC-1661): sem `web.rota`, a foto seria a da raiz do app, com o nome desta tela.
      console.log(`- web-${c.id}: sem \`web\` no roteiro; não capturado`);
      continue;
    }
    const web = c.web;
    for (const tam of web.tamanhos || ['compact', 'large']) {
      const [w, h] = TAMANHOS[tam];
      const ctx = await browser.newContext({
        viewport: { width: w, height: h }, locale: web.idioma || 'pt-BR', colorScheme: o.tema === 'escuro' ? 'dark' : 'light',
        // `movimento_reduzido: true` no item: o sistema pede menos movimento, e o brilho do esqueleto fica parado.
        reducedMotion: web.movimento_reduzido ? 'reduce' : 'no-preference',
        // `fuso: "Europe/Lisbon"` no item: o aparelho está em outro fuso (RF-INI-RESUMO-001 C05).
        ...(web.fuso ? { timezoneId: web.fuso } : {}),
        permissions: ['clipboard-read', 'clipboard-write'],
        ...(web.userAgent ? { userAgent: web.userAgent, isMobile: tam === 'compact', hasTouch: tam === 'compact' } : {}),
        ...(c.video ? { recordVideo: { dir: tmpVideo, size: { width: w, height: h } } } : {}),
      });
      const page = await ctx.newPage();
      // Navegador novo: a apresentação dos módulos (09-onboarding) cobriria o Início das capturas dos outros módulos. Só
      // o item que a mostra (rota com `onboarding=`) abre sem o registro de "já visto".
      if (!/[?&]onboarding=/.test(web.rota || '')) {
        await page.addInitScript((ids) => {
          localStorage.setItem('mfp.onboarding.seen', JSON.stringify({ version: 1, seen: Object.fromEntries(ids.map((id) => [id, 9999])) }));
        }, modulosDaApresentacao());
      }
      if (web.flags) {
        // Flags of this capture only (e.g. a store listing): merged into the runtime config the page reads.
        await page.route('**/config.json', async (route) => {
          const r = await route.fetch(); const cfg = await r.json();
          await route.fulfill({ response: r, json: { ...cfg, flags: { ...(cfg.flags || {}), ...web.flags } } });
        });
      }
      const nome = `web-${c.id}-${tam}${o.tema === 'escuro' ? '-escuro' : ''}`;
      try {
        await page.goto(base.replace(/\/$/, '') + '/' + (web.rota || '').replace(/^\//, ''), { waitUntil: 'networkidle' });
        await page.waitForTimeout(600);
        await fecharCookies(page, web.cookies);
        const png = path.join(midia, nome + '.png');
        const inteira = !!(web.pagina_inteira ?? cfgWeb.pagina_inteira);
        // Screen at rest: the pointer of the last click (cookie banner, steps) would leave a hover on what is under it.
        const fotografar = async () => {
          await page.mouse.move(0, 0);
          await page.waitForTimeout(c.video ? 1200 : 400);
          // Transições e animações com fim (ex.: as formas da ModuleScene) terminam antes da imagem; as contínuas não têm fim.
          await page.evaluate(() => Promise.race([
            Promise.all(document.getAnimations().filter((x) => Number.isFinite(x.effect?.getComputedTiming().endTime)).map((x) => x.finished.catch(() => {}))),
            new Promise((r) => setTimeout(r, 3000)),
          ]));
          // Página inteira: volta ao topo (um passo pode ter rolado até o rodapé; o cabeçalho fixo sairia no meio da imagem).
          if (inteira) { await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300); }
          // `rolar_ate` no item: o estado só aparece abaixo da primeira dobra.
          else if (c.rolar_ate) { await rolarAte(page.locator('body'), c.rolar_ate); await page.waitForTimeout(300); }
          await page.screenshot({ path: png, fullPage: inteira });
        };
        // `{"capturar": true}` no meio dos passos: a imagem sai ali (o estado do protótipo) e o vídeo segue o fluxo até o fim.
        let fotografado = false;
        for (const p of web.passos || []) {
          if (p.capturar) {
            await fotografar();
            fotografado = true;
            continue;
          }
          await passo(page, p, base);
          await page.waitForTimeout(c.video ? 900 : 300);
        }
        if (!fotografado) await fotografar();
        else await page.waitForTimeout(1200);
        const registrar = (arquivo, extra = []) => {
          const r = spawnSync(PY, ['-I', FERRAMENTA, 'registrar-captura', mod, '--arquivo', arquivo, '--plataforma', 'web',
            '--tela', c.tela, '--estado', c.estado || '', '--rfs', (c.rfs || []).join(','), '--criterios', (c.criterios || []).join(','),
            '--tamanho', tam, '--tema', o.tema, '--descricao', c.descricao || '', '--roteiro', c.id, '--dados', o.dados,
            '--origem', 'playwright', ...extra], { cwd: raiz, encoding: 'utf8' });
          if (r.status) throw new Error(r.stderr || r.stdout);
        };
        registrar(png);
        n++;
        const video = page.video();
        await ctx.close();
        if (video) {
          const webm = path.join(midia, nome + '.webm');
          await video.saveAs(webm);
          registrar(webm);
          n++;
        }
        console.log(`✓ ${nome}`);
      } catch (e) {
        falhas.push(`${nome}: ${String(e.message || e).split('\n')[0]}`);
        console.log(`✗ ${nome}: ${String(e.message || e).split('\n')[0]}`);
        await ctx.close().catch(() => {});
      }
    }
  }
  await browser.close();
  fs.rmSync(tmpVideo, { recursive: true, force: true });
  console.log(`\n${n} arquivo(s) capturado(s); ${falhas.length} falha(s).`);
  process.exitCode = falhas.length ? 1 : 0;
})().catch((e) => {
  console.error(`✗ ${e.message || e}`);
  process.exitCode = 2;
});
