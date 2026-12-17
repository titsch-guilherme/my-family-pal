#!/usr/bin/env node
// Auditoria do protótipo: testa o gabarito antes do código (DEC-053; AGENTS.md, seção 7, regra 20).
//
// O portão G0 compara cada captura do app com o protótipo aprovado. Este script examina o protótipo sozinho, sem app:
// abre cada tela em cada estado (`?state=`) e tamanho (`?size=`) declarados no README da tela e procura o que, nos
// módulos 00, 01 e 03, só apareceu quando um app foi comparado:
//   - `nativo`     controle do navegador à mostra (data, hora, rádio, caixa, seletor, faixa), onde o design system
//                  tem componente;
//   - `tamanho`    ícone ou imagem com largura ou altura zero;
//   - `vazamento`  elemento que passa da borda da tela, fora de uma área que rola;
//   - `classe`     classe `mfp-*` que não existe em `mfp-components.css`;
//   - `estado`     estado declarado no README que o protótipo não desenha (tela vazia ou igual ao estado padrão
//                  quando o nome é outro), e erro de script na página;
//   - `texto`      texto visível que não é entrada do catálogo de textos nem dado de exemplo. Vale o pt-BR; num estado com `web.idioma` no
//                  roteiro de captura (ex.: en-US), vale o texto daquele idioma.
// As cinco primeiras bloqueiam. `texto` bloqueia o comando `pronto` (auditoria_dev.py), não este script, porque a
// lista também serve para escrever o catálogo do módulo.
//
// Achado aceito pelo responsável: `auditoria_prototipo.aceitos` na config.json da auditoria do módulo,
// `[{"tela", "checagem", "contem", "motivo", "decisao": "DEC-NNN"}]` (`contem` = trecho do detalhe do achado).
//
// Uso (na raiz do repositório; o script sobe o próprio servidor de arquivos, numa porta livre, e o encerra):
//   node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditar-prototipo.cjs <modulo> [--telas A,B] [--tamanhos compact,large] [--paralelo 6]
// Grava `<modulo>/auditoria-prototipo.json` (versionado: só números, textos e caminhos). Sai com 1 se houver bloqueio.
// Precisa do pacote `playwright` resolvível (global, NODE_PATH ou ~/projects/.mfp-tools).
'use strict';
const { spawnSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

function playwright() {
  for (const p of ['playwright', path.join(os.homedir(), 'projects/.mfp-tools/node_modules/playwright')]) {
    try { return require(p); } catch { /* tenta o próximo */ }
  }
  throw new Error('pacote playwright não encontrado (instale em ~/projects/.mfp-tools ou aponte NODE_PATH)');
}

const TAMANHOS = { compact: [390, 844], medium: [673, 841], expanded: [1024, 768], large: [1440, 900] };
const ETAPAS = ['3-aprovado', '2-em-revisao', '1-rascunho'];
const BLOQUEIAM = ['nativo', 'tamanho', 'vazamento', 'classe', 'estado'];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.cjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

function args() {
  const a = process.argv.slice(2);
  const o = { modulo: a[0], telas: null, tamanhos: null, paralelo: '6' };
  for (let i = 1; i < a.length; i += 2) o[a[i].replace(/^--/, '')] = a[i + 1];
  if (!o.modulo || o.modulo.startsWith('--')) throw new Error('informe o módulo, ex.: 02-alimentacao');
  return o;
}

const raiz = spawnSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).stdout.trim();
const sha = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: raiz, encoding: 'utf8' }).stdout.trim();
const BASE = path.join(raiz, '06-qualidade/auditorias-de-desenvolvimento');
const lerJson = (p, padrao) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return padrao; } };

/** Pasta de requisitos (`02-alimentacao`) e pasta de design (`alimentacao`) do módulo. */
function resolver(m) {
  const req = fs.readdirSync(path.join(raiz, '01-requisitos-funcionais')).find((x) => x === m || x.replace(/^\d+-/, '') === m);
  if (!req) throw new Error(`módulo ${m} não encontrado em 01-requisitos-funcionais`);
  return { req, design: req.replace(/^\d+-/, '') };
}

