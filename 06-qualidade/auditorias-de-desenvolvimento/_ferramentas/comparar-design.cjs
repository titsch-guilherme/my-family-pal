#!/usr/bin/env node
// Aderência ao design: compara cada captura da implementação com o protótipo aprovado da mesma tela,
// no mesmo estado, tamanho e tema (ADR-0044, pedido do responsável em 2026-12-10).
//
// Para cada imagem do manifesto `capturas.json` ligada a um item do roteiro:
//   1. abre o protótipo `05-design/telas/<etapa>/<modulo>/<Tela>/<Tela>.dc.html?state=<estado>&size=<tamanho>&theme=<tema>`
//      e captura só a tela do dispositivo (`.proto-screen`), sem a doca de controles;
//   2. descarta a barra de status e a de gestos das capturas de aparelho, normaliza as duas imagens para a
//      largura do protótipo e alinha na vertical (procura o melhor deslocamento em ±48 px);
//   3. aplica um desfoque leve (tolera poucos pixels de deslocamento e a renderização do texto) e calcula a
//      aderência só nas regiões com conteúdo (janela 8×8 com textura em alguma das imagens, ou
//      fundo de tom diferente): o fundo liso igual nas duas é ignorado, para que telas largas com muito
//      fundo não pareçam aderentes. Nota = 70% similaridade estrutural (SSIM da luminância) + 30%
//      semelhança de cor (interseção de histogramas RGB 4×4×4 dos pixels com conteúdo), de 0 a 100%;
//   4. grava o protótipo e um mapa de diferenças em `<modulo>/_local/design/` e o resultado em
//      `<modulo>/aderencia-design.json` (versionado; só números e caminhos).
// O limiar mínimo vem de `config.json` (`aderencia_minima`, padrão 0,75) ou de `--limiar`.
//
// Uso (na raiz do repositório):
//   node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/comparar-design.cjs <modulo> [--limiar 0.75] [--so id1,id2] [--plataforma web|and|ios] [--desfoque 3]
// Precisa do pacote `playwright` resolvível (global, NODE_PATH ou `pnpm dlx`).
'use strict';
const { chromium } = require('playwright');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const url = require('node:url');

const TAMANHOS = { compact: [390, 844], medium: [673, 841], expanded: [1024, 768], large: [1440, 900] };
const ETAPAS = ['3-aprovado', '2-em-revisao', '1-rascunho'];

function args() {
  const a = process.argv.slice(2);
  const o = { modulo: a[0], limiar: null, so: null, plataforma: null };
  for (let i = 1; i < a.length; i += 2) o[a[i].replace(/^--/, '')] = a[i + 1];
  if (!o.modulo) throw new Error('informe o módulo, ex.: 01-identidade-e-familia');
  return o;
}

const raiz = spawnSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).stdout.trim();
const BASE = path.join(raiz, '06-qualidade/auditorias-de-desenvolvimento');
const sha = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: raiz, encoding: 'utf8' }).stdout.trim();

function resolverModulo(m) {
  const d = fs.readdirSync(BASE).find((x) => x === m || x.startsWith(m + '-') || x.endsWith('-' + m));
  if (!d) throw new Error(`módulo sem pasta de auditoria: ${m}`);
  return d;
}

