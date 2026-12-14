#!/usr/bin/env python3
"""Revisão dos pedidos do responsável no backlog, no molde das rodadas de requisitos.

Junta numa página só os itens de backlog que o responsável pediu ou aceitou:

- `08-governanca/backlog/README.md`: a tabela "Itens de produto para módulos aprovados" (`BL-`),
  as linhas de épico cuja origem é um pedido do responsável (ex.: AppConfig no EP-10), os épicos
  da revisão do responsável de 2026-12-07 (EP-14 a EP-20) e as melhorias de ferramenta e processo
  (EP-21 e EP-22, `BKL-NNN`);
- as tabelas de capacidades futuras dos requisitos (`| BL-… |` em `01-requisitos-funcionais`).

Cada item mostra id, título, módulo, origem e data, descrição, critério de pronto (quando houver),
estado e links para o arquivo de origem. A página usa o CSS e o JS da revisão de requisitos
(`revisao_requisitos.py`): aprovar, rejeitar ou deixar pendente, feedback por item, comentário
geral, salvamento no navegador e "Exportar decisões" (`decisoes.json`, formato `mfp-revisao/1`,
com `modulo: "backlog"`). Não há `registrar`: quem prepara a próxima atualização do backlog lê o
`decisoes.json` e muda o estado de cada item na casa dele.

Uso (a partir da raiz do repositório; só biblioteca padrão):

    python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_backlog.py [--rodada AAAA-MM-DD-pedidos] [--saida <pasta>]

Para o celular, empacote depois com `empacotar_standalone.py <saida>/revisao.html <saida>/revisao-standalone.html`.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import revisao_requisitos as rr  # noqa: E402

BACKLOG = "08-governanca/backlog/README.md"
PASTA_RF = "01-requisitos-funcionais"
REPO_WEB = "https://github.com/titsch-guilherme/my-family-pal/blob/"  # + SHA da geração, para a linha citada não andar

# Épicos que vieram inteiros de pedidos ou decisões do responsável.
EPICOS_INTEIROS = {"EP-14", "EP-15", "EP-16", "EP-17", "EP-18", "EP-19", "EP-20", "EP-21", "EP-22"}
DATA_EPICO = {f"EP-{n}": "2026-12-07" for n in range(14, 21)} | {"EP-21": "2026-12-11", "EP-22": "2026-12-11"}
MODULO_EPICO = {
    "EP-10": "07-devops (observabilidade e toggles)", "EP-14": "01-identidade-e-familia", "EP-15": "05-backoffice e 07-devops",
    "EP-16": "transversal (i18n)", "EP-17": "01-identidade-e-familia", "EP-18": "02-alimentacao",
    "EP-19": "07-devops", "EP-20": "transversal (analytics)", "EP-21": "ferramentas e processo", "EP-22": "ferramentas e processo",
}
GRUPOS = [
    ("PROD", "Produto: pedidos para módulos aprovados"),
    ("EPP", "Pedidos dentro de épicos"),
    ("CAP", "Capacidades futuras nos requisitos"),
    ("REV07", "Revisão do responsável de 2026-12-07 (EP-14 a EP-20)"),
    ("FERR", "Ferramentas e processo (EP-21 e EP-22)"),
]
ROTULO_GRUPO = dict(GRUPOS)
ESTADOS = ["proposto", "a fazer", "em progresso", "parcial", "adiado", "virou requisito", "feito"]
CLASSE_ESTADO = {"feito": "ok", "virou requisito": "ok", "parcial": "aviso", "em progresso": "aviso", "adiado": "na",
                 "proposto": "brand", "a fazer": "brand"}
NOTAS = {
    "EP-14.1": "Mesmo pedido que BL-IDF-AUTH-01 (capacidade futura da autenticação).",
    "EP-14.2": "Mesmo pedido que BL-IDF-AUTH-02.",
    "EP-14.3": "Mesmo pedido que BL-IDF-AUTH-03.",
    "EP-15.1": "Mesmo pedido que BL-BKO-02 (backoffice).",
    "EP-18.1": "Absorvido pelo EP-23 (módulo 02 aprovado tem DuplicateMeal, CopyDiaryMeal e DuplicateWeeklyMenu).",
}
DATA = re.compile(r"20\d\d-\d\d-\d\d")


def raiz() -> str:
    return subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True, check=True).stdout.strip()


def ler(p: str) -> list[str]:
    with open(os.path.join(R, p), encoding="utf-8") as f:
        return f.read().split("\n")


def celulas(linha: str) -> list[str]:
    return [c.strip() for c in re.split(r"(?<!\\)\|", linha.strip().strip("|"))]


def tabelas_com_linha(linhas: list[str], ini: int, fim: int):
    """(cabeçalho, [(número da linha, células)]) de cada tabela entre ini e fim."""
    i = ini
    while i < fim - 1:
        if linhas[i].lstrip().startswith("|") and re.match(r"^\s*\|?\s*:?-{2,}", linhas[i + 1]):
            cab, corpo, j = celulas(linhas[i]), [], i + 2
            while j < fim and linhas[j].lstrip().startswith("|"):
                corpo.append((j + 1, celulas(linhas[j])))
                j += 1
            yield cab, corpo
            i = j
        else:
            i += 1


def md_inline(t: str) -> str:
    t = rr.esc(t)
    t = re.sub(r"~~(.+?)~~", r"<s>\1</s>", t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
    return re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1", t)


def texto(t: str) -> str:
    return re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", t.replace("**", "").replace("`", "").replace("~~", "")).strip()


def normalizar_estado(t: str) -> str:
    s = texto(t).lower()
    for chave, est in (("virou requisito", "virou requisito"), ("parcial", "parcial"), ("adiad", "adiado"),
                       ("em progresso", "em progresso"), ("proposto", "proposto"), ("feito", "feito"),
                       ("a fazer", "a fazer"), ("respondida", "feito")):
        if chave in s:
            return est
    return "proposto"


def situacao_epicos(linhas: list[str]) -> dict[str, str]:
    ini = next(i for i, l in enumerate(linhas) if l.startswith("### Situação por épico"))
    out = {}
    for cab, corpo in tabelas_com_linha(linhas, ini, ini + 60):
        for _, c in corpo:
            m = re.match(r"(EP-\d+)", c[0])
            if m:
                out[m.group(1)] = f"{c[1]}" + (f"; falta: {c[2]}" if len(c) > 2 and c[2] not in ("—", "") else "")
        break
    return out


def secoes_epico(linhas: list[str]):
    """(EP-NN, título, ini, fim) de cada '### EP-NN — título'."""
    marcas = [i for i, l in enumerate(linhas) if re.match(r"^#{2,3} ", l)]
    for k, i in enumerate(marcas):
        m = re.match(r"^### (EP-\d+) — (.+)$", linhas[i])
        if m:
            yield m.group(1), m.group(2).strip(), i, marcas[k + 1] if k + 1 < len(marcas) else len(linhas)


def detalhe(linhas: list[str], titulo: str) -> str:
    """Texto da seção que começa em `titulo` até o próximo título, onde quer que ela esteja no arquivo."""
    i = next((k for k, l in enumerate(linhas) if l.startswith(titulo)), None)
    if i is None:
        return ""
    fim = next((k for k in range(i + 1, len(linhas)) if re.match(r"^#{1,4} ", linhas[k])), len(linhas))
    return "\n".join(linhas[i + 1:fim])


def pronto_quando(t: str) -> tuple[str, str]:
    m = re.search(r"\s*Pronto quando\s*:?\s*(.+)$", t)
    return (t[:m.start()].strip(), m.group(1).strip()) if m else (t, "")


def titulo_curto(t: str, n: int = 90) -> str:
    t = texto(t)
    m = re.match(r"^(.+?)[.:](\s|$)", t)
    t = m.group(1) if m and len(m.group(1)) >= 12 else t
    return t if len(t) <= n else t[: n - 1].rsplit(" ", 1)[0] + "…"


def coletar() -> list[dict]:
    linhas = ler(BACKLOG)
    sit = situacao_epicos(linhas)
    itens: list[dict] = []

    def add(**kw):
        kw.setdefault("criterio", "")
        kw.setdefault("notas", [])
        itens.append(kw)

    # 1. Itens de produto para módulos aprovados
    ini = next(i for i, l in enumerate(linhas) if l.startswith("## Itens de produto para módulos aprovados"))
    fim = next(i for i in range(ini + 1, len(linhas)) if linhas[i].startswith("## "))
    for cab, corpo in tabelas_com_linha(linhas, ini, fim):
        for n, c in corpo:
            iid, desc, mod, origem, estado = c[0], c[1], c[2], c[3], c[4]
            add(grupo="PROD", id=iid, titulo=titulo_curto(desc), modulo=texto(mod), origem=origem,
                data=(DATA.findall(origem) or [""])[0], descricao=desc, estado=normalizar_estado(estado),
                estado_texto=estado, links=[(BACKLOG, n)])

    # 2. Linhas de épico: pedidos explícitos e épicos inteiros do responsável
    for ep, tit_ep, ini, fim in secoes_epico(linhas):
        k = 0
        for cab, corpo in tabelas_com_linha(linhas, ini, fim):
            if not cab or cab[0] != "Item":
                continue
            for n, c in corpo:
                k += 1
                ic = {h.lower(): v for h, v in zip(cab, c)}
                item = c[0]
                origem = ic.get("origem") or ic.get("seção", "")
                inteiro = ep in EPICOS_INTEIROS
                if not inteiro and not re.search(r"pedido do respons", item + origem, re.I):
                    continue
                m = re.match(r"\*\*(BKL-\d+) — (.+?)\*\*\s*(.*)$", item)
                if m:
                    iid, tit, desc = m.group(1), m.group(2).rstrip("."), m.group(3)
                else:
                    iid, tit, desc = f"{ep}.{k}", titulo_curto(item), item
                desc, crit = pronto_quando(desc)
                est_txt = ic.get("situação", "")
                if not est_txt:
                    est_txt = "feito/respondido" if item.startswith("~~") else f"situação do épico: {sit.get(ep, '?')}"
                notas = []
                if "prioridade" in ic:
                    notas.append(f"Prioridade sugerida {ic['prioridade']}, esforço {ic.get('esforço', '?')}, seção {ic.get('seção', '?')} da análise.")
                if iid in NOTAS:
                    notas.append(NOTAS[iid])
                if iid == "BKL-001":
                    bloco = detalhe(linhas, "#### BKL-001")
                    pq = re.search(r"\*\*Pronto quando\.\*\*\s*(.+)", bloco)
                    crit = pq.group(1).strip() if pq else crit
                    est_txt = "parcial: só artefatos JSON mostram “O que mudou” (diff_json_html em revisao_requisitos.py); RF, tela e ADR ainda não"
                    notas.append("Proposta detalhada (guardar a versão decidida, calcular e mostrar o delta) na seção BKL-001 do backlog.")
                grupo = "FERR" if ep in ("EP-21", "EP-22") else ("REV07" if inteiro else "EPP")
                data = (DATA.findall(origem) or ["2026-12-12" if "DEC-05" in origem else DATA_EPICO.get(ep, "")])[0]
                estado = (normalizar_estado(est_txt) if ic.get("situação") or item.startswith("~~") or iid == "BKL-001"
                          else "a fazer" if ep == "EP-21" else normalizar_estado(sit.get(ep, "")))
                add(grupo=grupo, id=iid, titulo=texto(tit), modulo=MODULO_EPICO.get(ep, ep), origem=f"{ep} {tit_ep}; {origem}",
                    data=data, descricao=desc, criterio=crit, estado=estado, estado_texto=est_txt, notas=notas, links=[(BACKLOG, n)])

    # 3. Capacidades futuras declaradas nos requisitos
    for base, _, arqs in sorted(os.walk(os.path.join(R, PASTA_RF))):
        for a in sorted(arqs):
            if not a.endswith(".md"):
                continue
            rel = os.path.relpath(os.path.join(base, a), R)
            for n, l in enumerate(ler(rel), 1):
                m = re.match(r"^\|\s*(BL-[A-Z]+(?:-[A-Z]+)?-\d+)\s*\|(.+)$", l)
                if not m or rel == BACKLOG:
                    continue
                c = celulas(l)
                desc, origem = c[1], c[2] if len(c) > 2 else ""
                if re.search(r"promovido a RF", desc + origem, re.I):
                    continue  # virou requisito: sai do backlog, a tabela da capacidade guarda só o histórico
                mod = rel.split("/")[1]
                cap = rel.split("/capacidades/")[1].split("/")[0] if "/capacidades/" in rel else ""
                add(grupo="CAP", id=m.group(1), titulo=titulo_curto(desc), modulo=mod + (f" ({cap})" if cap else ""),
                    origem=origem, data=(DATA.findall(origem) or [""])[0], descricao=desc,
                    estado="adiado" if re.search(r"adiad", origem + desc, re.I) else "proposto",
                    estado_texto="fora do escopo atual (capacidade futura)" + ("; adiado" if re.search(r"adiad", origem + desc, re.I) else ""),
                    links=[(rel, n)])

    vistos = {}
    for it in itens:
        it["chave"] = f"BKL:{it['id']}"
        if it["chave"] in vistos:
            it["chave"] += f"#{it['links'][0][1]}"
        vistos[it["chave"]] = 1
        it["hash"] = hashlib.sha256(json.dumps([it["descricao"], it["criterio"], it["estado_texto"]], ensure_ascii=False).encode()).hexdigest()[:16]
    ordem = {g: i for i, (g, _) in enumerate(GRUPOS)}
    for i, x in enumerate(itens):
        x["_ordem"] = i
    data_num = lambda x: 0 if x["grupo"] == "FERR" else -int(x["data"].replace("-", "") or 0)  # noqa: E731
    itens.sort(key=lambda x: (ordem[x["grupo"]], x["estado"] in ("feito", "virou requisito"), data_num(x), x.pop("_ordem")))
    return itens


def anc(chave: str) -> str:
    return re.sub(r"[^A-Za-z0-9_-]+", "-", chave)


def html(itens: list[dict], rodada: str, gerado_em: str, sha: str) -> str:
    nav = ['<h1>Revisão do backlog</h1><div class="small muted">Pedidos do responsável<br>Rodada ' + rr.esc(rodada) + "</div>"]
    conteudo = []
    for g, rot in GRUPOS:
        gi = [x for x in itens if x["grupo"] == g]
        if not gi:
            continue
        nav.append(f'<div class="grp">{rr.esc(rot)}</div>')
        conteudo.append(f'<h2 id="sec-{g}">{rr.esc(rot)} <span class="muted small">({len(gi)})</span></h2>')
        for x in gi:
            a = anc(x["chave"])
            nav.append(f'<a href="#{a}"><span>{rr.esc(x["id"])} <span class="muted small">{rr.esc(x["titulo"][:30])}</span></span><span class="d"></span></a>')
            links = "".join(f'<a class="pill na" href="{REPO_WEB}{sha}/{rr.esc(p)}#L{n}" target="_blank" rel="noopener">{rr.esc(p)}:{n}</a> ' for p, n in x["links"])
            crit = f'<p><strong>Critério de pronto:</strong> {md_inline(x["criterio"])}</p>' if x["criterio"] else '<p class="small muted">Sem critério de pronto escrito no backlog.</p>'
            notas = "".join(f'<p class="small muted">{md_inline(t)}</p>' for t in x["notas"])
            corpo = (f'<table><tr><th style="width:140px">Módulo</th><td>{rr.esc(x["modulo"])}</td></tr>'
                     f'<tr><th>Origem</th><td>{md_inline(x["origem"])}</td></tr>'
                     f'<tr><th>Data do pedido</th><td>{rr.esc(x["data"] or "—")}</td></tr>'
                     f'<tr><th>Estado no backlog</th><td>{md_inline(x["estado_texto"])}</td></tr></table>'
                     f'<p>{md_inline(x["descricao"])}</p>{crit}{notas}<div class="rel">{links}</div>')
            conteudo.append(
                f'<section class="item" id="{a}" data-key="{rr.esc(x["chave"])}" data-hash="{x["hash"]}" data-tipo="{g}" '
                f'data-estado="{rr.esc(x["estado"])}" data-id="{rr.esc(x["id"])}" data-titulo="{rr.esc(x["titulo"])}" data-alterado="0">'
                f'<header><span class="pill rose">{rr.esc(ROTULO_GRUPO[g].split(":")[0].split(" (")[0])}</span><h3>{rr.esc(x["id"])} — {rr.esc(x["titulo"])}</h3>'
                f'<span class="pill {CLASSE_ESTADO[x["estado"]]}">{rr.esc(x["estado"])}</span></header>'
                f'<div class="ibody">{corpo}</div>'
                f'<div class="decide"><div class="opts">'
                f'<label class="opt"><input type="radio" name="d-{a}" value="aprovado"> Aprovar</label>'
                f'<label class="opt"><input type="radio" name="d-{a}" value="rejeitado"> Rejeitar</label>'
                f'<label class="opt"><input type="radio" name="d-{a}" value="pendente"> Pendente</label></div>'
                f'<textarea placeholder="Comentário: prioridade, ajuste no escopo, se já pode entrar numa rodada…"></textarea></div></section>')
    cont = {e: sum(1 for x in itens if x["estado"] == e) for e in ESTADOS}
    kpis = "".join(f'<div class="kpi"><div class="v">{v}</div><div class="l">{rr.esc(e)}</div></div>' for e, v in cont.items() if v)
    resumo = (f'<p>{len(itens)} itens de backlog que você pediu ou aceitou, tirados do <code>{BACKLOG}</code> e das tabelas de capacidades futuras dos requisitos, '
              f'na <code>main</code> de {rr.esc(gerado_em[:10])}. Para cada item, escolha <strong>Aprovar</strong> (manter no backlog como está), '
              f'<strong>Rejeitar</strong> (tirar ou refazer) ou deixe <strong>Pendente</strong>, e escreva o comentário (prioridade, mudança de escopo). '
              f'As escolhas ficam salvas neste navegador; ao terminar, clique em <strong>Exportar decisões</strong> e mande o <code>decisoes.json</code> na thread.</p>'
              f'<div class="cards">{kpis}</div>'
              f'<label class="small"><strong>Comentário geral</strong></label><textarea id="comentario" style="width:100%;min-height:60px;font:inherit;padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--ink)"></textarea>')
    toolbar = ('<div class="toolbar"><input type="text" id="revisor" placeholder="Seu nome (revisor)" style="width:160px">'
               '<select id="ftipo"><option value="">Todos os grupos</option>' + "".join(f'<option value="{g}">{rr.esc(r)}</option>' for g, r in GRUPOS) + '</select>'
               '<select id="fest"><option value="">Todos os estados</option><option value="aberto">Em aberto (não feitos)</option>' + "".join(f'<option value="{e}">{e}</option>' for e in ESTADOS) + '</select>'
               '<select id="fdec"><option value="">Todas as decisões</option><option value="pendente">Pendentes</option><option value="aprovado">Aprovados</option>'
               '<option value="rejeitado">Rejeitados</option></select>'
               '<input type="text" id="fq" placeholder="Buscar…" style="width:130px">'
               '<div class="prog"><div class="small" id="progtxt"></div><div class="bar"><span id="pa" style="background:var(--ok)"></span><span id="pr" style="background:var(--fail)"></span></div><div class="small muted" id="salvo"></div></div>'
               '<button class="primary" id="bexp">Exportar decisões</button><button id="bcopy">Copiar JSON</button>'
               '<label class="small"><input type="file" id="bimp" accept="application/json" class="hide"><span class="pill na" style="cursor:pointer" onclick="this.previousElementSibling.click()">Importar</span></label>'
               '<button id="blimpar">Limpar</button></div>')
    meta = {"modulo": "backlog", "rodada": rodada, "gerado_em": gerado_em, "revisor": "Guilherme"}
    corpo = (f'<div class="layout"><nav class="side">{"".join(nav)}</nav><div class="content">{toolbar}'
             f'<h2>Como revisar</h2>{resumo}{"".join(conteudo)}</div></div>'
             f'<script type="application/json" id="meta">{json.dumps(meta, ensure_ascii=False)}</script>')
    # filtro com o estado do backlog: a declaração abaixo substitui a `filtrar` do JS da revisão
    js = rr.JS_REV + r"""
