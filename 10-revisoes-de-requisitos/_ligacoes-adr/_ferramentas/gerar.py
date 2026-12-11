"""Gera a página de revisão das ligações RF → ADR (RFs sem ADR na matriz de rastreabilidade).

Reusa o revisao_requisitos.py (coleta dos RFs, conversor de Markdown, CSS e JS das rodadas), para a página
ter a mesma cara e o mesmo formato de exportação (mfp-revisao/1) das rodadas dos módulos.

Uso, na raiz do repositório:
    python3 -I 10-revisoes-de-requisitos/_ligacoes-adr/_ferramentas/gerar.py 2026-12-11-r01 [--revisor "Nome"]
Lê `sugestoes-<rodada>.json` desta pasta e escreve `../<rodada>/revisao.html` e `../<rodada>/itens.json`.
"""
import argparse, hashlib, importlib.util, json, os, sys

sys.dont_write_bytecode = True  # o __pycache__ do revisao_requisitos.py está no git
AQUI = os.path.dirname(os.path.abspath(__file__))
FERR = os.path.normpath(os.path.join(AQUI, "../../_ferramentas/revisao_requisitos.py"))
spec = importlib.util.spec_from_file_location("revisao_requisitos", FERR)
rv = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rv)
rv.R = rv.raiz()
esc = rv.esc


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("rodada")
    ap.add_argument("--revisor", default="Guilherme")
    a = ap.parse_args()
    sug = json.load(open(os.path.join(AQUI, f"sugestoes-{a.rodada}.json"), encoding="utf-8"))["sugestoes"]
    saida = f"{rv.PASTA_REV}/_ligacoes-adr/{a.rodada}"

    # ADRs: o mesmo inventário que as rodadas usam (título, status, arquivo)
    adrs = {}
    import glob, re
    for caminho in sorted(glob.glob(os.path.join(rv.R, rv.ADR_DIR, "[0-9][0-9][0-9][0-9]-*.md"))):
        rel = os.path.relpath(caminho, rv.R)
        fm, corpo = rv.separar_fm(rv.ler(rel))
        aid = "ADR-" + os.path.basename(caminho)[:4]
        tit = re.sub(r"^ADR-\d{4}\s*[—-]\s*", "", rv.titulo_h1(corpo, aid))
        adrs[aid] = {"titulo": tit, "status": fm.get("status", "?"), "fonte": rel}

    # RFs: inventário de cada módulo, como nas rodadas
    invs = {}
    def rf(rid):
        for mod in rv.listar_dirs(rv.PASTA_RF):
            if not mod[:2].isdigit():
                continue
            if mod not in invs:
                invs[mod] = rv.coletar(mod)
            it = invs[mod]["itens"].get(f"RF:{rid}")
            if it:
                return mod, it
        raise SystemExit(f"{rid} não encontrado")
    matriz = rv.ler("06-qualidade/rastreabilidade/README.md")

    def doc(fonte, rot):
        return (f'<details><summary>{esc(rot)}</summary>'
                f'<div class="small muted">Fonte: <a href="{esc(rv.rel_link(fonte, saida))}" target="_blank">{esc(fonte)}</a></div>'
                f'<div class="doc">{rv.md_html(rv.ler(fonte), fonte, saida)}</div></details>')

    secoes, nav, itens_json, mods = {}, {}, {}, []
    com = sem = 0
    for s in sug:
        rid = s["rf"]
        mod, it = rf(rid)
        if mod not in mods:
            mods.append(mod)
        m = re.search(rf"^\| {re.escape(rid)} \|(?:[^|]*\|){{4}}([^|]*)\|", matriz, re.M)
        atual = m.group(1).strip() if m else "linha ausente"
        chave = f"LIG:{rid}"
        anc = "i-" + re.sub(r"[^A-Za-z0-9_-]", "_", chave)
        h = hashlib.sha256(json.dumps(s, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:16]
        hist = rv.md_html(it["historia"], it["fontes"][1], saida, rebaixar=1) if it.get("historia") else "<p class='muted'>Sem história de usuário.</p>"
        corpo = (f'<details><summary>História de usuário</summary><div class="small muted">Fonte: '
                 f'<a href="{esc(rv.rel_link(it["fontes"][1], saida))}" target="_blank">{esc(it["fontes"][1])}</a></div><div class="doc">{hist}</div></details>'
                 f'<div class="small muted">Coluna ADR hoje na matriz: <code>{esc(atual)}</code></div>')
        if s["adrs"]:
            com += 1
            corpo += f'<h3>ADRs sugeridos ({len(s["adrs"])})</h3>'
            for x in s["adrs"]:
                a_ = adrs[x["adr"]]
                cls = "ok" if a_["status"] == "aprovado" else "aviso"
                corpo += (f'<div class="rel"><span class="pill brand">{esc(x["adr"])}</span><span class="pill {cls}">{esc(a_["status"])}</span>'
                          f'<strong>{esc(a_["titulo"])}</strong></div><div class="small">Por que se aplica: {esc(x["motivo"])}</div>'
                          + doc(a_["fonte"], f'Texto do {x["adr"]}'))
            sug_txt = ", ".join(x["adr"] for x in s["adrs"])
        else:
            sem += 1
            corpo += f'<h3>Sugestão</h3><blockquote><strong>Nenhum ADR se aplica.</strong> {esc(s["nenhum"])}</blockquote>'
            sug_txt = "nenhum ADR se aplica"
        corpo += ('<p class="small muted">Aprovar = a coluna ADR da matriz passa a ter a sugestão (ou fica registrado que nenhum ADR se aplica). '
                  'Rejeitar = a sugestão precisa ser refeita (diga no feedback qual ADR prefere).</p>')
        tit = it.get("titulo", "")
        secoes.setdefault(mod, []).append(
            f'<section class="item" id="{anc}" data-key="{esc(chave)}" data-hash="{h}" data-tipo="LIG" data-id="{esc(rid)}" '
            f'data-titulo="{esc(tit)}" data-alterado="0"><header><span class="pill rose">Ligação RF → ADR</span><span class="pill na">{esc(mod)}</span><h3>{esc(rid)} — {esc(tit)}</h3>'
            f'<span class="pill na">sugestão: {esc(sug_txt)}</span></header><div class="ibody">{corpo}</div>'
            f'<div class="decide"><div class="opts">'
            f'<label class="opt"><input type="radio" name="d-{anc}" value="aprovado"> Aprovar</label>'
            f'<label class="opt"><input type="radio" name="d-{anc}" value="rejeitado"> Rejeitar (refazer)</label>'
            f'<label class="opt"><input type="radio" name="d-{anc}" value="pendente"> Pendente</label></div>'
            f'<textarea placeholder="Feedback: outro ADR, dúvidas, condições da aprovação…"></textarea></div></section>')
        nav.setdefault(mod, []).append(f'<a href="#{anc}"><span>{esc(rid.split("-", 2)[-1])} <span class="muted small">{esc(tit[:28])}</span></span><span class="d"></span></a>')
        itens_json[chave] = {"tipo": "LIG", "id": rid, "titulo": tit, "hash": h, "modulo": mod, "adrs": [x["adr"] for x in s["adrs"]], "nenhum": s["nenhum"]}

    n = len(itens_json)
    nav_html = [f'<h1>Ligações RF → ADR</h1><div class="small muted">{n} RFs sem ADR na matriz<br>Rodada {esc(a.rodada)}</div>']
    conteudo = []
    for mod in mods:
        nav_html.append(f'<div class="grp">{esc(mod)} ({len(secoes[mod])})</div>')
        nav_html.extend(nav[mod])
        conteudo.append(f'<h2 id="sec-{esc(mod)}">{esc(mod)}</h2>')
        conteudo.extend(secoes[mod])
    resumo = (f'<p>{n} RFs estão sem ADR na matriz de rastreabilidade (<code>06-qualidade/rastreabilidade/README.md</code>, coluna ADR); a auditoria de prontidão '
              f'mostra para cada um o aviso "Nenhum ADR na matriz" (não bloqueia). Para cada RF há uma sugestão: os ADRs existentes que se aplicam, cada um com o motivo '
              f'e o texto do ADR para abrir aqui mesmo, ou "nenhum ADR se aplica", com a razão. <strong>{com}</strong> RFs têm ADR sugerido e <strong>{sem}</strong> ficam sem ADR. '
              f'ADRs ainda não aprovados aparecem com o status em amarelo.</p>'
              f'<p>Escolha <strong>Aprovar</strong>, <strong>Rejeitar (refazer)</strong> ou deixe <strong>Pendente</strong> e escreva o feedback. As decisões ficam salvas neste navegador; '
              f'ao terminar, clique em <strong>Exportar decisões</strong> (ou <strong>Copiar JSON</strong>) e mande o arquivo. Nada muda na matriz antes disso.</p>'
              f'<label class="small"><strong>Comentário geral da rodada</strong></label><textarea id="comentario" style="width:100%;min-height:60px;font:inherit;padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--ink)"></textarea>')
    toolbar = ('<div class="toolbar"><input type="text" id="revisor" placeholder="Seu nome (revisor)" style="width:180px">'
               '<select id="ftipo" class="hide"><option value="">Todos</option></select>'
               '<select id="fdec"><option value="">Todas as decisões</option><option value="pendente">Pendentes</option><option value="aprovado">Aprovados</option>'
               '<option value="rejeitado">Rejeitados</option></select>'
               '<input type="text" id="fq" placeholder="Buscar (RF, ADR, módulo)…" style="width:150px">'
               '<div class="prog"><div class="small" id="progtxt"></div><div class="bar"><span id="pa" style="background:var(--ok)"></span><span id="pr" style="background:var(--fail)"></span></div><div class="small muted" id="salvo"></div></div>'
               '<button class="primary" id="bexp">Exportar decisões</button><button id="bcopy">Copiar JSON</button>'
               '<label class="small"><input type="file" id="bimp" accept="application/json" class="hide"><span class="pill na" style="cursor:pointer" onclick="this.previousElementSibling.click()">Importar</span></label>'
               '<button id="blimpar">Limpar</button></div>')
    gerado = rv.agora()
    meta = {"modulo": "_ligacoes-adr", "rodada": a.rodada, "gerado_em": gerado, "revisor": a.revisor}
    corpo = (f'<div class="layout"><nav class="side">{"".join(nav_html)}</nav><div class="content">{toolbar}'
             f'<h2>Como revisar</h2>{resumo}{"".join(conteudo)}</div></div>'
             f'<script type="application/json" id="meta">{json.dumps(meta, ensure_ascii=False)}</script>')
    rv.escrever(f"{saida}/revisao.html", rv.pagina(f"Revisão {a.rodada} — ligações RF → ADR", corpo, rv.CSS_REV, rv.JS_REV))
    rv.escrever(f"{saida}/itens.json", json.dumps({"modulo": "_ligacoes-adr", "rodada": a.rodada, "gerado_em": gerado, "itens": itens_json}, ensure_ascii=False, indent=2) + "\n")
    print(f"{saida}/revisao.html: {n} RFs, {com} com ADR sugerido, {sem} sem ADR")


if __name__ == "__main__":
    main()