function prototipo(moduloDesign, tela) {
  for (const etapa of ETAPAS) {
    const p = path.join(raiz, '05-design/telas', etapa, moduloDesign, tela, `${tela}.dc.html`);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

// Executado no navegador: compara duas imagens (data URLs) e devolve as notas e o mapa de diferenças.
async function compararNoNavegador({ protoUrl, implUrl, largura, busca, corte, DESFOQUE }) {
  const carregar = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
  const [p, m] = await Promise.all([carregar(protoUrl), carregar(implUrl)]);
  const W = Math.round(largura / 2);                          // metade da largura: rápido e estável
  const hP = Math.round(p.height * W / p.width);
  // corte: frações [topo, base] da captura do aparelho a descartar (barra de status e de gestos do sistema)
  const cT = Math.round(m.height * corte[0]), cB = Math.round(m.height * corte[1]);
  const mh = m.height - cT - cB;
  const hM2 = Math.round(mh * W / m.width);
  // Desfoque leve antes de comparar: tolera deslocamentos de poucos pixels e diferenças de renderização
  // do texto, mas ainda acusa elemento faltando, trocado de lugar ou de tamanho diferente.
  const pixels = (img, h, sy = 0, sh = img.height) => { const c = new OffscreenCanvas(W, h); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, h); x.filter = `blur(${DESFOQUE}px)`; x.drawImage(img, 0, sy, img.width, sh, 0, 0, W, h); return x.getImageData(0, 0, W, h).data; };
  const hM = hM2;
  const dp = pixels(p, hP), dm = pixels(m, hM, cT, mh);
  const lum = (d, n) => { const l = new Float32Array(n); for (let i = 0; i < n; i++) l[i] = 0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2]; return l; };
  const lp = lum(dp, W * hP), lm = lum(dm, W * hM);
  const C1 = (0.01 * 255) ** 2, C2 = (0.03 * 255) ** 2, J = 8, VAR_MIN = 9, DIF_FUNDO = 12;
  function ssim(off, mapa) {                                  // off: deslocamento vertical da implementação
    const y0 = Math.max(0, -off), y1 = Math.min(hP, hM - off);
    let soma = 0, n = 0, tot = 0;
    for (let y = y0; y + J <= y1; y += J / 2) {
      for (let x = 0; x + J <= W; x += J / 2) {
        tot++;
        let mx = 0, my = 0;
        for (let j = 0; j < J; j++) for (let i = 0; i < J; i++) { mx += lp[(y + j) * W + x + i]; my += lm[(y + j + off) * W + x + i]; }
        mx /= J * J; my /= J * J;
        let vx = 0, vy = 0, cxy = 0;
        for (let j = 0; j < J; j++) for (let i = 0; i < J; i++) {
          const a = lp[(y + j) * W + x + i] - mx, b = lm[(y + j + off) * W + x + i] - my;
          vx += a * a; vy += b * b; cxy += a * b;
        }
        vx /= J * J - 1; vy /= J * J - 1; cxy /= J * J - 1;
        // Só contam janelas com conteúdo: textura em alguma das imagens ou fundo de tom diferente.
        // Fundo liso igual nas duas (grande parte das telas largas) não infla a nota.
        if (vx <= VAR_MIN && vy <= VAR_MIN && Math.abs(mx - my) <= DIF_FUNDO) continue;
        const s = ((2 * mx * my + C1) * (2 * cxy + C2)) / ((mx * mx + my * my + C1) * (vx + vy + C2));
        soma += s; n++;
        if (mapa) mapa.push([x, y, s]);
      }
    }
    if (mapa) mapa.total = tot;
    return n ? soma / n : 0;
  }
  let melhor = { off: 0, s: -1 };
  const passo = 2, lim = Math.round(busca / 2);
  for (let off = -lim; off <= lim; off += passo) { const s = ssim(off); if (s > melhor.s) melhor = { off, s }; }
  const off = melhor.off, y0 = Math.max(0, -off), y1 = Math.min(hP, hM - off);
  const mapa = []; ssim(off, mapa);
  // Cor: histogramas RGB 4×4×4 só dos pixels das janelas com conteúdo (o fundo comum não conta)
  const mask = new Uint8Array(W * hP);
  for (const [mx, my] of mapa) for (let j = 0; j < J; j++) for (let i = 0; i < J; i++) mask[(my + j) * W + mx + i] = 1;
  const hist = (d, desl) => { const h = new Float64Array(64); let n = 0;
    for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) { if (!mask[y * W + x]) continue; const k = 4 * ((y + desl) * W + x); h[(d[k] >> 6) * 16 + (d[k + 1] >> 6) * 4 + (d[k + 2] >> 6)]++; n++; }
    return n ? h.map((v) => v / n) : h; };
  const hp = hist(dp, 0), hm = hist(dm, off);
  let cor = mapa.length ? 0 : 1; for (let i = 0; i < 64; i++) cor += Math.min(hp[i], hm[i]);
  const conteudo = mapa.total ? mapa.length / mapa.total : 0;
  // Mapa de diferenças: implementação em cinza claro, janelas divergentes em vermelho
  const c = new OffscreenCanvas(W, y1 - y0); const x = c.getContext('2d');
  x.filter = 'grayscale(1) opacity(.45)'; x.drawImage(m, 0, cT, m.width, mh, 0, -(y0 + off), W, hM); x.filter = 'none';
  for (const [mx, my, s] of mapa) { const a = Math.max(0, Math.min(1, (0.6 - s) / 0.6)); if (a > 0.1) { x.fillStyle = `rgba(214,40,57,${(a * 0.35).toFixed(3)})`; x.fillRect(mx + J / 4, my - y0 + J / 4, J / 2, J / 2); } }
  const blob = await c.convertToBlob({ type: 'image/png' });
  const buf = new Uint8Array(await blob.arrayBuffer()); let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return { ssim: melhor.s, cor, conteudo, deslocamento: off * 2, diff: btoa(bin) };
}