function filtrar(){
  const tipo = document.getElementById('ftipo').value, est = document.getElementById('fest').value,
        dec = document.getElementById('fdec').value, q = document.getElementById('fq').value.toLowerCase();
  itens.forEach(s => {
    const d = (st.itens[s.dataset.key] || {}).decisao || 'pendente', e = s.dataset.estado;
    const okEst = !est || (est === 'aberto' ? !['feito', 'virou requisito'].includes(e) : e === est);
    s.classList.toggle('hide', !((!tipo || s.dataset.tipo === tipo) && okEst && (!dec || d === dec) && (!q || s.textContent.toLowerCase().includes(q))));
  });
}
document.getElementById('fest').addEventListener('change', filtrar);
"""
    pg = rr.pagina(f"Revisão do backlog {rodada} — pedidos do responsável", corpo, rr.CSS_REV, js)
    busca = ("Página de revisão de itens de backlog de um app de gestão familiar, agrupados por origem. Cada item mostra módulo, origem, "
             "estado e descrição, com botões para aprovar, rejeitar ou deixar pendente e um campo de comentário. "
             "Filtros por grupo, estado e decisão; as decisões são exportadas em JSON.")
    return pg.replace("</title>", f'</title><meta name="claude:search" content="{rr.esc(busca)}">', 1)


def main() -> None:
    global R
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    hoje = dt.date.today().isoformat()
    ap.add_argument("--rodada", default=f"{hoje}-pedidos")
    ap.add_argument("--saida", default="")
    a = ap.parse_args()
    R = raiz()
    rr.R = R
    saida = a.saida or f"08-governanca/backlog/revisoes/{a.rodada}-do-backlog"
    os.makedirs(os.path.join(R, saida), exist_ok=True)
    itens = coletar()
    sha = subprocess.run(["git", "rev-parse", "HEAD"], capture_output=True, text=True, check=True, cwd=R).stdout.strip()
    gerado = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    with open(os.path.join(R, saida, "itens.json"), "w", encoding="utf-8") as f:
        json.dump({"formato": "mfp-revisao-backlog/1", "rodada": a.rodada, "gerado_em": gerado, "commit": sha, "itens": itens}, f, ensure_ascii=False, indent=2)
        f.write("\n")
    with open(os.path.join(R, saida, "revisao.html"), "w", encoding="utf-8") as f:
        f.write(html(itens, a.rodada, gerado, sha))
    por = {}
    for x in itens:
        por[x["grupo"]] = por.get(x["grupo"], 0) + 1
    print(f"{len(itens)} itens ({', '.join(f'{g}: {n}' for g, n in por.items())}) -> {saida}/revisao.html")


R = ""

if __name__ == "__main__":
    main()
