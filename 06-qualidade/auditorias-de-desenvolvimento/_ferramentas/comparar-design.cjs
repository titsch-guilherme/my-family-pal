#!/usr/bin/env node
// Aderência ao design: compara cada captura da implementação com o protótipo aprovado da mesma tela,
// no mesmo estado, tamanho e tema (ADR-0044, pedido do responsável em 2026-12-10).
//
// Para cada imagem do manifesto `capturas.json` ligada a um item do roteiro:
//   1. abre o protótipo `05-design/telas/<etapa>/<modulo>/<Tela>/<Tela>.dc.html?state=<estado>&size=<tamanho>&theme=<tema>`
//      e captura só a tela do dispositivo (`.proto-screen`), sem a doca de controles;
//   2. descarta a barra de status e a de gestos das capturas de aparelho, normaliza as duas imagens para a
//      largura do protótipo e alinha na vertical (procura o melhor deslocamento em ±48 px);
//   3. calcula a aderência só sobre o conteúdo (o fundo da mesma cor nas duas imagens não conta), de 0 a 100%:
//      50% estrutura (SSIM da luminância nas janelas 8×8 com conteúdo) + 30% cobertura (componentes que faltam
//      ou sobram) + 20% cor (histogramas RGB do conteúdo e cor de fundo);
//   4. grava o protótipo e um mapa de diferenças em `<modulo>/_local/design/` e o resultado em
//      `<modulo>/aderencia-design.json` (versionado; só números e caminhos).
// O limiar mínimo vem de `config.json` (`aderencia_minima`, padrão 0,95) ou de `--limiar`.
//
// Uso (na raiz do repositório):
//   node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/comparar-design.cjs <modulo> [--limiar 0.75] [--so id1,id2] [--plataforma web|and|ios]
// Precisa do pacote `playwright` resolvível (global, NODE_PATH ou `pnpm dlx`).
'use strict';
const { chromium } = require('playwright');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const url = require('node:url');

