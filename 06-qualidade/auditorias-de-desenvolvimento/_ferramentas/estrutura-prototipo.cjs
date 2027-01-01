#!/usr/bin/env node
// Estrutura do protótipo: o que cada tela desenha em cada estado (`?state=`) e tamanho (`?size=`), para a checagem de
// consistência (`auditoria_dev.py consistencia <modulo>`, que chama este script; AGENTS.md, seção 7, regra 20).
//
// Para cada célula tela × estado × tamanho grava:
//   - `nav`      navegação à mostra: `barra` (TabBar), `rail` (NavigationRail), `gaveta` (rail expandido) ou `sem`;
//   - `paineis`  painéis lado a lado (1 = uma coluna; 2 = lista-detalhe ou marca + formulário);
//   - `grade`    colunas da maior grade de cartões (1 = sem grade);
//   - `dock`     ActionDock: `total` (botão de largura total), `fim` (alinhado ao fim) ou `` (sem dock);
//   - `sobre`    o que está por cima: `folha`, `dialogo` ou ``;
//   - `textos`   textos visíveis; `corpo` = os que estão fora da navegação, da TopBar, do ActionDock e do que está por cima;
//   - `elementos` cada bloco `mfp-*` visível, na ordem do documento: bloco, texto próprio, variantes, blocos que o
//                contêm, região (`nav`, `topo`, `corpo`, `dock`, `sobre`), largura e posição em vigésimos da tela e
//                tamanho da fonte.
// Não julga nada: quem compara (com a base, entre tamanhos, entre protótipos irmãos) é o `consistencia_prototipo.py`.
//
// `--ref <ref do git>` lê os protótipos, o CSS e os READMEs daquele commit (`git show`), sem trocar de branch: é a base da
// comparação. Sem `--ref`, lê a árvore de trabalho.
//
// Uso (na raiz do repositório; o script sobe o próprio servidor de arquivos, numa porta livre, e o encerra):
//   node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/estrutura-prototipo.cjs <modulo> --saida <arquivo.json>
//        [--ref origin/main] [--telas A,B] [--tamanhos compact,large] [--paralelo 6]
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
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.cjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

function args() {
  const a = process.argv.slice(2);
  const o = { modulo: a[0], saida: null, ref: null, telas: null, tamanhos: null, paralelo: '6' };
  for (let i = 1; i < a.length; i += 2) o[a[i].replace(/^--/, '')] = a[i + 1];
  if (!o.modulo || o.modulo.startsWith('--')) throw new Error('informe o módulo, ex.: 02-alimentacao');
  if (!o.saida) throw new Error('informe --saida <arquivo.json>');
  return o;
}

const raiz = spawnSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).stdout.trim();
const git = (...a) => spawnSync('git', a, { cwd: raiz, maxBuffer: 256 * 1024 * 1024 });

/** Leitura da árvore de trabalho ou de um commit (`ref`): a mesma interface para as duas origens. */
function fonte(ref) {
  if (!ref) {
    return {
      ler: (rel) => { const p = path.join(raiz, rel); return p.startsWith(raiz) && fs.existsSync(p) && fs.statSync(p).isFile() ? fs.readFileSync(p) : null; },
      listar: (rel) => { const p = path.join(raiz, rel); return fs.existsSync(p) ? fs.readdirSync(p).sort() : []; },
    };
  }
  if (git('rev-parse', '--verify', '--quiet', `${ref}^{commit}`).status) throw new Error(`ref do git não encontrada: ${ref}`);
  return {
    ler: (rel) => { const r = git('show', `${ref}:${rel}`); return r.status ? null : r.stdout; },
    listar: (rel) => git('ls-tree', '--name-only', `${ref}:${rel}`).stdout.toString('utf8').split('\n').filter(Boolean).sort(),
  };
}

function resolver(m, F) {
  const req = F.listar('01-requisitos-funcionais').find((x) => x === m || x.replace(/^\d+-/, '') === m);
  if (!req) throw new Error(`módulo ${m} não encontrado em 01-requisitos-funcionais`);
  return { req, design: req.replace(/^\d+-/, '') };
}

