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
//      fundo não pareçam aderentes. Nota = 50% estrutura (SSIM da luminância) + 30% layout
//      (cobertura das áreas com conteúdo) + 20% cor (histogramas RGB), de 0 a 100%; e aponta divergências
//      localizadas (bloco ≥ 2% da tela com componente a mais, faltando ou fundo de outro tom), que reprovam;
//   4. grava o protótipo e um mapa de diferenças na pasta de imagens (`design/`, DEC-602) e o resultado em
//      `<modulo>/aderencia-design.json` (versionado; só números e caminhos).
// O limiar mínimo vem de `config.json` (`aderencia_minima`, padrão 0,75) ou de `--limiar`.
//
// Uso (na raiz do repositório):
//   node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/comparar-design.cjs <modulo> [--limiar 0.75] [--so id1,id2] [--plataforma web|and|ios] [--desfoque 3]
// Precisa do pacote `playwright` resolvível (global, NODE_PATH ou `pnpm dlx`).
'use strict';
const { chromium } = require('playwright');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const servir = require('./servir-repositorio.cjs');
const { rolarAte } = require('./rolagem.cjs');

const AREA_MIN = 0.02;   // divergência localizada a partir de 2% da tela
const PESOS = { estrutura: 0.5, layout: 0.3, cor: 0.2 };
const TAMANHOS = { compact: [390, 844], medium: [673, 841], expanded: [1024, 768], large: [1440, 900] };
// Geometria real dos aparelhos das capturas do Maestro, pela resolução da captura em pixels: escala, largura lógica
// e as barras do sistema (status no topo, indicador de início ou gestos embaixo), em pt/dp. A captura é cortada nas
// barras e o protótipo é aberto na largura lógica do aparelho e na altura da área do app, para que o texto quebre
// igual e só a área do app seja comparada. Resolução fora da tabela: corte em frações, como antes.
const APARELHOS = {
  '1206x2622': { nome: 'iPhone 17 Pro / 18 Pro', escala: 3, largura: 402, altura: 874, topo: 62, base: 34 },
  '1320x2868': { nome: 'iPhone 17 Pro Max / 18 Pro Max', escala: 3, largura: 440, altura: 956, topo: 62, base: 34 },
  '1179x2556': { nome: 'iPhone 15 / 16 / 17', escala: 3, largura: 393, altura: 852, topo: 59, base: 34 },
  '1170x2532': { nome: 'iPhone 12 a 14', escala: 3, largura: 390, altura: 844, topo: 47, base: 34 },
  '1080x2424': { nome: 'Pixel 9 (420 dpi; emulador sdk_gphone64, barras medidas no dumpsys)', escala: 2.625, largura: 411, altura: 923, topo: 54, base: 24 },
};
// O que um fluxo de ponta a ponta capturou (Maestro, jornadas do Playwright) prova a execução, não o desenho: a
// comparação usa só capturas de estado (ADR-0066, DEC-225). Enquanto um estado ainda não tem captura de estado numa
// plataforma, a do fluxo antigo segue comparada, para ele não ficar sem comparação. Mesma lista no auditoria_dev.py.
const ORIGENS_DE_EXECUCAO = new Set(['maestro', 'playwright-e2e']);
function tamanhoPng(arq) { const b = fs.readFileSync(arq); return [b.readUInt32BE(16), b.readUInt32BE(20)]; }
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
// auditoria_dev.py needs Python 3.12+; the python3 of macOS is 3.9.
const PY = process.env.MFP_PYTHON || (spawnSync('python3.14', ['--version']).status === 0 ? 'python3.14' : 'python3');
// Pasta de imagens da máquina, fora do repositório (DEC-602): a regra mora só no auditoria_dev.py.
function pastaImagens(mod, tipo) {
  const r = spawnSync(PY, ['-I', path.join(BASE, '_ferramentas/auditoria_dev.py'), 'pasta-imagens', mod, tipo], { cwd: raiz, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout || String(r.error));
  return r.stdout.trim();
}
const sha = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: raiz, encoding: 'utf8' }).stdout.trim();

function resolverModulo(m) {
  const d = fs.readdirSync(BASE).find((x) => x === m || x.startsWith(m + '-') || x.endsWith('-' + m));
  if (!d) throw new Error(`módulo sem pasta de auditoria: ${m}`);
  return d;
}