(async () => {
  const o = args();
  const mod = resolverModulo(o.modulo);
  const pasta = path.join(BASE, mod);
  const cfg = JSON.parse(fs.readFileSync(path.join(pasta, 'config.json'), 'utf8'));
  const limiar = Number(o.limiar || cfg.aderencia_minima || 0.75);
  const rot = JSON.parse(fs.readFileSync(path.join(pasta, 'roteiro-de-captura.json'), 'utf8')).capturas;
  const man = JSON.parse(fs.readFileSync(path.join(pasta, 'capturas.json'), 'utf8')).capturas;
  const moduloDesign = cfg.modulo_design || mod.replace(/^\d+-/, '');
  const so = o.so ? new Set(o.so.split(',')) : null;
  const saida = path.join(pasta, '_local/design');
  fs.mkdirSync(saida, { recursive: true });
  const jsonP = path.join(pasta, 'aderencia-design.json');
  const anterior = fs.existsSync(jsonP) ? JSON.parse(fs.readFileSync(jsonP, 'utf8')) : { comparacoes: [] };
  const resultado = new Map(anterior.comparacoes.map((c) => [c.arquivo, c]));

  const browser = await chromium.launch();
  const ctxProto = await browser.newContext({ locale: 'pt-BR', deviceScaleFactor: 1 });
  const ctxCalc = await browser.newContext();
  const calc = await ctxCalc.newPage();
  await calc.goto('about:blank');
  const cacheProto = new Map();
  let n = 0;
  for (const c of man) {
    if (c.tipo !== 'imagem' || !c.roteiro) continue;
    if (so && !so.has(c.roteiro)) continue;
    if (o.plataforma && c.plataforma !== o.plataforma) continue;
    const item = rot.find((r) => r.id === c.roteiro);
    const impl = path.join(pasta, '_local/midia', c.arquivo);
    if (!item || !fs.existsSync(impl)) continue;
    const tela = item.tela;
    const estado = (c.plataforma !== 'web' && item.estado_movel) || item.estado || '';
    const tamanho = TAMANHOS[c.tamanho] ? c.tamanho : 'compact';
    const tema = c.tema === 'escuro' ? 'dark' : 'light';
    const proto = prototipo(moduloDesign, tela);
    if (!proto) { console.log(`– ${c.arquivo}: sem protótipo da tela ${tela}`); continue; }
    const chave = `${tela}-${estado || 'padrao'}-${tamanho}-${tema}`;
    const protoPng = path.join(saida, `proto-${chave}.png`);
    if (!cacheProto.has(chave)) {
      const [w, h] = TAMANHOS[tamanho];
      const page = await ctxProto.newPage({ viewport: { width: w + 80, height: h + 400 } });
      const q = new URLSearchParams({ state: estado, size: tamanho, theme: tema });
      await page.goto(url.pathToFileURL(proto).href + '?' + q.toString(), { waitUntil: 'load' });
      const el = page.locator('.proto-screen').first();
      await el.waitFor({ timeout: 15000 });
      await page.waitForTimeout(400);
      await el.screenshot({ path: protoPng });
      await page.close();
      cacheProto.set(chave, protoPng);
    }
    const dataUrl = (p) => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
    const r = await calc.evaluate(compararNoNavegador, {
      protoUrl: dataUrl(protoPng), implUrl: dataUrl(impl), largura: TAMANHOS[tamanho][0], busca: c.plataforma === 'web' ? 8 : 48, DESFOQUE: Number(o.desfoque || 3),
      corte: c.plataforma === 'and' ? [0.052, 0.022] : c.plataforma === 'ios' ? [0.056, 0.035] : [0, 0],
    });
    const diffPng = path.join(saida, `diff-${c.arquivo.replace(/\.[a-z]+$/, '')}.png`);
    fs.writeFileSync(diffPng, Buffer.from(r.diff, 'base64'));
    const aderencia = Math.max(0, 0.7 * r.ssim + 0.3 * r.cor);
    resultado.set(c.arquivo, {
      arquivo: c.arquivo, plataforma: c.plataforma, roteiro: c.roteiro, tela, estado, tamanho, tema: c.tema || 'claro',
      prototipo: path.relative(raiz, proto), prototipo_img: path.basename(protoPng), diff_img: path.basename(diffPng),
      ssim: +r.ssim.toFixed(4), cor: +r.cor.toFixed(4), conteudo: +r.conteudo.toFixed(4), aderencia: +aderencia.toFixed(4), deslocamento: r.deslocamento,
      limiar, status: aderencia >= limiar ? 'ok' : 'abaixo', sha, comparado_em: new Date().toISOString().slice(0, 19),
    });
    n++;
    console.log(`${aderencia >= limiar ? '✓' : '✗'} ${c.arquivo}: ${(aderencia * 100).toFixed(1)}% (estrutura ${(r.ssim * 100).toFixed(1)}%, cor ${(r.cor * 100).toFixed(1)}%, conteúdo ${(r.conteudo * 100).toFixed(0)}% da tela)`);
  }
  await browser.close();
  const comparacoes = [...resultado.values()].filter((c) => man.some((m) => m.arquivo === c.arquivo))
    .sort((a, b) => a.arquivo.localeCompare(b.arquivo));
  fs.writeFileSync(jsonP, JSON.stringify({ modulo: mod, limiar, metodo: 'imagens com desfoque leve (3 px na metade da largura) e só regiões com conteúdo (janelas 8×8 com textura em alguma imagem ou fundo de tom diferente; fundo liso igual nas duas é ignorado): 0,7 × SSIM da luminância (alinhamento vertical) + 0,3 × interseção de histogramas RGB 4×4×4', atualizado: new Date().toISOString().slice(0, 19), comparacoes }, null, 2) + '\n');
  const abaixo = comparacoes.filter((c) => c.aderencia < limiar).length;
  console.log(`\n${n} comparação(ões) nesta rodada; ${comparacoes.length - abaixo}/${comparacoes.length} acima do limiar de ${(limiar * 100).toFixed(0)}%. Resultado em ${path.relative(raiz, jsonP)}`);
})().catch((e) => { console.error(e); process.exit(1); });