const TAMANHOS = { compact: [390, 844], medium: [673, 841], expanded: [1024, 768], large: [1440, 900] };
const ETAPAS = ['3-aprovado', '2-em-revisao', '1-rascunho'];
// Nota só sobre o conteúdo (o fundo igual nas duas imagens não conta), pedido do responsável em 2026-12-10.
const PESOS = { estrutura: 0.5, cobertura: 0.3, cor: 0.2 };
const METODO = '0,5 × estrutura (SSIM da luminância nas janelas 8×8 com conteúdo em alguma das imagens, alinhamento vertical) + 0,3 × cobertura (conteúdo do protótipo presente na implementação e vice-versa, tolerância de 8 px: falta ou sobra de componente) + 0,2 × cor (histogramas RGB 4×4×4 só do conteúdo, mais a cor de fundo); áreas de fundo iguais não contam';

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
async function compararNoNavegador({ protoUrl, implUrl, largura, busca, corte }) {
  const carregar = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
  const [p, m] = await Promise.all([carregar(protoUrl), carregar(implUrl)]);
  const W = Math.round(largura / 2);                          // metade da largura: rápido e estável
  const hP = Math.round(p.height * W / p.width);
  // corte: frações [topo, base] da captura do aparelho a descartar (barra de status e de gestos do sistema)
  const cT = Math.round(m.height * corte[0]), cB = Math.round(m.height * corte[1]);
  const mh = m.height - cT - cB;
  const hM2 = Math.round(mh * W / m.width);
  const pixels = (img, h, sy = 0, sh = img.height) => { const c = new OffscreenCanvas(W, h); const x = c.getContext('2d'); x.drawImage(img, 0, sy, img.width, sh, 0, 0, W, h); return x.getImageData(0, 0, W, h).data; };
  const hM = hM2;
  const dp = pixels(p, hP), dm = pixels(m, hM, cT, mh);
  const lum = (d, n) => { const l = new Float32Array(n); for (let i = 0; i < n; i++) l[i] = 0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2]; return l; };
  const lp = lum(dp, W * hP), lm = lum(dm, W * hM);
  const C1 = (0.01 * 255) ** 2, C2 = (0.03 * 255) ** 2, J = 8;
  function ssim(off, mapa) {                                  // off: deslocamento vertical da implementação
    const y0 = Math.max(0, -off), y1 = Math.min(hP, hM - off);
    let soma = 0, n = 0;
    for (let y = y0; y + J <= y1; y += J / 2) {
      for (let x = 0; x + J <= W; x += J / 2) {
        let mx = 0, my = 0;
        for (let j = 0; j < J; j++) for (let i = 0; i < J; i++) { mx += lp[(y + j) * W + x + i]; my += lm[(y + j + off) * W + x + i]; }
        mx /= J * J; my /= J * J;
        let vx = 0, vy = 0, cxy = 0;
        for (let j = 0; j < J; j++) for (let i = 0; i < J; i++) {
          const a = lp[(y + j) * W + x + i] - mx, b = lm[(y + j + off) * W + x + i] - my;
          vx += a * a; vy += b * b; cxy += a * b;
        }
        vx /= J * J - 1; vy /= J * J - 1; cxy /= J * J - 1;
        const s = ((2 * mx * my + C1) * (2 * cxy + C2)) / ((mx * mx + my * my + C1) * (vx + vy + C2));
        soma += s; n++;
        if (mapa) mapa.push([x, y, s]);
      }
    }
    return n ? soma / n : 0;
  }
  let melhor = { off: 0, s: -1 };
  const passo = 2, lim = Math.round(busca / 2);
  for (let off = -lim; off <= lim; off += passo) { const s = ssim(off); if (s > melhor.s) melhor = { off, s }; }
  const off = melhor.off, y0 = Math.max(0, -off), y1 = Math.min(hP, hM - off);

  // Fundo de cada imagem: a cor mais frequente (balde de 4 bits por canal). Áreas de fundo iguais nas duas não contam:
  // numa tela grande quase tudo é fundo, e a nota ficava alta mesmo com o conteúdo muito diferente.
  const fundo = (d, n) => { const h = new Map(); for (let i = 0; i < n; i++) { const k = ((d[4 * i] >> 4) << 8) | ((d[4 * i + 1] >> 4) << 4) | (d[4 * i + 2] >> 4); h.set(k, (h.get(k) || 0) + 1); }
    let mk = 0, mv = -1; for (const [k, v] of h) if (v > mv) { mk = k; mv = v; }
    let r = 0, g = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { const k = ((d[4 * i] >> 4) << 8) | ((d[4 * i + 1] >> 4) << 4) | (d[4 * i + 2] >> 4); if (k === mk) { r += d[4 * i]; g += d[4 * i + 1]; b += d[4 * i + 2]; c++; } }
    return [r / c, g / c, b / c]; };
  const fP = fundo(dp, W * hP), fM = fundo(dm, W * hM);
  const eFundo = (d, k, f) => Math.max(Math.abs(d[k] - f[0]), Math.abs(d[k + 1] - f[1]), Math.abs(d[k + 2] - f[2])) <= 14;
  // Janela 8×8 com conteúdo: algum pixel fora do fundo (texto, borda, superfície de outra cor).
  const conteudo = (d, f, yy, x) => { let n = 0; for (let j = 0; j < J; j++) for (let i = 0; i < J; i++) if (!eFundo(d, 4 * ((yy + j) * W + x + i), f)) n++; return n >= 3; };
  const mapa = []; ssim(off, mapa);
  const jan = mapa.map(([x, y, s]) => ({ x, y, s, p: conteudo(dp, fP, y, x), m: conteudo(dm, fM, y + off, x) }));
  const grade = (k) => new Set(jan.filter((w) => w[k]).map((w) => `${w.x},${w.y}`));
  const gP = grade('p'), gM = grade('m');
  // Tolerância de posição: uma janela vizinha (4 px na escala de comparação) ainda conta como coincidente.
  const perto = (g, w) => { for (let dy = -8; dy <= 8; dy += 4) for (let dx = -8; dx <= 8; dx += 4) if (g.has(`${w.x + dx},${w.y + dy}`)) return true; return false; };
  const soP = jan.filter((w) => w.p && !perto(gM, w)), soM = jan.filter((w) => w.m && !perto(gP, w));
  const nP = gP.size, nM = gM.size;
  // Cobertura: quanto do conteúdo do protótipo aparece na implementação e vice-versa (falta e sobra de componentes).
  const cobertura = nP + nM ? 1 - (soP.length + soM.length) / (nP + nM) : 1;
  const uniao = jan.filter((w) => w.p || w.m);
  const estrutura = uniao.length ? uniao.reduce((a, w) => a + Math.max(0, w.s), 0) / uniao.length : melhor.s;
  // Cor: histogramas RGB 4×4×4 só dos pixels de conteúdo (fora do fundo de cada imagem), mais a distância entre os fundos.
  const hist = (d, f, ya, yb) => { const h = new Float64Array(64); let n = 0;
    for (let y = ya; y < yb; y++) for (let x = 0; x < W; x++) { const k = 4 * (y * W + x); if (eFundo(d, k, f)) continue; h[(d[k] >> 6) * 16 + (d[k + 1] >> 6) * 4 + (d[k + 2] >> 6)]++; n++; }
    return n ? h.map((v) => v / n) : h; };
  const hp = hist(dp, fP, y0, y1), hm = hist(dm, fM, y0 + off, y1 + off);
  let corConteudo = 0; for (let i = 0; i < 64; i++) corConteudo += Math.min(hp[i], hm[i]);
  const corFundo = 1 - Math.min(1, Math.hypot(fP[0] - fM[0], fP[1] - fM[1], fP[2] - fM[2]) / 120);
  const cor = 0.8 * corConteudo + 0.2 * corFundo;
  // Mapa de diferenças: implementação em cinza; vermelho = estrutura divergente; laranja = sobra na implementação;
  // azul = falta (está no protótipo e não na implementação).
  const c = new OffscreenCanvas(2 * W, 2 * (y1 - y0)); const x = c.getContext('2d'); x.scale(2, 2);   // mapa na largura real
  x.filter = 'grayscale(1) opacity(.45)'; x.drawImage(m, 0, cT, m.width, mh, 0, -(y0 + off), W, hM); x.filter = 'none';
  for (const w of uniao) { const a = Math.max(0, Math.min(1, (0.6 - w.s) / 0.6)); if (a > 0.1) { x.fillStyle = `rgba(214,40,57,${(a * 0.35).toFixed(3)})`; x.fillRect(w.x + J / 4, w.y - y0 + J / 4, J / 2, J / 2); } }
  x.fillStyle = 'rgba(234,120,20,.45)'; for (const w of soM) x.fillRect(w.x, w.y - y0, J / 2, J / 2);
  x.fillStyle = 'rgba(40,90,220,.45)'; for (const w of soP) x.fillRect(w.x, w.y - y0, J / 2, J / 2);
  const blob = await c.convertToBlob({ type: 'image/png' });
  const buf = new Uint8Array(await blob.arrayBuffer()); let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return { ssim: estrutura, cobertura, cor, deslocamento: off * 2, conteudo: uniao.length / Math.max(1, jan.length),
           falta: nP ? soP.length / nP : 0, sobra: nM ? soM.length / nM : 0, diff: btoa(bin) };
}

