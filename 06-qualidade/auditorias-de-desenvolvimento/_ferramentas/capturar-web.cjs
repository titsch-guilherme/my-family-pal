#!/usr/bin/env node
// Capturas do web-app para a auditoria de desenvolvimento (ADR-0043).
//
// Lê `<modulo>/roteiro-de-captura.json`, abre cada captura com plataforma "web" no Playwright,
// em cada tamanho de tela pedido (compact 390, medium 673, expanded 1024, large 1440), executa os
// passos, salva a imagem (e o vídeo, se `video: true`) em `<modulo>/_local/midia/` e registra no
// manifesto `capturas.json` pelo `auditoria_dev.py registrar-captura`.
//
// Uso (na raiz do repositório, com o web-app de pé, ex.: `pnpm local:up --profile memory --only web-app`):
//   node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/capturar-web.cjs <modulo> \
//        [--base http://localhost:3000/app] [--so id1,id2] [--dados "adaptadores simulados"] [--tema claro|escuro]
// Na `config.json` do módulo: `web.base` (endereço padrão, ex.: a landing em http://localhost:3300) e
// `web.pagina_inteira` (captura a página inteira, não só a primeira tela: páginas longas como a landing).
// No roteiro, por item: `web.cookies` = "recusar" (padrão: fecha o aviso), "aceitar" ou "manter" (o aviso é o estado
// capturado); `web.flags` = flags somadas ao /config.json só nesta captura; `web.userAgent` = navegador simulado (ex.: celular Android, para a página que muda por aparelho); `web.idioma` = idioma do navegador (padrão pt-BR; ex.: en-US, ou pt-BR numa página en-US para a sugestão de idioma).
// Passos: clicar, preencher, marcar, esperar, tecla, pausa, ir; `capturar` marca onde a imagem é tirada num fluxo com vídeo.
// Precisa do pacote `playwright` resolvível (global, NODE_PATH ou `pnpm dlx`). Dados sempre sintéticos.
'use strict';
const { chromium } = require('playwright');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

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
const PY = process.env.MFP_PYTHON || 'python3';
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
  for (const papel of ['button', 'link', 'tab', 'menuitem', 'checkbox', 'switch']) {
    const l = page.getByRole(papel, { name: nome, exact: !!exato });
    if (await l.count()) return ultimo ? l.last() : l.first();
  }
  return page.getByText(nome, { exact: !!exato }).first();
}

async function passo(page, p, base) {
  if (p.clicar) return (await localizar(page, p.clicar)).click();
  if (p.preencher) return page.getByRole('textbox', { name: p.preencher.campo, exact: true }).first().fill(p.preencher.valor);
  if (p.marcar) {
    const cb = page.getByRole('checkbox', { name: p.marcar }).or(page.getByRole('switch', { name: p.marcar })).first();
    return cb.check({ force: true }).catch(() => page.getByText(p.marcar, { exact: true }).first().click());
  }
  if (p.esperar) return page.getByText(p.esperar).first().waitFor({ timeout: 8000 });
  if (p.tecla) return page.keyboard.press(p.tecla);
  if (p.pausa) return page.waitForTimeout(p.pausa);
  if (p.ir) return page.goto(/^https?:/.test(p.ir) ? p.ir : base.replace(/\/$/, '') + '/' + p.ir.replace(/^\//, ''), { waitUntil: 'networkidle' });
  if (p.capturar) return undefined; // marca de onde sai a imagem; tratada no laço principal
  throw new Error('passo desconhecido: ' + JSON.stringify(p));
}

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
  const midia = path.join(pastaMod, '_local', 'midia');
  const tmpVideo = path.join(pastaMod, '_local', 'video-tmp');
  fs.mkdirSync(midia, { recursive: true });
  const so = o.so ? new Set(o.so.split(',')) : null;
  const browser = await chromium.launch();
  let n = 0;
  const falhas = [];
  for (const c of roteiro.capturas) {
    if (!(c.plataformas || []).includes('web') || (so && !so.has(c.id))) continue;
    const web = c.web || {};
    for (const tam of web.tamanhos || ['compact', 'large']) {
      const [w, h] = TAMANHOS[tam];
      const ctx = await browser.newContext({
        viewport: { width: w, height: h }, locale: web.idioma || 'pt-BR', colorScheme: o.tema === 'escuro' ? 'dark' : 'light',
        permissions: ['clipboard-read', 'clipboard-write'],
        ...(web.userAgent ? { userAgent: web.userAgent, isMobile: tam === 'compact', hasTouch: tam === 'compact' } : {}),
        ...(c.video ? { recordVideo: { dir: tmpVideo, size: { width: w, height: h } } } : {}),
      });
      const page = await ctx.newPage();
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
          // Página inteira: volta ao topo (um passo pode ter rolado até o rodapé; o cabeçalho fixo sairia no meio da imagem).
          if (inteira) { await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300); }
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
})();