function telasDoModulo(design, F) {
  const telas = [];
  for (const etapa of ETAPAS) {
    const dir = `05-design/telas/${etapa}/${design}`;
    for (const nome of F.listar(dir)) {
      const rel = `${dir}/${nome}/${nome}.dc.html`;
      const proto = F.ler(rel);
      if (!proto || telas.some((t) => t.nome === nome)) continue;
      const readme = (F.ler(`${dir}/${nome}/README.md`) || '').toString('utf8');
      const linha = readme.split('\n').find((l) => /^\|\s*Estados/.test(l)) || '';
      const estados = [...(linha.split('|')[2] || '').matchAll(/`([^`]+)`/g)].map((x) => x[1]);
      telas.push({ nome, etapa, rel, estados, hash: crypto.createHash('sha256').update(proto).digest('hex').slice(0, 16) });
    }
  }
  return telas;
}

// ---------------------------------------------------------------- o que roda dentro da página
// Animação lenta (frases de "gerando", de 1,6 em 1,6 s) anda um passo e para: sem isto a célula dependia de quanto a
// página demorou a abrir, e a base, lida pelo git, saía um passo à frente (DIV-2750).
function umPassoSo() {
  const original = window.setInterval.bind(window);
  window.setInterval = (fn, ms, ...args) => {
    if (typeof fn !== 'function' || !(ms >= 1000)) return original(fn, ms, ...args);
    const id = original(() => { window.clearInterval(id); fn(...args); }, 50);
    return id;
  };
}

function estrutura(janela) {
  // Protótipo que responde à janela (FamiliaAdaptativa) não tem a moldura `.proto-screen`: a tela é a página inteira,
  // sem os controles do protótipo (`.proto-dock`), e a janela do navegador é que tem o tamanho pedido.
  const moldura = document.querySelector('.proto-screen');
  const sc = moldura || document.querySelector('.proto');
  if (!sc) return null;
  if (!moldura && !janela) return { semMoldura: true };
  const sr = moldura ? sc.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, right: window.innerWidth };
  const IGNORAR = new Set(['app', 'shell', 'screen', 'stack', 'cluster', 'visually-hidden', 'scrim', 'list', 'snackbar-host']);
  const limpa = (s) => s.replace(/\s+/g, ' ').trim();
  const visivel = (e) => {
    if (e.closest('.proto-dock')) return false;
    const r = e.getBoundingClientRect(); const c = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none' && Number(c.opacity) > 0.05;
  };
  const blocoDe = (e) => { for (const c of e.classList) if (/^mfp-[a-z0-9-]+$/.test(c) && !c.includes('--')) return c.slice(4); return ''; };
  const vinte = (n) => Math.round((n / sr.width) * 20);
  const REGIAO = { 'tab-bar': 'nav', 'nav-rail': 'nav', 'top-bar': 'topo', 'action-dock': 'dock', sheet: 'sobre', dialog: 'sobre', 'date-popover': 'sobre', snackbar: 'sobre' };

  const blocos = [...sc.querySelectorAll('[class*="mfp-"]')].filter((e) => { const b = blocoDe(e); return b && !IGNORAR.has(b) && visivel(e); });
  const conjunto = new Set(blocos);
  const elementos = blocos.map((e) => {
    const b = blocoDe(e);
    // Texto próprio: o que o bloco escreve fora dos blocos que ele contém (o rótulo do botão, o título do cartão).
    let proprio = '';
    const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      let dono = n.parentElement;
      while (dono && dono !== e && !conjunto.has(dono)) dono = dono.parentElement;
      if (dono === e && n.parentElement && !n.parentElement.closest('style,script') && visivel(n.parentElement)) proprio += ' ' + n.textContent;
    }
    const t = limpa(e.getAttribute('aria-label') || proprio || e.getAttribute('placeholder') || '').slice(0, 240);
    const em = []; let reg = REGIAO[b] || '';
    for (let x = e.parentElement; x && x !== sc; x = x.parentElement) {
      const bx = conjunto.has(x) ? blocoDe(x) : '';
      if (bx && em.length < 3) em.push(bx);
      if (!reg && bx && REGIAO[bx]) reg = REGIAO[bx];
    }
    const r = e.getBoundingClientRect();
    return { b, t, v: [...e.classList].filter((c) => c.startsWith(`mfp-${b}--`)).map((c) => c.slice(b.length + 6)).sort(),
      em, reg: reg || 'corpo', w: vinte(r.width), x: vinte(r.left - sr.left), fs: Math.round(parseFloat(getComputedStyle(e).fontSize) || 0) };
  });

  const um = (sel) => [...sc.querySelectorAll(sel)].find(visivel);
  const rail = um('.mfp-nav-rail');
  const nav = um('.mfp-tab-bar') ? 'barra' : rail ? (rail.getBoundingClientRect().width >= 200 ? 'gaveta' : 'rail') : 'sem';

  // Painéis: irmãos lado a lado, cada um com mais da metade da altura da tela (lista + detalhe, marca + formulário).
  const fora = (e) => e.closest('.mfp-nav-rail,.mfp-tab-bar,.mfp-sheet,.mfp-dialog,.mfp-scrim,.mfp-date-popover');
  const alto = (e) => { const r = e.getBoundingClientRect(); return visivel(e) && r.height >= sr.height * 0.55 && r.width >= 180; };
  let paineis = 1; let grade = 1;
  for (const pai of sc.querySelectorAll('*')) {
    if (fora(pai) || !visivel(pai)) continue;
    const filhos = [...pai.children].filter((f) => !f.matches('.mfp-nav-rail,.mfp-tab-bar') && visivel(f));
    // Basta um ser alto: o detalhe com pouco conteúdo é baixo, mas continua sendo um painel ao lado da lista.
    const largos = filhos.map((f) => f.getBoundingClientRect()).filter((r) => r.width >= 180 && r.height >= 120);
    const altos = filhos.some(alto) ? largos.sort((a, b) => a.left - b.left) : [];
    let lado = altos.length ? 1 : 0;
    for (let i = 1; i < altos.length; i += 1) if (altos[i].left >= altos[i - 1].right - 2) lado += 1;
    paineis = Math.max(paineis, lado);
    // Grade: contêiner em grade com filhos baixos (cartões), mais de uma coluna.
    const c = getComputedStyle(pai);
    if (c.display.includes('grid') && filhos.length > 1 && !filhos.some(alto)) {
      const colunas = new Set(filhos.map((f) => Math.round(f.getBoundingClientRect().left))).size;
      if (filhos.every((f) => f.getBoundingClientRect().width >= 120)) grade = Math.max(grade, colunas);
    }
  }

  const dockEl = um('.mfp-action-dock');
  let dock = '';
  if (dockEl) {
    const bt = [...dockEl.querySelectorAll('.mfp-button')].filter(visivel);
    const larg = bt.reduce((n, b) => n + b.getBoundingClientRect().width, 0);
    // Dois botões de largura fixa (min-width 220px) somam mais de 70% da barra em medium e seguem alinhados ao fim:
    // com mais de um botão, só é largura total quando todos crescem ou quando o principal cresce para ocupar o que sobra.
    // No celular o secundário ("Escolher") pode ficar do tamanho do texto; o contrário (só o secundário cresce) é defeito.
    const cresce = (b) => parseFloat(getComputedStyle(b).flexGrow) > 0;
    const crescem = bt.length < 2 || bt.every(cresce) || bt.some((b) => b.classList.contains('mfp-button--primary') && cresce(b));
    dock = crescem && larg >= dockEl.getBoundingClientRect().width * 0.7 ? 'total' : 'fim';
  }
  const sobre = um('.mfp-dialog') ? 'dialogo' : um('.mfp-sheet') ? 'folha' : '';

  const textos = new Set(); const corpo = new Set();
  const tw = document.createTreeWalker(sc, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    const pai = n.parentElement;
    if (!pai || pai.closest('style,script,svg') || !visivel(pai)) continue;
    const t = limpa(n.textContent);
    if (t.length > 1 && /\p{L}{2}/u.test(t)) {
      textos.add(t);
      if (!pai.closest('.mfp-tab-bar,.mfp-nav-rail,.mfp-top-bar,.mfp-action-dock,.mfp-sheet,.mfp-dialog,.mfp-date-popover,.mfp-snackbar')) corpo.add(t);
    }
  }
  return { nav, paineis, grade, dock, sobre, textos: [...textos], corpo: [...corpo], elementos };
}

function servir(F) {
  return new Promise((ok) => {
    const srv = http.createServer((req, res) => {
      const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '');
      const dados = rel.includes('..') ? null : F.ler(rel);
      if (!dados) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream' });
      res.end(dados);
    });
    srv.listen(0, '127.0.0.1', () => ok(srv));
  });
}

(async () => {
  const o = args();
  const F = fonte(o.ref);
  const { req, design } = resolver(o.modulo, F);
  let telas = telasDoModulo(design, F);
  if (o.telas !== null) telas = telas.filter((t) => o.telas.split(',').includes(t.nome));
  const tamanhos = (o.tamanhos ? o.tamanhos.split(',') : Object.keys(TAMANHOS)).filter((t) => TAMANHOS[t]);
  const saida = { modulo: req, ref: o.ref || '', tamanhos, telas: {} };
  const fila = [];
  for (const t of telas) {
    saida.telas[t.nome] = { prototipo: t.rel, etapa: t.etapa, hash: t.hash, estados: t.estados, celulas: {} };
    for (const e of t.estados) for (const z of tamanhos) fila.push({ t, e, z });
  }
  if (fila.length) {
    const srv = await servir(F);
    const porta = srv.address().port;
    const navegador = await playwright().chromium.launch();
    const trabalhar = async () => {
      for (let item = fila.shift(); item; item = fila.shift()) {
        const { t, e, z } = item; const [w, h] = TAMANHOS[z];
        const abrir = async (janela) => {
          const pg = await navegador.newPage({ viewport: janela ? { width: w, height: h } : { width: Math.max(w + 420, 1500), height: h + 320 } });
          try {
            await pg.addInitScript(umPassoSo);
            await pg.goto(`http://127.0.0.1:${porta}/${t.rel}?state=${encodeURIComponent(e)}&size=${z}&theme=light`, { waitUntil: 'load', timeout: 30000 });
            await pg.waitForSelector(janela ? '.proto' : '.proto-screen', { timeout: janela || t.janela ? 10000 : 3000 }).catch(() => {});
            await pg.waitForTimeout(450);    // a folha entra com animação de 280 ms
            return await pg.evaluate(estrutura, janela);
          } catch { return null; /* célula sem estrutura: a auditoria do protótipo acusa o erro */ } finally { await pg.close(); }
        };
        let r = t.janela ? null : await abrir(false);
        // Sem moldura (FamiliaAdaptativa) ou com a moldura num iframe (landing): a página ocupa a janela do tamanho pedido.
        if (t.janela || !r || r.semMoldura) { r = await abrir(true); if (r && !r.semMoldura) t.janela = true; }
        if (r && !r.semMoldura) saida.telas[t.nome].celulas[`${e}@${z}`] = r;
      }
    };
    await Promise.all(Array.from({ length: Math.max(1, Number(o.paralelo) || 6) }, trabalhar));
    await navegador.close(); srv.close();
  }
  fs.mkdirSync(path.dirname(path.resolve(o.saida)), { recursive: true });
  fs.writeFileSync(o.saida, JSON.stringify(saida) + '\n');
  const n = Object.values(saida.telas).reduce((s, t) => s + Object.keys(t.celulas).length, 0);
  console.log(`Estrutura do protótipo — ${req}${o.ref ? ` @ ${o.ref}` : ''}: ${telas.length} tela(s), ${n} célula(s) (${tamanhos.join(', ')})`);
})().catch((e) => { console.error(String(e.message || e)); process.exit(2); });