(async () => {
  const o = args();
  const mod = resolverModulo(o.modulo);
  const pasta = path.join(BASE, mod);
  const cfg = JSON.parse(fs.readFileSync(path.join(pasta, 'config.json'), 'utf8'));
  const limiar = Number(o.limiar || cfg.aderencia_minima || 0.95);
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
      protoUrl: dataUrl(protoPng), implUrl: dataUrl(impl), largura: TAMANHOS[tamanho][0], busca: c.plataforma === 'web' ? 8 : 48,
      // Roborazzi renderiza só o app (sem barras do sistema); swift-snapshot-testing reserva a área segura do iPhone.
      corte: c.origem === 'roborazzi' ? [0, 0] : c.plataforma === 'and' ? [0.052, 0.022] : c.plataforma === 'ios' ? [0.056, 0.035] : [0, 0],
    });
    const diffPng = path.join(saida, `diff-${c.arquivo.replace(/\.[a-z]+$/, '')}.png`);
    fs.writeFileSync(diffPng, Buffer.from(r.diff, 'base64'));
    const aderencia = Math.max(0, PESOS.estrutura * r.ssim + PESOS.cobertura * r.cobertura + PESOS.cor * r.cor);
    resultado.set(c.arquivo, {
      arquivo: c.arquivo, plataforma: c.plataforma, roteiro: c.roteiro, tela, estado, tamanho, tema: c.tema || 'claro',
      prototipo: path.relative(raiz, proto), prototipo_img: path.basename(protoPng), diff_img: path.basename(diffPng),
      ssim: +r.ssim.toFixed(4), cobertura: +r.cobertura.toFixed(4), cor: +r.cor.toFixed(4), falta: +r.falta.toFixed(4), sobra: +r.sobra.toFixed(4), conteudo: +r.conteudo.toFixed(4), aderencia: +aderencia.toFixed(4), deslocamento: r.deslocamento,
      limiar, status: aderencia >= limiar ? 'ok' : 'abaixo', sha, comparado_em: new Date().toISOString().slice(0, 19),
    });
    n++;
    console.log(`${aderencia >= limiar ? '✓' : '✗'} ${c.arquivo}: ${(aderencia * 100).toFixed(1)}% (estrutura ${(r.ssim * 100).toFixed(1)}%, cobertura ${(r.cobertura * 100).toFixed(1)}%, cor ${(r.cor * 100).toFixed(1)}%)`);
  }
  await browser.close();
  const comparacoes = [...resultado.values()].filter((c) => man.some((m) => m.arquivo === c.arquivo))
    .sort((a, b) => a.arquivo.localeCompare(b.arquivo));
  fs.writeFileSync(jsonP, JSON.stringify({ modulo: mod, limiar, metodo: METODO, atualizado: new Date().toISOString().slice(0, 19), comparacoes }, null, 2) + '\n');
  const abaixo = comparacoes.filter((c) => c.aderencia < limiar).length;
  console.log(`\n${n} comparação(ões) nesta rodada; ${comparacoes.length - abaixo}/${comparacoes.length} acima do limiar de ${(limiar * 100).toFixed(0)}%. Resultado em ${path.relative(raiz, jsonP)}`);
})().catch((e) => { console.error(e); process.exit(1); });