function telasDoModulo(design) {
  const telas = [];
  for (const etapa of ETAPAS) {
    const dir = path.join(raiz, '05-design/telas', etapa, design);
    if (!fs.existsSync(dir)) continue;
    for (const nome of fs.readdirSync(dir).sort()) {
      const proto = path.join(dir, nome, `${nome}.dc.html`);
      const readme = path.join(dir, nome, 'README.md');
      if (!fs.existsSync(proto) || telas.some((t) => t.nome === nome)) continue;
      const linha = (fs.existsSync(readme) ? fs.readFileSync(readme, 'utf8') : '').split('\n').find((l) => /^\|\s*Estados/.test(l)) || '';
      const estados = [...(linha.split('|')[2] || '').matchAll(/`([^`]+)`/g)].map((x) => x[1]);
      telas.push({ nome, etapa, rel: path.relative(raiz, proto), estados,
        hash: crypto.createHash('sha256').update(fs.readFileSync(proto)).digest('hex').slice(0, 16) });
    }
  }
  return telas;
}

// ---------------------------------------------------------------- textos: catálogo e dados de exemplo
const norm = (s) => s.normalize('NFC').replace(/[   ]/g, ' ').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
const escRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function carregarTextos(req, idioma = 'pt-BR') {
  const cat = lerJson(path.join(raiz, '01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json'), { textos: {} });
  const exatos = new Set(); const padroes = [];
  for (const v of Object.values(cat.textos || {})) {
    const t = v && v[idioma];
    if (typeof t !== 'string') continue;
    const n = norm(t).toLowerCase();
    if (/\{[^}]*\}/.test(n)) padroes.push(new RegExp('^' + n.split(/\{[^}]*\}/).map(escRx).join('.+?') + '$'));
    else exatos.add(n);
  }
  // Dados: toda string dos artefatos anexos (catálogos de alimentos, exercícios, medidas…) e dos dados de exemplo.
  const dados = new Set();
  const anda = (o) => {
    if (typeof o === 'string') { const n = norm(o); if (n.length > 1 && n.length < 400) dados.add(n.toLowerCase()); }
    else if (Array.isArray(o)) o.forEach(anda);
    else if (o && typeof o === 'object') Object.values(o).forEach(anda);
  };
  const art = path.join(raiz, '01-requisitos-funcionais/_artefatos');
  const pastas = [art, path.join(raiz, '01-requisitos-funcionais', req, 'artefatos')];
  for (const p of pastas) {
    if (!fs.existsSync(p)) continue;
    for (const f of fs.readdirSync(p, { recursive: true })) {
      const s = String(f);
      if (!s.endsWith('.json') || s.includes('catalogo-de-textos') || s.endsWith('.schema.json')) continue;
      anda(lerJson(path.join(p, s), null));
    }
  }
  return { exatos, padroes, dados, dadosOrdenados: [...dados].filter((d) => d.length >= 3).sort((a, b) => b.length - a.length) };
}

// Limites de palavra com letras acentuadas: `\b` do JavaScript não reconhece 'á' nem 'ç' como letra.
const UNIDADES = /(?<!\p{L})(kcal|kj|kg|mg|mcg|g|ml|l|cm|mm|km|m|min|h|s|un|x|de|e|a|por|em|às|ate|até)(?!\p{L})/gu;
const TEMPO = /(?<!\p{L})(hoje|ontem|amanh[ãa]|seg|ter|qua|qui|sex|s[áa]b|dom|segunda|ter[çc]a|quarta|quinta|sexta|s[áa]bado|domingo|feira|jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez|janeiro|fevereiro|mar[çc]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)(?!\p{L})/gu;

/** 'catalogo' | 'dado' | 'fora'. Dado = sobra menos de três letras depois de tirar dados de exemplo, números, unidades e datas. */
function classificar(texto, T) {
  // Separador no fim da linha ("Categoria · catálogo base ·" antes de um selo) não faz parte do texto.
  const n = norm(texto).toLowerCase().replace(/\s*[·•|–—:]\s*$/, '');
  if (T.exatos.has(n) || T.padroes.some((r) => r.test(n))) return 'catalogo';
  if (T.dados.has(n)) return 'dado';
  // Linha composta ("Rótulo · valor"): cada parte é do catálogo ou é dado.
  const partes = n.split(/\s+[·•|–—]\s+|:\s+/).filter(Boolean);
  if (partes.length > 1 && partes.every((p) => classificar(p, T) !== 'fora')) return 'dado';
  // Datas saem antes dos dados de exemplo: um dado curto não pode partir "sexta" ao meio.
  let resto = n.replace(TEMPO, ' ');
  for (const d of T.dadosOrdenados) if (resto.includes(d)) resto = resto.split(d).join(' ');
  resto = resto.replace(/[\d.,:%/+×x()\-–—·•°'"!?]/g, ' ').replace(UNIDADES, ' ').replace(TEMPO, ' ').replace(/\s+/g, '');
  return resto.length < 3 ? 'dado' : 'fora';
}

// ---------------------------------------------------------------- o que roda dentro da página
function examinar(janela) {
  // Protótipo que responde à janela (FamiliaAdaptativa, landing) não tem a moldura `.proto-screen`: a tela é a página
  // inteira, sem os controles do protótipo (`.proto-dock`), e a janela do navegador é que tem o tamanho pedido.
  const moldura = document.querySelector('.proto-screen');
  const sc = moldura || (janela ? document.querySelector('.proto') : null);
  if (!sc) return { semTela: true };
  const sr = moldura ? sc.getBoundingClientRect() : { left: 0, right: document.documentElement.clientWidth };
  const visivel = (e) => { if (e.closest('.proto-dock')) return false; const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  const onde = (e) => { const p = []; for (let x = e; x && x !== sc && p.length < 3; x = x.parentElement) p.unshift(x.tagName.toLowerCase() + (x.classList.length ? '.' + [...x.classList].slice(0, 2).join('.') : '')); return p.join(' > '); };
  const nativos = [...sc.querySelectorAll('input,select,progress,meter')].filter((e) => {
    if (e.closest('.proto-dock')) return false;
    const t = (e.getAttribute('type') || 'text').toLowerCase();
    if (e.tagName === 'INPUT' && !['date', 'time', 'datetime-local', 'month', 'week', 'color', 'range', 'file', 'radio', 'checkbox'].includes(t)) return false;
    const r = e.getBoundingClientRect(); const c = getComputedStyle(e);
    // O componente do design system esconde o controle nativo (opacidade 0, 1 px ou `appearance: none`) e desenha o próprio.
    return r.width > 4 && r.height > 4 && Number(c.opacity) > 0.05 && c.visibility !== 'hidden' && c.appearance !== 'none' && c.clipPath === 'none';
  }).map((e) => `${e.tagName.toLowerCase()}${e.type ? `[type=${e.type}]` : ''} em ${onde(e)}`);
  const tamanho = [...sc.querySelectorAll('svg,img')].filter((e) => {
    const r = e.getBoundingClientRect(); const pai = e.parentElement;
    return (r.width === 0 || r.height === 0) && getComputedStyle(e).display !== 'none' && pai && visivel(pai);
  }).map((e) => `${e.tagName.toLowerCase()} 0 × 0 em ${onde(e.parentElement)}`);
  const rola = (e) => { for (let x = e.parentElement; x && x !== sc.parentElement; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') return x !== sc; } return false; };
  const vaza = [];
  for (const e of sc.querySelectorAll('*')) {
    if (!visivel(e) || rola(e)) continue;
    const r = e.getBoundingClientRect();
    const passa = Math.max(r.right - sr.right, sr.left - r.left);
    if (passa > 2 && !vaza.some((v) => v.el.contains(e))) vaza.push({ el: e, txt: `${onde(e)} passa ${Math.round(passa)} px da borda` });
  }
  const classes = new Set();
  for (const e of sc.querySelectorAll('[class]')) if (!e.closest('.proto-dock')) for (const c of e.classList) if (c.startsWith('mfp-')) classes.add(c);
  const textos = new Set();
  const tw = document.createTreeWalker(sc, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    const pai = n.parentElement;
    if (!pai || pai.closest('style,script,svg') || !visivel(pai)) continue;
    const t = n.textContent.replace(/\s+/g, ' ').trim();
    if (t.length > 1 && /\p{L}{2}/u.test(t)) textos.add(t);
  }
  for (const e of sc.querySelectorAll('[placeholder],[aria-label]')) {
    if (!visivel(e)) continue;
    for (const a of ['placeholder', 'aria-label']) { const t = (e.getAttribute(a) || '').trim(); if (t.length > 1 && /\p{L}{2}/u.test(t)) textos.add(t); }
  }
  return { nativos: [...new Set(nativos)], tamanho: [...new Set(tamanho)], vazamento: vaza.slice(0, 4).map((v) => v.txt), classes: [...classes],
    textos: [...textos], vazio: (moldura ? sc.innerText.trim() : [...textos].join(' ')).length < 3,
    marca: (moldura ? sc.innerText : [...textos].join(' ')).replace(/\s+/g, ' ').trim().slice(0, 4000) };
}

// ---------------------------------------------------------------- servidor de arquivos próprio
function servir() {
  return new Promise((ok) => {
    const srv = http.createServer((req, res) => {
      const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const arq = path.join(raiz, rel);
      if (!arq.startsWith(raiz) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': MIME[path.extname(arq)] || 'application/octet-stream' });
      fs.createReadStream(arq).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => ok(srv));
  });
}

(async () => {
  const o = args();
  const { req, design } = resolver(o.modulo);
  const pasta = path.join(BASE, req);
  const cfg = lerJson(path.join(pasta, 'config.json'), {});
  const aceitos = ((cfg.auditoria_prototipo || {}).aceitos || []);
  const css = fs.readFileSync(path.join(raiz, '05-design/design-system/componentes/mfp-components.css'), 'utf8')
    + fs.readFileSync(path.join(raiz, '05-design/design-system/tokens/tokens.css'), 'utf8');
  const classesDs = new Set([...css.matchAll(/\.(mfp-[a-zA-Z0-9_-]+)/g)].map((m) => m[1]));
  const T = carregarTextos(req);
  // Estado desenhado em outro idioma (`web.idioma` no roteiro de captura): confere com o catálogo daquele idioma.
  const roteiro = lerJson(path.join(raiz, '06-qualidade/auditorias-de-desenvolvimento', req, 'roteiro-de-captura.json'), {});
  const idiomaDe = new Map((roteiro.capturas || []).filter((c) => c.web && c.web.idioma && c.web.idioma !== 'pt-BR').map((c) => [`${c.tela}|${c.estado}`, c.web.idioma]));
  const textosPorIdioma = {};
  const textosDe = (tela, estado) => { const i = idiomaDe.get(`${tela}|${estado}`); return i ? (textosPorIdioma[i] ||= carregarTextos(req, i)) : T; };
  let telas = telasDoModulo(design);
  if (o.telas) telas = telas.filter((t) => o.telas.split(',').includes(t.nome));
  const tamanhos = (o.tamanhos ? o.tamanhos.split(',') : Object.keys(TAMANHOS)).filter((t) => TAMANHOS[t]);
  if (!telas.length) throw new Error(`nenhum protótipo em 05-design/telas/*/${design}`);

  const srv = await servir();
  const porta = srv.address().port;
  const navegador = await playwright().chromium.launch();
  const saida = { modulo: req, sha, gerado_em: new Date().toISOString().slice(0, 19), tamanhos, telas: {}, resumo: {} };
  const fila = [];
  for (const t of telas) {
    saida.telas[t.nome] = { prototipo: t.rel, etapa: t.etapa, hash: t.hash, estados: t.estados, renderizacoes: 0, achados: [], aceitos: [], textos_fora: [] };
    if (!t.estados.length) saida.telas[t.nome].achados.push({ checagem: 'estado', estado: '', tamanho: '', detalhe: 'o README da tela não declara a linha "Estados (`?state=`)"' });
    for (const e of t.estados) for (const z of tamanhos) fila.push({ t, e, z });
  }
  const marcas = {}; const textosDaTela = {};
  const trabalhar = async () => {
    for (let item = fila.shift(); item; item = fila.shift()) {
      const { t, e, z } = item; const [w, h] = TAMANHOS[z];
      let erros = [];
      const abrir = async (janela) => {
        erros = [];
        const pg = await navegador.newPage({ viewport: janela ? { width: w, height: h } : { width: Math.max(w + 420, 1500), height: h + 320 } });
        pg.on('pageerror', (x) => erros.push(String(x.message).slice(0, 160)));
        try {
          await pg.goto(`http://127.0.0.1:${porta}/${t.rel}?state=${encodeURIComponent(e)}&size=${z}&theme=light`, { waitUntil: 'load', timeout: 30000 });
          await pg.waitForSelector(janela ? '.proto' : '.proto-screen', { timeout: janela || t.janela ? 10000 : 3000 }).catch(() => {});
          await pg.waitForTimeout(450);    // a folha entra com animação de 280 ms
          return await pg.evaluate(examinar, janela);
        } catch (x) { erros.push(String(x.message).slice(0, 160)); return null; } finally { await pg.close(); }
      };
      let r = t.janela ? null : await abrir(false);
      // Sem moldura (FamiliaAdaptativa) ou com a moldura num iframe (landing): a página ocupa a janela do tamanho pedido.
      if (t.janela || !r || r.semTela) { const er = erros; const rj = await abrir(true); if (rj && !rj.semTela) { r = rj; t.janela = true; } else erros = er; }
      const reg = saida.telas[t.nome]; reg.renderizacoes += 1;
      const acha = (checagem, detalhe) => {
        const a = aceitos.find((k) => k.tela === t.nome && k.checagem === checagem && detalhe.includes(k.contem || ''));
        (a ? reg.aceitos : reg.achados).push({ checagem, estado: e, tamanho: z, detalhe, ...(a ? { decisao: a.decisao } : {}) });
      };
      erros.forEach((x) => acha('estado', `erro de script: ${x}`));
      if (!r || r.semTela) { acha('estado', 'a página não desenhou `.proto-screen`'); continue; }
      if (r.vazio) acha('estado', 'o estado não desenha nada');
      (marcas[t.nome] ||= {})[`${e}@${z}`] = r.marca;
      r.nativos.forEach((x) => acha('nativo', x));
      r.tamanho.forEach((x) => acha('tamanho', x));
      r.vazamento.forEach((x) => acha('vazamento', x));
      r.classes.filter((c) => !classesDs.has(c)).forEach((c) => acha('classe', `\`${c}\` não existe em mfp-components.css`));
      for (const x of r.textos) ((textosDaTela[t.nome] ||= new Map()).has(x)) || textosDaTela[t.nome].set(x, e);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Number(o.paralelo) || 6) }, trabalhar));
  await navegador.close(); srv.close();

  for (const t of telas) {
    const reg = saida.telas[t.nome];
    // Estado declarado que desenha exatamente o mesmo que o primeiro estado: o protótipo não conhece esse nome.
    const m = marcas[t.nome] || {}; const z0 = tamanhos[0]; const padrao = m[`${t.estados[0]}@${z0}`];
    for (const e of t.estados.slice(1)) {
      // Igual em todos os tamanhos: no celular, a lista-detalhe mostra só a lista, e o estado aparece do tablet em diante.
      if (padrao && tamanhos.every((z) => m[`${e}@${z}`] === m[`${t.estados[0]}@${z}`])) reg.achados.push({ checagem: 'estado', estado: e, tamanho: z0, detalhe: `desenha o mesmo que \`${t.estados[0]}\`: o protótipo não trata esse estado?` });
    }
    // O mesmo achado em vários estados e tamanhos vira uma linha, com a contagem.
    const junta = (lista) => { const g = new Map(); for (const a of lista) { const k = `${a.checagem}|${a.detalhe}`; const v = g.get(k) || { ...a, onde: [] }; v.onde.push(`${a.estado}@${a.tamanho}`); g.set(k, v); }
      return [...g.values()].map(({ estado, tamanho, onde, ...r }) => ({ ...r, ocorrencias: onde.length, onde: onde.slice(0, 8) })); };
    reg.achados = junta(reg.achados); reg.aceitos = junta(reg.aceitos);
    const tx = { catalogo: 0, dado: 0, fora: 0 };
    for (const [x, e] of (textosDaTela[t.nome] || new Map())) { const c = classificar(x, textosDe(t.nome, e)); tx[c] += 1; if (c === 'fora') reg.textos_fora.push({ texto: x, estado: e }); }
    reg.textos = tx;
    reg.bloqueios = reg.achados.filter((a) => BLOQUEIAM.includes(a.checagem)).length;
  }
  const soma = (f) => Object.values(saida.telas).reduce((n, t) => n + f(t), 0);
  saida.resumo = { telas: telas.length, estados: soma((t) => t.estados.length), renderizacoes: soma((t) => t.renderizacoes),
    bloqueios: soma((t) => t.bloqueios), aceitos: soma((t) => t.aceitos.length),
    por_checagem: Object.fromEntries(BLOQUEIAM.map((c) => [c, soma((t) => t.achados.filter((a) => a.checagem === c).length)])),
    textos: { catalogo: soma((t) => t.textos.catalogo), dado: soma((t) => t.textos.dado), fora: soma((t) => t.textos.fora) } };
  fs.mkdirSync(pasta, { recursive: true });
  fs.writeFileSync(path.join(pasta, 'auditoria-prototipo.json'), JSON.stringify(saida, null, 2) + '\n');

  const rs = saida.resumo;
  console.log(`Auditoria do protótipo — ${req} @ ${sha}: ${rs.telas} telas, ${rs.estados} estados, ${rs.renderizacoes} renderizações (${tamanhos.join(', ')})`);
  for (const [nome, t] of Object.entries(saida.telas)) {
    console.log(`  ${t.bloqueios ? '✗' : 'ok'}  ${nome}: ${t.bloqueios} bloqueio(s); textos ${t.textos.catalogo} no catálogo, ${t.textos.dado} dado(s), ${t.textos.fora} fora`);
    for (const a of t.achados) console.log(`       [${a.checagem}] ${a.detalhe} (${a.ocorrencias}×: ${a.onde.slice(0, 3).join(', ')}${a.ocorrencias > 3 ? '…' : ''})`);
  }
  console.log(`\n${rs.bloqueios} bloqueio(s) (${Object.entries(rs.por_checagem).map(([k, v]) => `${k} ${v}`).join(', ')}); ${rs.textos.fora} texto(s) fora do catálogo; ${rs.aceitos} aceito(s) com decisão.`);
  console.log(`Gravado: ${path.relative(raiz, path.join(pasta, 'auditoria-prototipo.json'))}`);
  process.exit(rs.bloqueios ? 1 : 0);
})().catch((e) => { console.error(String(e.message || e)); process.exit(2); });