function prototipo(moduloDesign, tela) {
  // `tela` com módulo ("compartilhado/NavegacaoPrincipal"): a tela é de outro módulo de design, como a navegação do 00
  // que o Início (07) reusa para os atalhos.
  const i = tela.indexOf('/');
  if (i > 0) { moduloDesign = tela.slice(0, i); tela = tela.slice(i + 1); }
  for (const etapa of ETAPAS) {
    const p = path.join(raiz, '05-design/telas', etapa, moduloDesign, tela, `${tela}.dc.html`);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

// Executado no navegador: compara duas imagens (data URLs) e devolve as notas e o mapa de diferenças.
async function compararNoNavegador({ protoUrl, implUrl, largura, busca, corte, mascara = [0, 0], esquerda = [0, 0], DESFOQUE, AREA_MIN }) {
  const carregar = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
  const [p, m] = await Promise.all([carregar(protoUrl), carregar(implUrl)]);
  const W = Math.round(largura / 2);                          // metade da largura: rápido e estável
  // esquerda: px a descartar à esquerda de cada imagem [protótipo, implementação] (a navegação, quando o protótipo
  // desenha outra que a do 00-compartilhado; as duas ficam com a mesma largura de conteúdo).
  const [eP, eM] = esquerda;
  const hP = Math.round(p.height * W / (p.width - eP));
  // corte: frações [topo, base] da captura do aparelho a descartar (barra de status e de gestos do sistema)
  const cT = Math.round(m.height * corte[0]), cB = Math.round(m.height * corte[1]);
  const mh = m.height - cT - cB;
  const hM2 = Math.round(mh * W / (m.width - eM));
  // Desfoque leve antes de comparar: tolera deslocamentos de poucos pixels e diferenças de renderização
  // do texto, mas ainda acusa elemento faltando, trocado de lugar ou de tamanho diferente.
  const pixels = (img, h, sy = 0, sh = img.height, sx = 0) => { const c = new OffscreenCanvas(W, h); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, h); x.filter = `blur(${DESFOQUE}px)`; x.drawImage(img, sx, sy, img.width - sx, sh, 0, 0, W, h); return x.getImageData(0, 0, W, h).data; };
  const hM = hM2;
  const dp = pixels(p, hP, 0, p.height, eP), dm = pixels(m, hM, cT, mh, eM);
  // mascara: frações [topo, base] pintadas de branco nas duas imagens (fundo liso igual é ignorado): as barras do
  // sistema ficam fora da nota sem mudar a geometria da tela.
  const pintar = (d, h) => { const t = Math.round(h * mascara[0]), b = h - Math.round(h * mascara[1]); for (let y = 0; y < h; y++) if (y < t || y >= b) for (let x = 0; x < W; x++) { const i = 4 * (y * W + x); d[i] = d[i + 1] = d[i + 2] = 255; } };
  if (mascara[0] || mascara[1]) { pintar(dp, hP); pintar(dm, hM); }
  const lum = (d, n) => { const l = new Float32Array(n); for (let i = 0; i < n; i++) l[i] = 0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2]; return l; };
  const lp = lum(dp, W * hP), lm = lum(dm, W * hM);
  const C1 = (0.005 * 255) ** 2, C2 = (0.01 * 255) ** 2, J = 8, VAR_MIN = 2, DIF_FUNDO = 6, DIF_TOM = 8;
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
        if (mapa) { mapa.mp.push(vx > VAR_MIN ? 1 : 0); mapa.mm.push(vy > VAR_MIN ? 1 : 0); mapa.tom.push(vx <= VAR_MIN && vy <= VAR_MIN && Math.abs(mx - my) > DIF_TOM ? 1 : 0); }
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
  const mapa = []; mapa.mp = []; mapa.mm = []; mapa.tom = []; ssim(off, mapa);
  // Cor: histogramas RGB 4×4×4 só dos pixels das janelas com conteúdo (o fundo comum não conta)
  const mask = new Uint8Array(W * hP);
  for (const [mx, my] of mapa) for (let j = 0; j < J; j++) for (let i = 0; i < J; i++) mask[(my + j) * W + mx + i] = 1;
  const hist = (d, desl) => { const h = new Float64Array(64); let n = 0;
    for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) { if (!mask[y * W + x]) continue; const k = 4 * ((y + desl) * W + x); h[(d[k] >> 6) * 16 + (d[k + 1] >> 6) * 4 + (d[k + 2] >> 6)]++; n++; }
    return n ? h.map((v) => v / n) : h; };
  const hp = hist(dp, 0), hm = hist(dm, off);
  let cor = mapa.length ? 0 : 1; for (let i = 0; i < 64; i++) cor += Math.min(hp[i], hm[i]);
  const conteudo = mapa.total ? mapa.length / mapa.total : 0;
  // Layout: onde há conteúdo em cada imagem (máscaras por janela, com tolerância de uma janela em volta).
  // Pega o que a SSIM das regiões em comum não vê: barra lateral que sumiu, cartões em outra largura ou posição.
  const colunas = Math.floor((W - J) / (J / 2)) + 1, linhas = Math.ceil(mapa.mp.length / colunas);
  const dilatar = (mk) => mk.map((_, i) => { const r0 = Math.floor(i / colunas), c0 = i % colunas;
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) { const rr = r0 + dr, cc = c0 + dc;
      if (rr >= 0 && rr < linhas && cc >= 0 && cc < colunas && mk[rr * colunas + cc]) return 1; } return 0; });
  const dp2 = dilatar(mapa.mp), dm2 = dilatar(mapa.mm);
  let cobreP = 0, nP = 0, cobreM = 0, nM = 0;
  for (let i = 0; i < mapa.mp.length; i++) {
    if (mapa.mp[i]) { nP++; if (dm2[i]) cobreP++; }
    if (mapa.mm[i]) { nM++; if (dp2[i]) cobreM++; }
  }
  const layout = (nP || nM) ? ((nP ? cobreP / nP : 1) + (nM ? cobreM / nM : 1)) / 2 : 1;
  // Divergências localizadas: blocos conectados onde só uma das imagens tem conteúdo (componente a mais ou
  // faltando) ou o fundo tem outro tom. A média dilui um componente inteiro a mais; aqui ele aparece sozinho.
  const tipoJ = mapa.mp.map((_, i) => (mapa.mm[i] && !dp2[i]) ? 'a mais' : (mapa.mp[i] && !dm2[i]) ? 'faltando' : mapa.tom[i] ? 'tom diferente' : '');
  const visto = new Uint8Array(tipoJ.length), regioes = [];
  for (let i = 0; i < tipoJ.length; i++) {
    if (!tipoJ[i] || visto[i]) continue;
    const fila = [i]; visto[i] = 1; let n = 0, r0 = 1e9, r1 = -1, c0 = 1e9, c1 = -1; const cont = {};
    while (fila.length) {
      const k = fila.pop(); n++; cont[tipoJ[k]] = (cont[tipoJ[k]] || 0) + 1;
      const rr = Math.floor(k / colunas), cc = k % colunas;
      r0 = Math.min(r0, rr); r1 = Math.max(r1, rr); c0 = Math.min(c0, cc); c1 = Math.max(c1, cc);
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const r2 = rr + dr, c2 = cc + dc, k2 = r2 * colunas + c2;
        if (r2 >= 0 && r2 < linhas && c2 >= 0 && c2 < colunas && tipoJ[k2] && !visto[k2]) { visto[k2] = 1; fila.push(k2); }
      }
    }
    const area = n / tipoJ.length;
    if (area >= AREA_MIN && (r1 - r0 + 1) >= 3 && (c1 - c0 + 1) >= 3) {
      const tipo = Object.entries(cont).sort((a, b) => b[1] - a[1])[0][0];
      const yy = (r) => (y0 + r * J / 2) / hP;
      regioes.push({ tipo, area: +area.toFixed(4), x: +(c0 * J / 2 / W).toFixed(3), y: +yy(r0).toFixed(3),
        w: +(((c1 - c0) * J / 2 + J) / W).toFixed(3), h: +(((r1 - r0) * J / 2 + J) / hP).toFixed(3) });
    }
  }
  regioes.sort((a, b) => b.area - a.area);
  // Mapa de diferenças: implementação em cinza claro, janelas divergentes em vermelho
  const c = new OffscreenCanvas(W, y1 - y0); const x = c.getContext('2d');
  x.filter = 'grayscale(1) opacity(.45)'; x.drawImage(m, eM, cT, m.width - eM, mh, 0, -(y0 + off), W, hM); x.filter = 'none';
  for (const [mx, my, s] of mapa) { const a = Math.max(0, Math.min(1, (0.6 - s) / 0.6)); if (a > 0.1) { x.fillStyle = `rgba(214,40,57,${(a * 0.35).toFixed(3)})`; x.fillRect(mx + J / 4, my - y0 + J / 4, J / 2, J / 2); } }
  const COR_REG = { 'a mais': '#1f6feb', 'faltando': '#d97706', 'tom diferente': '#8250df' };
  x.lineWidth = 2;
  for (const g of regioes) { x.strokeStyle = COR_REG[g.tipo]; x.strokeRect(g.x * W, g.y * hP - y0, g.w * W, g.h * hP); }
  const blob = await c.convertToBlob({ type: 'image/png' });
  const buf = new Uint8Array(await blob.arrayBuffer()); let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return { ssim: melhor.s, cor, layout, regioes, conteudo, deslocamento: off * 2, diff: btoa(bin) };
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
  const saida = pastaImagens(mod, 'design');
  const midia = pastaImagens(mod, 'midia');
  const jsonP = path.join(pasta, 'aderencia-design.json');
  const anterior = fs.existsSync(jsonP) ? JSON.parse(fs.readFileSync(jsonP, 'utf8')) : { comparacoes: [] };
  const resultado = new Map(anterior.comparacoes.map((c) => [c.arquivo, c]));

  const browser = await chromium.launch();
  const ctxProto = await browser.newContext({ locale: 'pt-BR', deviceScaleFactor: 1 });
  const ctxCalc = await browser.newContext();
  const calc = await ctxCalc.newPage();
  await calc.goto('about:blank');
  const servidor = await servir();
  const enderecoDe = (arquivo) => `http://127.0.0.1:${servidor.address().port}/${path.relative(raiz, arquivo).split(path.sep).map(encodeURIComponent).join('/')}`;
  const cacheProto = new Map();
  let n = 0;
  const comEstado = new Set(man.filter((c) => c.tipo === 'imagem' && c.roteiro && !ORIGENS_DE_EXECUCAO.has(c.origem)).map((c) => `${c.roteiro}|${c.plataforma}`));
  for (const c of man) {
    if (c.tipo !== 'imagem' || !c.roteiro) continue;
    if (ORIGENS_DE_EXECUCAO.has(c.origem) && comEstado.has(`${c.roteiro}|${c.plataforma}`)) { resultado.delete(c.arquivo); continue; }
    if (so && !so.has(c.roteiro)) continue;
    if (o.plataforma && c.plataforma !== o.plataforma) continue;
    const item = rot.find((r) => r.id === c.roteiro);
    const impl = path.join(midia, c.arquivo);
    if (!item || !fs.existsSync(impl)) continue;
    // `so_evidencia`: nessa plataforma a captura só prova o fluxo, sem nota (ex.: folha de compartilhar do sistema).
    if ((item.so_evidencia || []).includes(c.plataforma)) { resultado.delete(c.arquivo); continue; }
    const tamanho = TAMANHOS[c.tamanho] ? c.tamanho : 'compact';
    // `design_por_tamanho`: noutro tamanho a tela segue outro protótipo aprovado (ex.: a lista-detalhe do
    // FamiliaAdaptativa em expanded/large); `navegacao` = largura da navegação no protótipo e na implementação,
    // descartada das duas (a navegação é do 00-compartilhado) com o protótipo aberto na mesma largura de conteúdo.
    // `design_por_plataforma`: numa plataforma a tela segue outro estado (ou outra tela) do protótipo, só onde o
    // sistema impõe algo que o app não controla (folha de compartilhar nativa, teclado, voltar) ou o produto decidiu
    // diferente por plataforma. Chaves: web, and (ou android), ios. Sem entrada, vale o protótipo único.
    // Precedência: design_por_tamanho > design_por_plataforma > estado_movel/estado do item.
    const dpp = item.design_por_plataforma || {};
    // `origem` (opcional) limita a entrada a um tipo de captura (ex.: só as do Maestro, que abrem o app com sessão).
    const dp0 = dpp[c.plataforma] || (c.plataforma === 'and' ? dpp.android : null) || {};
    const daPlat = !dp0.origem || dp0.origem === c.origem ? dp0 : {};
    const outro = (item.design_por_tamanho || {})[tamanho] || {};
    const tela = outro.tela || daPlat.tela || item.tela;
    const estado = outro.estado ?? daPlat.estado ?? ((c.plataforma !== 'web' && item.estado_movel) || item.estado || '');
    const nav = c.plataforma === 'web' && outro.navegacao ? outro.navegacao : null;
    const tema = c.tema === 'escuro' ? 'dark' : 'light';
    const proto = prototipo(moduloDesign, tela);
    if (!proto) { console.log(`– ${c.arquivo}: sem protótipo da tela ${tela}`); continue; }
    // The iPhone's interface tests also photograph the device; a rendered screen has none of these sizes.
    const aparelho = (c.origem === 'maestro' || c.origem === 'xctest-render') && tamanho === 'compact' ? APARELHOS[tamanhoPng(impl).join('x')] : null;
    // Captura do aparelho (Android e iOS): só a área do app. A captura perde as barras do sistema e o protótipo abre na
    // área do app (largura lógica × altura sem barras): a moldura do protótipo é a área do app, e as margens das telas
    // de entrada (36/32) contam da área segura (decisão do responsável em 2026-12-11).
    const modos = aparelho ? [
      { nome: 'cortadas', tela_app: [aparelho.largura, aparelho.altura - aparelho.topo - aparelho.base], corte: [aparelho.topo / aparelho.altura, aparelho.base / aparelho.altura], mascara: [0, 0] },
    ] : [{ nome: null, tela_app: null, corte: null, mascara: [0, 0] }];
    let r = null, protoPng = null, modo = null;
    for (const md of modos) {
    const tela_app = md.tela_app;
    // `prototipo_ocultar` (no item do roteiro): seletores de anotações do protótipo que não são a tela (ex.: a nota de
    // que o selo da loja é um marcador). Ficam ocultas só na imagem do protótipo; a lista fica declarada no roteiro.
    const ocultar = (item.prototipo_ocultar || []).join(',');
    // O protótipo recebe a plataforma da captura (`plataforma=web|and|ios`): o que só uma plataforma desenha (ex.: o
    // botão "Atualizar" da TopBar larga, só no web-app, APP-P-09) aparece só na comparação dela. Protótipo que não lê o
    // parâmetro desenha igual para as três.
    // The capture that opens the keyboard leaves the field focused; the prototype gets the same focus, by the same name.
    const campoComFoco = c.plataforma === 'web' ? (item.web?.passos || []).findLast((p) => p.teclado)?.teclado : undefined;
    // Item capturado com menos movimento: o protótipo também, senão o brilho do esqueleto para em outro ponto.
    const parado = c.plataforma === 'web' && item.web?.movimento_reduzido === true;
    const chave = `${tela}-${estado || 'padrao'}-${tamanho}-${tema}-${c.plataforma}${nav ? `-nav${nav.prototipo}` : ''}${tela_app ? `-${tela_app.join('x')}` : ''}${ocultar || campoComFoco || item.rolar_ate ? `-${item.id}` : ''}${parado ? '-parado' : ''}`;
    const pPng = path.join(saida, `proto-${chave}.png`);
    if (!cacheProto.has(chave)) {
      const protoPng = pPng;
      const [w, h] = TAMANHOS[tamanho];
      // BrowserContext.newPage() não aceita opções: o viewport vai à parte. Sem isso o protótipo abre em 1280 px e as
      // regras @media (min-width: 600px) da folha de referência valem até no tamanho compacto (margens de 24 px).
      const page = await ctxProto.newPage();
      await page.setViewportSize({ width: w + 80, height: h + 400 });
      if (parado) await page.emulateMedia({ reducedMotion: 'reduce' });
      // `prototipo_opcoes` (na config do módulo): opções do protótipo para a plataforma, por tela. Ex.: `campo=texto`
      // enquanto a plataforma não tem foto e ditado no assistente.
      const opcoes = cfg.prototipo_opcoes?.[c.plataforma]?.[tela];
      const q = new URLSearchParams({ state: estado, size: tamanho, theme: tema, plataforma: c.plataforma, ...opcoes });
      await page.goto(enderecoDe(proto) + '?' + q.toString(), { waitUntil: 'load' });
      // Captura do aparelho: a moldura do protótipo toma a largura lógica do aparelho e a altura da área do app.
      if (tela_app) await page.addStyleTag({ content: `.proto--adaptive[data-size] { --proto-w: ${tela_app[0]}px !important; --proto-h: ${tela_app[1]}px !important; }` });
      // A barra do navegador simulada (proto-browser-bar) é a moldura do navegador, não a página: fica fora, como o proto-dock.
      await page.addStyleTag({ content: `.proto-browser-bar${ocultar ? ',' + ocultar : ''} { display: none !important; }` });
      await page.waitForTimeout(600);
      const el = page.locator('.proto-screen').first();
      if (await el.count()) {
        await el.waitFor({ timeout: 15000 });
        if (campoComFoco) await el.getByRole('textbox', { name: campoComFoco, exact: true }).focus();
        // `rolar_ate`: o protótipo para na mesma posição da captura.
        if (item.rolar_ate) await rolarAte(el, item.rolar_ate);
        await page.waitForTimeout(400);
        await el.screenshot({ path: protoPng });
      } else if (cfg.web && cfg.web.pagina_inteira) {
        // Páginas fluidas e longas (landing, landing-size.js): sem moldura de aparelho. A janela na largura exata do
        // tamanho abre a página sem a moldura; a barra "Protótipo" sai (dock=0 e CSS) e a captura é da página inteira.
        await page.setViewportSize({ width: w, height: h });
        q.set('dock', '0');
        await page.goto(enderecoDe(proto) + '?' + q.toString(), { waitUntil: 'load' });
        // O segundo `goto` descarta o estilo aplicado acima: `prototipo_ocultar` entra de novo aqui.
        await page.addStyleTag({ content: `.proto-dock,.lp-dock-pill${ocultar ? ',' + ocultar : ''}{display:none!important}` });
        await page.waitForTimeout(1200);
        await page.screenshot({ path: protoPng, fullPage: true });
      } else {
        // Protótipo que responde à largura da janela (sem moldura de aparelho): a janela é a tela; os controles
        // do protótipo (proto-dock) não fazem parte dela.
        const wp = nav ? w - nav.implementacao + nav.prototipo : w;
        await page.setViewportSize({ width: wp, height: h });
        // Com `landing-size.js` (telas do backoffice), a janela folgada abriu a página dentro da moldura de tamanho: na
        // largura exata ela reabre sem a moldura.
        if (await page.evaluate(() => Boolean(window.mfpLandingSize))) {
          await page.goto(enderecoDe(proto) + '?' + q.toString(), { waitUntil: 'load' });
          await page.waitForTimeout(600);
        }
        // `prototipo_ocultar` de novo: reabrir a página descarta o estilo aplicado acima.
        await page.addStyleTag({ content: `.proto-dock${ocultar ? ',' + ocultar : ''} { display: none !important; }` });
        if (item.rolar_ate) await rolarAte(page.locator('body'), item.rolar_ate);
        await page.waitForTimeout(400);
        await page.screenshot({ path: protoPng });
      }
      await page.close();
      cacheProto.set(chave, protoPng);
    }
    const dataUrl = (p) => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
    const ri = await calc.evaluate(compararNoNavegador, {
      protoUrl: dataUrl(pPng), mascara: md.mascara, implUrl: dataUrl(impl), largura: (tela_app ? tela_app[0] : TAMANHOS[tamanho][0]) - (nav ? nav.implementacao : 0), busca: c.plataforma === 'web' ? 8 : 48, DESFOQUE: Number(o.desfoque || 3), AREA_MIN,
      // Roborazzi renderiza só o app (sem barras do sistema). swift-snapshot-testing renderiza a tela inteira do iPhone
      // (390×844, como a moldura do protótipo) com a área segura vazia, sem barra de status nem de gestos: cortar
      // encurtaria só a captura (9%) e desalinharia o que é ancorado embaixo. Só capturas do aparelho têm barras
      // (decisão do responsável em 2026-12-11: nativas do iOS medidas como as do Android, sem corte).
      // Capturas do aparelho (Maestro): corta as barras do sistema pela geometria real (APARELHOS).
      corte: md.corte || (['roborazzi', 'swift-snapshot-testing', 'xctest-render'].includes(c.origem) ? [0, 0]
        : c.plataforma === 'and' ? [0.052, 0.022] : c.plataforma === 'ios' ? [0.056, 0.035] : [0, 0]),
      esquerda: nav ? [nav.prototipo, nav.implementacao] : [0, 0],
    });
    const nota = (x) => PESOS.estrutura * x.ssim + PESOS.layout * x.layout + PESOS.cor * x.cor - (x.regioes.length ? 1 : 0);
    if (!r || nota(ri) > nota(r)) { r = ri; protoPng = pPng; modo = md.nome; }
    }
    const diffPng = path.join(saida, `diff-${c.arquivo.replace(/\.[a-z]+$/, '')}.png`);
    fs.writeFileSync(diffPng, Buffer.from(r.diff, 'base64'));
    const aderencia = Math.max(0, PESOS.estrutura * r.ssim + PESOS.layout * r.layout + PESOS.cor * r.cor);
    resultado.set(c.arquivo, {
      arquivo: c.arquivo, plataforma: c.plataforma, roteiro: c.roteiro, tela, estado, tamanho, tema: c.tema || 'claro',
      prototipo: path.relative(raiz, proto), prototipo_img: path.basename(protoPng), diff_img: path.basename(diffPng),
      ssim: +r.ssim.toFixed(4), layout: +r.layout.toFixed(4), cor: +r.cor.toFixed(4), conteudo: +r.conteudo.toFixed(4), aderencia: +aderencia.toFixed(4), deslocamento: r.deslocamento,
      ...(aparelho ? { aparelho: aparelho.nome, barras: modo } : {}), regioes: r.regioes, limiar, status: aderencia >= limiar && !r.regioes.length ? 'ok' : 'abaixo', sha, comparado_em: new Date().toISOString().slice(0, 19),
    });
    n++;
    console.log(`${aderencia >= limiar && !r.regioes.length ? '✓' : '✗'} ${c.arquivo}: ${(aderencia * 100).toFixed(1)}%${r.regioes.length ? ' · ' + r.regioes.map((g) => `${g.tipo} ${(g.area * 100).toFixed(0)}% em y=${(g.y * 100).toFixed(0)}%`).join(', ') : ''} (estrutura ${(r.ssim * 100).toFixed(1)}%, layout ${(r.layout * 100).toFixed(1)}%, cor ${(r.cor * 100).toFixed(1)}%, conteúdo ${(r.conteudo * 100).toFixed(0)}% da tela)`);
  }
  await browser.close(); servidor.close();
  // Dois estados com a mesma imagem do protótipo: o que muda entre eles está abaixo da primeira dobra e a nota não o prova.
  const porImagem = new Map();
  for (const c of resultado.values()) {
    const p = path.join(saida, c.prototipo_img);
    if (![...cacheProto.values()].includes(p)) continue;
    const chave = `${c.tela} ${c.tamanho} ${c.plataforma} ${createHash('sha256').update(fs.readFileSync(p)).digest('hex')}`;
    porImagem.set(chave, new Map(porImagem.get(chave)).set(c.estado, c.roteiro));
  }
  const iguais = new Set([...porImagem.values()].filter((m) => m.size > 1).map((m) => [...m.values()].sort().join(', ')));
  for (const g of iguais) console.log(`! protótipo igual na primeira dobra: ${g}. Use \`rolar_ate\` no roteiro para mostrar o que muda.`);
  const comparacoes = [...resultado.values()].filter((c) => man.some((m) => m.arquivo === c.arquivo))
    .sort((a, b) => a.arquivo.localeCompare(b.arquivo));
  fs.writeFileSync(jsonP, JSON.stringify({ modulo: mod, limiar, metodo: 'imagens com desfoque leve; só regiões com conteúdo (fundo liso igual nas duas é ignorado); nota = 0,5 × estrutura (SSIM da luminância, alinhamento vertical) + 0,3 × layout (cobertura das áreas com conteúdo) + 0,2 × cor (histogramas RGB); divergência localizada = bloco ≥ 2% da tela com componente a mais, faltando ou fundo de outro tom', comparacoes }, null, 2) + '\n');
  const abaixo = comparacoes.filter((c) => c.aderencia < limiar || (c.regioes || []).length).length;
  console.log(`\n${n} comparação(ões) nesta rodada; ${comparacoes.length - abaixo}/${comparacoes.length} aprovadas (≥ ${(limiar * 100).toFixed(0)}% e sem divergência localizada). Resultado em ${path.relative(raiz, jsonP)}`);
})().catch((e) => { console.error(e); process.exit(1); });
