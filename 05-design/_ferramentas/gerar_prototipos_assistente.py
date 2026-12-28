#!/usr/bin/env python3
"""Gera os protótipos do módulo 04 (assistente) a partir dos dados de exemplo e do catálogo de textos.

    python3 -I 05-design/_ferramentas/gerar_prototipos_assistente.py            # escreve os três .dc.html
    python3 -I 05-design/_ferramentas/gerar_prototipos_assistente.py --verificar  # sai com 1 se algum estiver desatualizado

As conversas dos protótipos não são escritas à mão no HTML: são as respostas de exemplo de `QRY-GetConversation`
(`01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json`), no formato do contrato (ADR-0056).
Cada parte tipada vira o componente correspondente do design system, e todo rótulo fixo vem do catálogo de textos (pt-BR).
Assim o protótipo, as capturas e os clientes mostram a mesma conversa gravada, sem depender do modelo (ADR-0053).
O painel do modo treino lê os retratos de sessão do mesmo arquivo (`sessoes_de_treino`, ADR-0065), e as prévias dos componentes
`WorkoutCoach` e `ViewCard` saem das mesmas funções.

Para mudar uma conversa: edite o JSON e rode este roteiro. Para mudar um rótulo: edite o catálogo de textos e rode de novo.
Só biblioteca padrão.
"""
from __future__ import annotations

import html
import json
import os
import sys

R = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DADOS = "01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json"
BASE = "01-requisitos-funcionais/_artefatos/dados-de-exemplo/dados-de-exemplo.json"
CATALOGO = "01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json"
SAIDA = "05-design/telas/3-aprovado/assistente-ia"
ETAPAS = ("1-rascunho", "2-em-revisao", "3-aprovado")


def etapa(tela: str) -> str:
    """Etapa em que a tela está hoje: a ConexaoMcp nasce em revisão e muda de pasta quando é aprovada."""
    return next((x for x in reversed(ETAPAS) if os.path.isdir(os.path.join(R, "05-design/telas", x, "assistente-ia", tela))), "2-em-revisao")


def ler(rel: str):
    with open(os.path.join(R, rel), encoding="utf-8") as f:
        return json.load(f)


F = ler(DADOS)["respostas"]
RASCUNHOS = ler(DADOS).get("rascunhos", {})
SESSOES = ler(DADOS).get("sessoes_de_treino", {}).get("casos", {})
TEXTOS = ler(CATALOGO)["textos"]
MEMBROS = {m["id"]: m for fam in ler(BASE)["familias"] for m in fam["membros"]}
POR_NOME = {m["nome"]: m for m in MEMBROS.values()}
e = html.escape


def t(chave: str, **params) -> str:
    """Texto pt-BR do catálogo, com os parâmetros preenchidos. Chave que não existe é erro: nenhum rótulo é inventado aqui."""
    txt = TEXTOS[chave]["pt-BR"]
    for k, v in params.items():
        txt = txt.replace("{" + k + "}", str(v))
    return e(txt)


def caso(consulta: str, nome: str) -> dict:
    return next(c["result"] for c in F[consulta] if c["caso"] == nome)


def svg(d: str, cls: str = "") -> str:
    c = f' class="{cls}"' if cls else ""
    return (f'<svg{c} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" '
            f'stroke-linejoin="round" aria-hidden="true"><path d="{d}"></path></svg>')


I = {
    "link": "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7",
    "spark": "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z",
    "send": "M5 12h14M13 6l6 6-6 6",
    "stop": "M7 7h10v10H7z",
    "shield": "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4",
    "trash": "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
    "food": "M7 3v8M4 3v5a3 3 0 0 0 3 3 3 3 0 0 0 3-3V3M7 11v10M17 21V3c-2.5 1.5-3.5 4-3.5 7.5 0 1.7 1.5 2.5 3.5 2.5",
    "health": "M3 12h4l2-6 4 12 2-6h6",
    "family": "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7",
    "warn": "M12 9v4M12 17h.01M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
    "info": "M12 11v5M12 8v.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
    "offline": "M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.5h.01M3 3l18 18",
    "photo": "M4 7h3l2-2h6l2 2h3v12H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6",
    "history": "M3 12a9 9 0 1 0 3-6.7M3 4v4h4M12 8v4l3 2",
    "plus": "M12 5v14M5 12h14",
    "chevron": "M9 6l6 6-6 6",
    "list": "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
    "mic": "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
    "up": "M7 11v9H4v-9zM7 11l4-8a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.4l-1.2 6a2 2 0 0 1-2 1.6H7",
    "down": "M17 13V4h3v9zM17 13l-4 8a2 2 0 0 1-2-2v-4H5.5a2 2 0 0 1-2-2.4l1.2-6a2 2 0 0 1 2-1.6H17",
    "minus": "M5 12h14",
    "check": "M5 12.5l4.5 4.5L19 7.5",
    "chevronDown": "M6 9l6 6 6-6",
    "chevronUp": "M6 15l6-6 6 6",
    "close": "M6 6l12 12M18 6 6 18",
    "weights": "M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11",
    "calendar": "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
    "chart": "M4 19h16M6 15l4-4 3 3 5-7",
    "trophy": "M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6",
    "book": "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11",
}


def avatar(nome: str, extra: str = "") -> str:
    m = POR_NOME[nome]
    return f'<span class="mfp-avatar mfp-avatar--tone-{m["tom_avatar"]}{extra}" aria-hidden="true">{m["inicial"]}</span>'


# ---------------------------------------------------------------- partes da mensagem (ADR-0056)

def bolha(partes: list[str], extra: str = "", meta: str = "") -> str:
    m = f'<span class="mfp-chat-bubble__meta">{meta}</span>' if meta else ""
    return f'<div class="mfp-chat-bubble mfp-chat-bubble--assistant{extra}">{"".join(partes)}{m}</div>'


def p_resultado(p: dict) -> str:
    icone = {"health": ("health", " mfp-chat-result__icon--saude", ""), "nutrition": ("food", "", ""),
             "family": ("family", "", ' style="background:var(--mfp-bg-surface);color:var(--mfp-text-secondary)"')}[p["domain"]]
    meta = f'<span class="mfp-chat-result__meta">{e(p["meta"])}</span>' if p.get("meta") else ""
    acoes = []
    if p.get("link"):
        rotulo = "assistant.card.review" if p["link"]["destination"] == "nutrition.menu" else "assistant.card.open"
        acoes.append(f'<a class="mfp-button mfp-button--text mfp-button--sm" href="#">{t(rotulo)}</a>')
    undo = (p.get("undo") or {}).get("state")
    if undo == "available":
        acoes.append(f'<button class="mfp-button mfp-button--text mfp-button--sm" type="button">{t("assistant.card.undo")}</button>')
    elif undo == "done":
        acoes.append(f'<span class="mfp-badge">{t("assistant.card.undone")}</span>')
    linha = f'<div class="sx-card-actions">{"".join(acoes)}</div>' if acoes else ""
    return (f'<div class="mfp-chat-result"><span class="mfp-chat-result__icon{icone[1]}"{icone[2]}>{svg(I[icone[0]])}</span>'
            f'<span class="mfp-chat-result__content"><span class="mfp-chat-result__title">{e(p["title"])}</span>{meta}</span></div>{linha}')


def p_confirmacao(p: dict, n: str) -> str:
    destrutiva = p["level"] == "reinforced"
    estado = p["state"]
    classes = "mfp-confirm-card" + (" mfp-confirm-card--destructive" if destrutiva and estado == "pending" else "") + ("" if estado == "pending" else " mfp-confirm-card--resolved")
    cab = (svg(I["trash"]) + t("assistant.confirm.headerDestructive")) if destrutiva else (svg(I["shield"]) + t("assistant.confirm.header"))
    titulo = t(p["titleKey"], **(p.get("titleParams") or {}))
    rotulos = [d["labelKey"] for d in p["details"]]
    if len(set(rotulos)) == 1 and len(rotulos) > 1:      # lote: uma alteração por linha
        det = '<ol class="sx-changes">' + "".join(f'<li>{e(d["value"])}</li>' for d in p["details"]) + "</ol>"
    else:
        det = '<dl class="mfp-confirm-card__details">' + "".join(f'<dt>{t(d["labelKey"])}</dt><dd>{e(d["value"])}</dd>' for d in p["details"]) + "</dl>"
    cons = f'<p class="sx-consequence">{t(p["consequenceKey"])}</p>' if p.get("consequenceKey") else ""
    ator = f'<div class="mfp-confirm-card__actor">{avatar(p["actor"])}<span>{t("assistant.actingAs", name=p["actor"])}</span></div>'
    if estado == "pending":
        botao = (f'<button class="mfp-button mfp-button--danger" type="button">{t(p["confirmLabelKey"], **(p.get("titleParams") or {}))}</button>' if destrutiva
                 else f'<button class="mfp-button mfp-button--primary" type="button">{t(p["confirmLabelKey"])}</button>')
        acoes = f'<div class="mfp-confirm-card__actions">{botao}<button class="mfp-button mfp-button--outline" type="button">{t("assistant.confirm.cancel")}</button></div>'
    elif estado == "confirmed":
        acoes = f'<div class="mfp-confirm-card__actions"><span class="mfp-badge mfp-badge--success">{t("assistant.confirm.confirmed")}</span></div>'
    elif estado == "expired":
        acoes = (f'<div class="mfp-confirm-card__actions"><span class="sx-resolved">{t("assistant.confirm.expired")}</span>'
                 f'<button class="mfp-button mfp-button--outline mfp-button--sm" type="button">{t("assistant.confirm.askAgain")}</button></div>')
    else:
        acoes = f'<div class="mfp-confirm-card__actions"><span class="mfp-badge">{t("assistant.confirm.cancelled")}</span></div>'
    return (f'<section class="{classes}" aria-labelledby="{n}"><p class="mfp-confirm-card__header">{cab}</p>'
            f'<h3 class="mfp-confirm-card__title" id="{n}">{titulo}</h3>{det}{cons}{ator}{acoes}</section>')


PROPOSTA = {
    "workout_plan": ("assistant.proposal.workoutPlan", "assistant.proposal.savePlan", "assistant.proposal.planSaved", "health"),
    "meal_log": ("assistant.proposal.mealLog", "assistant.proposal.log", "assistant.proposal.logged", "food"),
    "recipe": ("assistant.proposal.recipe", "assistant.proposal.saveRecipe", "assistant.proposal.recipeSaved", "food"),
}
MARCA = {"default_measure": ("assistant.proposal.flag.defaultMeasure", ""), "not_found": ("assistant.proposal.flag.notFound", " mfp-badge--warning"),
         "no_quantity": ("assistant.proposal.flag.noQuantity", " mfp-badge--warning"), "restriction": ("assistant.proposal.flag.restriction", " mfp-badge--warning")}


def p_proposta(p: dict, n: str) -> str:
    cab_k, salvar_k, salvo_k, icone = PROPOSTA[p["kind"]]
    estado = p["state"]
    classes = "mfp-proposal-card" + ("" if estado == "pending" else " mfp-proposal-card--resolved")
    sub = f'<p class="mfp-proposal-card__subtitle">{e(p["subtitle"])}</p>' if p.get("subtitle") else ""
    alvo = ""
    if p.get("target"):
        nome = p["target"]["displayName"]
        alvo = f'<p class="mfp-proposal-card__target">{avatar(nome)}{t("assistant.for", name=nome)}</p>'
    itens = []
    for it in p["items"]:
        marca = MARCA.get(it.get("flag", ""))
        atencao = " mfp-proposal-card__item--attention" if it.get("flag") in ("not_found", "no_quantity") else ""
        det = f'<span class="mfp-proposal-card__item-detail">{e(it["detail"])}</span>' if it.get("detail") else ""
        selo = f'<span class="mfp-badge{marca[1]}">{t(marca[0])}</span>' if marca else ""
        linhas = ('<ol class="mfp-proposal-card__lines">' + "".join(f"<li>{e(l)}</li>" for l in it["lines"]) + "</ol>") if it.get("lines") else ""
        itens.append(f'<li class="mfp-proposal-card__item{atencao}"><span class="mfp-proposal-card__item-title">{e(it["title"])}</span>{selo}{det}{linhas}</li>')
    total = (f'<p class="mfp-proposal-card__total"><span>{t("assistant.proposal.total")}</span><span>{e(p["total"])}</span></p>') if p.get("total") else ""
    aviso = ""
    if p.get("noticeKey"):
        enf = " mfp-proposal-card__notice--emphasis" if p.get("noticeEmphasis") or p["noticeKey"].endswith("restrictionNotice") else ""
        aviso = f'<p class="mfp-proposal-card__notice{enf}">{t(p["noticeKey"])}</p>'
    if estado == "pending":
        dis = "" if p["saveEnabled"] else " disabled"
        acoes = (f'<button class="mfp-button mfp-button--primary" type="button"{dis}>{t(salvar_k)}</button>'
                 f'<button class="mfp-button mfp-button--outline" type="button">{t("assistant.proposal.adjust")}</button>'
                 f'<button class="mfp-button mfp-button--text" type="button">{t("assistant.proposal.discard")}</button>')
    elif estado == "saved":
        acoes = f'<span class="mfp-badge mfp-badge--success">{t(salvo_k)}</span><a class="mfp-button mfp-button--text mfp-button--sm" href="#">{t("assistant.card.open")}</a>'
    elif estado == "expired":
        acoes = (f'<span class="sx-resolved">{t("assistant.proposal.expired")}</span>'
                 f'<button class="mfp-button mfp-button--outline mfp-button--sm" type="button">{t("assistant.confirm.askAgain")}</button>')
    else:
        acoes = f'<span class="mfp-badge">{t("assistant.proposal.superseded" if estado == "superseded" else "assistant.proposal.discarded")}</span>'
    return (f'<section class="{classes}" aria-labelledby="{n}"><p class="mfp-proposal-card__header">{svg(I["spark"])}{t(cab_k)}</p>'
            f'<div><h3 class="mfp-proposal-card__title" id="{n}">{e(p["title"])}</h3>{sub}</div>{alvo}'
            f'<ul class="mfp-proposal-card__items">{"".join(itens)}</ul>{total}{aviso}<div class="mfp-proposal-card__actions">{acoes}</div></section>')


def p_aviso(p: dict) -> str:
    chave, params = p["messageKey"], p.get("params") or {}
    tentar = f'<div class="sx-card-actions"><button class="mfp-button mfp-button--outline mfp-button--sm" type="button">{t("assistant.retry")}</button></div>' if p.get("retry") else ""
    if p["kind"] == "safety" or chave == "assistant.menu.notApplied":
        return (f'<div class="mfp-banner mfp-banner--warning" role="note">{svg(I["warn"], "mfp-banner__icon")}'
                f'<div class="mfp-banner__content"><p class="mfp-banner__body" style="margin:0">{t(chave, **params)}</p></div></div>')
    corpo = f'<p>{t("assistant.unavailable.body")}</p>' if p["kind"] == "unavailable" else ""
    if chave == "assistant.attempts.title":
        corpo = f'<p>{t("assistant.attempts.body")}</p>'
    forte = ("<p><strong>", "</strong></p>") if p["kind"] == "unavailable" or chave == "assistant.attempts.title" else ("<p>", "</p>")
    return f'<div class="mfp-chat-bubble mfp-chat-bubble--error" role="alert">{forte[0]}{t(chave, **params)}{forte[1]}{corpo}{tentar}</div>'


def p_dispositivo(p: dict) -> str:
    return f'<a class="mfp-button mfp-button--secondary sx-device" href="#">{t(p["labelKey"])}</a>'


def p_escolha(p: dict) -> str:
    return ('<div class="sx-choices" role="group">' + "".join(f'<button class="mfp-chip" type="button">{e(o["label"])}</button>' for o in p["options"]) + "</div>")


# ---------------------------------------------------------------- cartões de visualização (RF-IA-CONVERSA-016)

VISUAL = {  # tipo: (ícone, chave do cabeçalho, chave do "Abrir")
    "day_summary": ("food", "daySummary", "openDiary"), "week_menu": ("calendar", "weekMenu", "openMenu"),
    "todays_workout": ("weights", "todaysWorkout", "openWorkout"), "exercise_guide": ("book", "exerciseGuide", "openExercise"),
    "workout_summary": ("trophy", "workoutSummary", "openSummary"), "measure_trend": ("chart", "measureTrend", "openMeasures"),
}
MACRO = {"carbs": "carboidrato", "protein": "proteina", "fat": "gordura"}


def v_linhas(rows: list[dict], numeradas: bool = False) -> str:
    tag = "ol" if numeradas else "ul"
    itens = []
    for r in rows:
        est = r.get("state", "")
        det = f'<span class="mfp-view-card__row-detail">{e(r["detail"])}</span>' if r.get("detail") else ""
        if est == "pending" and not r.get("detail"):
            det = f'<span class="mfp-view-card__row-detail">{t("assistant.view.pending")}</span>'
        fim = f'<span class="mfp-view-card__row-trailing">{e(r["trailing"])}</span>' if r.get("trailing") else ""
        if est == "record":
            fim = f'<span class="mfp-badge mfp-badge--module-saude">{svg(I["trophy"], "mfp-badge__icon")}{t("assistant.view.record")}</span>'
        cls = f" mfp-view-card__row--{est}" if est in ("pending", "skipped") else ""
        itens.append(f'<li class="mfp-view-card__row{cls}"><span class="mfp-view-card__row-text"><span class="mfp-view-card__row-title">{e(r["title"])}</span>{det}</span>{fim}</li>')
    return f'<{tag} class="mfp-view-card__rows{" mfp-view-card__rows--numbered" if numeradas else ""}">{"".join(itens)}</{tag}>'


def v_stats(stats: list[dict]) -> str:
    return '<dl class="mfp-stat-group">' + "".join(
        f'<div class="mfp-stat{" mfp-stat--accent" if st.get("tone") == "record" else ""}"><dt>{t(st["labelKey"])}</dt><dd>{e(st["value"])}</dd></div>' for st in stats) + "</dl>"


def v_dia(p: dict) -> str:
    en = next(st for st in p["stats"] if st.get("tone") == "energy")
    macros = "".join(
        f'<div class="mfp-view-card__macro{"" if MACRO[st["tone"]] == "proteina" else " mfp-view-card__macro--" + MACRO[st["tone"]]}"><dt>{t(st["labelKey"])}</dt><dd>{e(st["value"])} <span>/ {e(st["goal"])}</span></dd>'
        f'<div class="mfp-view-card__bar" aria-hidden="true"><span style="--mfp-macro-value:{round(st["ratio"] * 100)}%"></span></div></div>'
        for st in p["stats"] if st.get("tone") in MACRO)
    return (f'<div class="mfp-view-card__energy" style="--mfp-energy-value:{en["ratio"]}"><div class="mfp-view-card__ring" aria-hidden="true"></div>'
            f'<p class="mfp-view-card__energy-text"><strong>{e(en["value"])}</strong><span>/ {e(en["goal"])}</span></p></div>'
            f'<dl class="mfp-view-card__macros">{macros}</dl>')


def v_grafico(serie: list[dict]) -> str:
    vals = [x["value"] for x in serie]
    lo, hi = min(vals), max(vals)
    pts = " ".join(f"{round(i * 300 / (len(vals) - 1), 1)},{round(64 - (v - lo) / ((hi - lo) or 1) * 56, 1)}" for i, v in enumerate(vals))
    fim = pts.split(" ")[-1].split(",")
    return (f'<div class="mfp-view-card__spark" aria-hidden="true"><svg viewBox="0 -6 300 82" preserveAspectRatio="none"><polyline points="{pts}"></polyline></svg>'
            f'<span class="mfp-view-card__spark-dot" style="left:{float(fim[0]) / 3}%;top:{(float(fim[1]) + 6) / 82 * 100}%"></span></div>')


def p_visual(p: dict, n: str) -> str:
    icone, cab, abrir = VISUAL[p["kind"]]
    k = p["kind"]
    sub = f'<p class="mfp-view-card__subtitle">{e(p["subtitle"])}</p>' if p.get("subtitle") else ""
    alvo = f'<p class="mfp-view-card__target">{avatar(p["target"]["displayName"])}<span>{e(p["target"]["displayName"])}</span></p>' if p.get("target") else ""
    selo = f'<span class="mfp-badge mfp-badge--warning">{t("assistant.view.notSynced")}</span>' if p.get("syncState") == "not_synced" else ""
    corpo = []
    if p.get("emptyKey"):
        corpo.append(f'<p class="mfp-view-card__empty">{t(p["emptyKey"])}</p>')
    elif k == "day_summary":
        corpo += [v_dia(p), v_linhas(p.get("rows", []))]
    elif k == "week_menu":
        corpo.append(v_linhas(p["rows"]))
    elif k == "todays_workout":
        corpo += [v_stats(p["stats"]), v_linhas(p["rows"], True)]
    elif k == "exercise_guide":
        corpo.append('<p class="mfp-view-card__tags">' + "".join(f'<span class="mfp-badge">{e(x)}</span>' for x in p.get("tags", [])) + "</p>")
        corpo.append(f'<p class="mfp-view-card__label">{t("assistant.view.howTo")}</p><ol class="mfp-view-card__steps">' + "".join(f"<li>{e(x)}</li>" for x in p["steps"]) + "</ol>")
    elif k == "workout_summary":
        corpo += [v_stats(p["stats"]), v_linhas(p.get("rows", []))]
    elif k == "measure_trend":
        corpo += [v_stats(p["stats"]), v_grafico(p["series"])]
    acoes = []
    a = p.get("action")
    if a and a["state"] == "available":
        acoes.append(f'<button class="mfp-button mfp-button--primary mfp-button--lg mfp-view-card__primary" type="button">{t(a["labelKey"])}</button>')
    if p.get("link"):
        acoes.append(f'<a class="mfp-button mfp-button--text mfp-button--sm" href="#">{t("assistant.view." + abrir)}</a>')
    return (f'<section class="mfp-view-card mfp-view-card--{k.replace("_", "-")}" aria-labelledby="{n}">'
            f'<p class="mfp-view-card__header">{svg(I[icone])}{t("assistant.view.header." + cab)}{selo}</p>'
            f'<div><h3 class="mfp-view-card__title" id="{n}">{e(p["title"])}</h3>{sub}</div>{alvo}{"".join(corpo)}'
            f'<div class="mfp-view-card__actions">{"".join(acoes)}</div></section>')


def p_sessao(p: dict) -> str:
    """Linha de resultado de uma ação aplicada pelo app na sessão de treino do aparelho (ADR-0065)."""
    if p["state"] == "applied":
        fim = f'<button class="mfp-button mfp-button--text mfp-button--sm" type="button">{t("assistant.card.undo")}</button>'
    elif p["state"] == "undone":
        fim = f'<span class="mfp-badge">{t("assistant.workout.undone")}</span>'
    else:
        fim = ""
    meta = f'<span class="mfp-chat-result__meta">{e(p["meta"])}</span>' if p.get("meta") else ""
    return (f'<div class="mfp-chat-result"><span class="mfp-chat-result__icon mfp-chat-result__icon--saude">{svg(I["check"])}</span>'
            f'<span class="mfp-chat-result__content"><span class="mfp-chat-result__title">{t(p["titleKey"], **(p.get("titleParams") or {}))}</span>{meta}</span></div>'
            f'<div class="sx-card-actions">{fim}</div>')


def avaliacao(m: dict, aberto: bool = False) -> str:
    nota = m.get("rating", "")
    def b(tipo: str, icone: str, chave_: str) -> str:
        return f'<button class="mfp-icon-button" type="button" aria-label="{t(chave_)}" aria-pressed="{"true" if nota == tipo else "false"}">{svg(I[icone])}</button>'
    linha = f'<div class="mfp-chat-feedback" role="group" aria-label="{t("assistant.feedback.groupLabel")}">{b("helped", "up", "assistant.feedback.helped")}{b("not_helped", "down", "assistant.feedback.notHelped")}'
    if nota == "helped":
        linha += f'<span class="mfp-chat-feedback__thanks" role="status">{t("assistant.feedback.thanks")}</span>'
    linha += "</div>"
    if not aberto:
        return linha
    motivos = "".join(f'<button class="mfp-chip" type="button" aria-pressed="{"true" if i == 0 else "false"}">{t("assistant.feedback.reason." + r)}</button>'
                      for i, r in enumerate(["notUnderstood", "wrongInformation", "unrequestedAction", "other"]))
    return (linha + f'<section class="mfp-chat-feedback__panel" aria-labelledby="fb-t"><h3 class="mfp-chat-feedback__title" id="fb-t">{t("assistant.feedback.reasonTitle")}</h3>'
            f'<div class="mfp-chat-feedback__reasons" role="group">{motivos}</div>'
            f'<label class="mfp-checkbox"><input class="mfp-checkbox__input" type="checkbox"><span class="mfp-checkbox__box" aria-hidden="true"></span>'
            f'<span class="mfp-checkbox__text"><span class="mfp-checkbox__label">{t("assistant.feedback.share")}</span></span></label>'
            f'<button class="mfp-button mfp-button--primary mfp-button--sm" type="button">{t("assistant.feedback.send")}</button></section>')


# ---------------------------------------------------------------- painel do modo treino (RF-IA-TREINO-002, componente WorkoutCoach)

def passos(ses: dict) -> str:
    total = len(ses["exercises"])
    itens = []
    for i, x in enumerate(ses["exercises"]):
        atual = ' aria-current="step"' if x["state"] == "current" else ""
        itens.append(f'<li class="mfp-step-progress__step{"" if x["state"] == "pending" else " mfp-step-progress__step--" + x["state"]}"><a class="mfp-step-progress__btn" href="#" '
                     f'aria-label="{t("assistant.workout.exerciseOf", n=i + 1, total=total)}: {e(x["name"])}"{atual}></a></li>')
    return f'<ol class="mfp-step-progress" aria-label="{t("assistant.workout.exerciseOf", n=ses["exerciseIndex"] + 1, total=total)}">{"".join(itens)}</ol>'


def ajuste(rotulo: str, valor: str, unidade: str) -> str:
    return (f'<div class="mfp-workout-coach__value" role="group" aria-label="{rotulo}">'
            f'<p class="mfp-workout-coach__number"><strong>{valor}</strong><span>{unidade}</span></p>'
            f'<button class="mfp-workout-coach__step" type="button" aria-label="{t("assistant.workout.decrease", field=rotulo.lower())}">{svg(I["minus"])}</button>'
            f'<button class="mfp-workout-coach__step" type="button" aria-label="{t("assistant.workout.increase", field=rotulo.lower())}">{svg(I["plus"])}</button></div>')


def painel(ses: dict, sem_conexao: bool = False) -> str:
    """`sem_conexao`: painel do web-app, cuja sessão vive no serviço e por isso não registra sem internet (RN-IA-TREINO-014)."""
    modo = ses["mode"]
    total = len(ses["exercises"])
    pos = t("assistant.workout.exerciseOf", n=ses["exerciseIndex"] + 1, total=total)
    serie = t("assistant.workout.setOf", n=ses["setIndex"] + 1, total=ses["setCount"])
    alvo = f'<p class="mfp-workout-coach__target">{avatar(ses["target"]["displayName"])}<span>{t("assistant.workout.of", name=ses["target"]["displayName"])}</span></p>' if ses.get("target") else ""
    if ses.get("collapsed"):
        return (f'<section class="mfp-workout-coach mfp-workout-coach--collapsed proto-center" aria-label="{t("assistant.workout.panel")}">{alvo}<div class="mfp-workout-coach__compact">'
                f'<p class="mfp-workout-coach__compact-text"><strong>{e(ses["exerciseName"])}</strong><span>{serie}</span></p>'
                f'<button class="mfp-button mfp-button--primary" type="button">{t("assistant.workout.logShort")}</button>'
                f'<button class="mfp-icon-button" type="button" aria-label="{t("assistant.workout.expand")}">{svg(I["chevronUp"])}</button></div></section>')
    topo = (f'<div class="mfp-workout-coach__top"><p class="mfp-workout-coach__workout"><strong>{e(ses["workoutName"])}</strong><span>{pos} · {t("assistant.workout.elapsed", time=ses["elapsed"])}</span></p>'
            f'<button class="mfp-icon-button" type="button" aria-label="{t("assistant.workout.leaveMode")}">{svg(I["chevronDown"])}</button></div>{passos(ses)}')
    nome = f'<h2 class="mfp-workout-coach__exercise">{e(ses["exerciseName"])}</h2>'
    if modo == "idle":
        corpo = (f'{nome}<p class="mfp-workout-coach__set">{t("assistant.workout.idle")}</p>'
                 f'<button class="mfp-button mfp-button--primary mfp-workout-coach__primary" type="button">{t("assistant.workout.finishWithLogged")}</button>'
                 f'<button class="mfp-button mfp-button--outline mfp-workout-coach__secondary" type="button">{t("assistant.workout.discard")}</button>')
    elif modo == "finish":
        corpo = (f'{nome}<p class="mfp-workout-coach__set">{t("assistant.workout.allDone")}</p>'
                 f'<button class="mfp-button mfp-button--primary mfp-workout-coach__primary" type="button">{svg(I["check"], "mfp-button__icon")}{t("assistant.workout.finish")}</button>')
    elif modo == "rest":
        r = ses["rest"]
        corpo = (f'<section class="mfp-rest-timer" role="timer" aria-live="off" aria-label="{t("assistant.workout.rest")}: {r["time"]}" style="--mfp-rest-value:{r["ratio"]}">'
                 f'<button type="button" class="mfp-rest-timer__adjust" aria-label="{t("assistant.workout.restMinusLabel")}">{t("assistant.workout.restMinus")}</button>'
                 f'<div class="mfp-rest-timer__center"><p class="mfp-rest-timer__label">{t("assistant.workout.rest")}</p><p class="mfp-rest-timer__time">{r["time"]}</p>'
                 f'<p class="mfp-rest-timer__next">{t("assistant.workout.next", n=r["nextSet"], detail=r["nextDetail"])}</p></div>'
                 f'<button type="button" class="mfp-rest-timer__adjust" aria-label="{t("assistant.workout.restPlusLabel")}">{t("assistant.workout.restPlus")}</button>'
                 f'<div class="mfp-rest-timer__track" aria-hidden="true"><div class="mfp-rest-timer__fill"></div></div></section>'
                 f'<button class="mfp-button mfp-button--outline mfp-workout-coach__secondary" type="button">{t("assistant.workout.skipRest")}</button>')
    else:
        if ses.get("suggestedWeightKg") is None:
            carga = f'<p class="mfp-workout-coach__bodyweight">{t("assistant.workout.bodyweight")}</p>'
        else:
            carga = ajuste(t("assistant.workout.weight"), str(ses["suggestedWeightKg"]).replace(".", ","), t("assistant.workout.kg"))
        parado = " disabled" if sem_conexao else ""
        fim = (f'<p class="mfp-workout-coach__workout mfp-workout-coach__warning" role="status">{t("assistant.workout.webOffline")}</p>' if sem_conexao else
               f'<div class="mfp-workout-coach__more"><button class="mfp-chip" type="button">{svg(I["book"], "mfp-chip__icon")}{t("assistant.workout.howTo")}</button>'
               f'<button class="mfp-chip" type="button">{t("assistant.workout.skip")}</button></div>')
        corpo = (f'<div class="mfp-workout-coach__now">{nome}<p class="mfp-workout-coach__set">{serie}</p></div>'
                 f'<div class="mfp-workout-coach__values">{carga}{ajuste(t("assistant.workout.reps"), str(ses["suggestedReps"]), t("assistant.workout.repsUnit"))}</div>'
                 f'<button class="mfp-button mfp-button--primary mfp-workout-coach__primary" type="button"{parado}>{svg(I["check"], "mfp-button__icon")}{t("assistant.workout.logSet")}</button>{fim}')
    return f'<section class="mfp-workout-coach mfp-workout-coach--{modo} proto-center" aria-label="{t("assistant.workout.panel")}">{alvo}{topo}{corpo}</section>'


def faixa_treino(nome: str, rotulo: str) -> str:
    return (f'<div class="mfp-workout-coach mfp-workout-coach--strip proto-center"><div class="mfp-workout-coach__compact">'
            f'<span class="mfp-chat-result__icon mfp-chat-result__icon--saude">{svg(I["weights"])}</span>'
            f'<p class="mfp-workout-coach__compact-text"><strong>{t("assistant.workout.panel")}</strong><span>{e(nome)}</span></p>'
            f'<button class="mfp-button mfp-button--secondary mfp-workout-coach__secondary" type="button">{t(rotulo)}</button></div></div>')


def mensagem(m: dict, seq: list[int], avaliar: str = "") -> str:
    out: list[str] = []
    if m["role"] == "user":
        anexo = any(p["type"] == "attachment" for p in m["parts"])
        txt = "".join(f'<p class="mfp-chat-bubble__text">{e(p["text"])}</p>' for p in m["parts"] if p["type"] == "text")
        foto = f'<span class="sx-thumb">{svg(I["photo"])}</span>' if anexo else ""
        meta = t("assistant.photoSent") if anexo else (t("assistant.notSent") if m["state"] == "not_sent" else "")
        if m.get("inputMode") == "voice":
            meta = svg(I["mic"], "sx-mic") + t("assistant.voice.dictated")
        meta = f'<span class="mfp-chat-bubble__meta">{meta}</span>' if meta else ""
        out.append(f'<div class="mfp-chat-bubble mfp-chat-bubble--user">{foto}{txt}{meta}</div>')
        if m["state"] == "not_sent":
            out.append(f'<div class="sx-card-actions sx-card-actions--end"><button class="mfp-button mfp-button--outline mfp-button--sm" type="button">{t("assistant.retry")}</button></div>')
        return "".join(out)
    dentro: list[str] = []

    def fecha(ultimo: bool = False) -> None:
        if dentro:
            extra = " mfp-chat-bubble--streaming" if ultimo and m["state"] == "streaming" else ""
            meta = t("assistant.interrupted") if ultimo and m["state"] == "interrupted" else ""
            out.append(bolha(dentro[:], extra, meta))
            dentro.clear()

    for p in m["parts"]:
        tp = p["type"]
        if tp == "text":
            dentro.append(f'<p class="mfp-chat-bubble__text">{e(p["text"])}</p>')
        elif tp == "result_card":
            dentro.append(p_resultado(p))
        elif tp == "session_action":
            dentro.append(p_sessao(p))
        elif tp == "tool_status":
            if p["state"] == "running":
                fecha()
                out.append(f'<p class="mfp-chat-status" role="status"><span class="mfp-typing" aria-hidden="true"><span></span><span></span><span></span></span>{t(p["statusKey"])}</p>')
        else:
            fecha()
            seq[0] += 1
            n = f"cartao-{seq[0]}"
            out.append({"confirmation": lambda: p_confirmacao(p, n), "proposal": lambda: p_proposta(p, n), "notice": lambda: p_aviso(p),
                        "device_action": lambda: p_dispositivo(p), "choice": lambda: p_escolha(p), "view_card": lambda: p_visual(p, n)}[tp]())
    fecha(True)
    if avaliar:
        out.append(avaliacao(m, avaliar == "aberto"))
    return "".join(out)


def avaliavel(m: dict) -> bool:
    """A avaliação aparece na última resposta concluída, sem cartão aguardando decisão e sem aviso de falha (RN-IA-CONVERSA-022)."""
    if m["role"] != "assistant" or m["state"] != "complete":
        return False
    return not any(p.get("state") == "pending" or p["type"] in ("notice", "choice") for p in m["parts"])


def conversa(nome: str, seq: list[int], painel_aberto: bool = False) -> str:
    c = caso("GetConversation", nome)
    msgs = c["messages"]
    out = []
    for i, m in enumerate(msgs):
        av = ""
        if i == len(msgs) - 1 and avaliavel(m) and not painel_aberto:
            av = "aberto" if m.get("rating") == "not_helped" else "linha"
        out.append(mensagem(m, seq, av))
    return '<div class="mfp-chat" role="log">' + "".join(out) + "</div>"


def faixa(tipo: str, icone: str, titulo: str, corpo: str) -> str:
    tt = f'<p class="mfp-banner__title">{titulo}</p>' if titulo else ""
    return (f'<div class="mfp-banner mfp-banner--{tipo}">{svg(I[icone], "mfp-banner__icon")}'
            f'<div class="mfp-banner__content">{tt}<p class="mfp-banner__body" style="margin:0">{corpo}</p></div></div>')


def boas_vindas() -> str:
    return (f'<section class="mfp-empty-state" aria-labelledby="ola"><div class="mfp-empty-state__illustration mfp-empty-state__illustration--assistente">{svg(I["spark"])}</div>'
            f'<h2 class="mfp-empty-state__title" id="ola">{t("assistant.greeting")}</h2></section>')


def compositor(inicio: dict, modo: str = "livre", sugestoes: bool = False, dica: str = "", rascunho: str = "", anexo: bool = False, treino: bool = False, so_texto: bool = False) -> str:
    nome = inicio["actingAs"]["displayName"]
    sug = ""
    if sugestoes and inicio["suggestions"]:
        sug = ('<div class="mfp-composer__suggestions">' + "".join(
            f'<button class="mfp-chip mfp-chip--suggestion" type="button">{t("assistant.suggestion." + s)}</button>' for s in inicio["suggestions"]) + "</div>")
    # Foto e ditado saem do campo na opção "Só texto" do protótipo: é a tela da plataforma que ainda não os tem.
    opcional = not anexo and modo != "ditando" and (not treino or so_texto)
    so_se = (lambda html: f'<sc-if value="{{{{comAnexos}}}}">{html}</sc-if>' if html else "") if opcional else (lambda html: html)
    curta = "{{dicaDoCampo}}" if opcional else t("assistant.inputShort")
    rot = t(dica) if dica else (curta if inicio.get("photoInput") else t("assistant.inputLabel"))
    parado = modo in ("bloqueado", "longa")
    campo = f'<textarea class="mfp-composer__input" rows="1" placeholder="{rot}" aria-label="{t("assistant.inputLabel")}"{" disabled" if modo == "bloqueado" else ""}{" data-cheio" if modo == "longa" else ""}>{e(rascunho)}</textarea>'
    if modo == "respondendo":
        botao = f'<button class="mfp-icon-button mfp-icon-button--filled" type="button" aria-label="{t("assistant.stop")}">{svg(I["stop"])}</button>'
    else:
        botao = f'<button class="mfp-icon-button mfp-icon-button--filled" type="button" aria-label="{t("assistant.send")}"{" disabled" if parado else ""}>{svg(I["send"])}</button>'
    conta = f'<p class="sx-counter" role="status">{t("assistant.counter", count="2.140")}</p>' if modo == "longa" else ""
    travado = " disabled" if modo == "bloqueado" else ""
    foto = f'<button class="mfp-icon-button" type="button" aria-label="{t("assistant.photo.attach")}"{travado}>{svg(I["photo"])}</button>' if inicio.get("photoInput") else ""
    if modo == "ditando":
        campo = campo.replace('class="mfp-composer__input"', 'class="mfp-composer__input" aria-live="polite"').replace(f'placeholder="{rot}"', f'placeholder="{t("assistant.voice.listening")}"')
        mic = f'<button class="mfp-icon-button mfp-icon-button--filled sx-listening" type="button" aria-label="{t("assistant.voice.stop")}" aria-pressed="true">{svg(I["mic"])}</button>'
        conta = f'<p class="sx-note" role="status" style="padding-inline:var(--mfp-space-2)">{t("assistant.voice.listening")}</p>'
    else:
        mic = f'<button class="mfp-icon-button{" mfp-icon-button--tonal" if treino else ""}" type="button" aria-label="{t("assistant.voice.start")}"{travado}>{svg(I["mic"])}</button>'
    if modo == "respondendo":
        mic = ""
    if modo == "ditando":
        foto = ""
    miniatura = (f'<div class="sx-attach"><span class="sx-thumb sx-thumb--sm">{svg(I["photo"])}</span><span class="sx-note">{t("assistant.photo.notStored")}</span>'
                 f'<button class="mfp-icon-button" type="button" aria-label="{t("assistant.photo.remove")}">{svg(I["close"])}</button></div>') if anexo else ""
    if treino and modo == "livre":
        campo = campo.replace(f'placeholder="{rot}"', f'placeholder="{t("assistant.workout.voiceHint")}"')
    return (f'<div class="mfp-composer proto-center">{sug}{miniatura}<div class="mfp-composer__bar">{so_se(foto)}{campo}{so_se(mic)}{botao}</div>{conta}'
            f'<p class="mfp-composer__context">{avatar(nome)}{t("assistant.actingAs", name=nome)}</p></div>')


# ---------------------------------------------------------------- telas

ESTILO = """
.proto-shell__body > * { flex-shrink: 0; }
.sx-card-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--mfp-space-2); margin-top: var(--mfp-space-2); }
.sx-card-actions--end { align-self: flex-end; margin-top: 0; }
.sx-choices { display: flex; flex-wrap: wrap; gap: var(--mfp-space-2); align-self: flex-start; max-width: 88%; }
.sx-device { align-self: flex-start; text-decoration: none; }
.sx-changes { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 4px; font: 400 14px/1.45 var(--mfp-font-sans); }
.sx-consequence { margin: 0; font: 500 14px/1.45 var(--mfp-font-sans); color: var(--mfp-danger-fg); }
.sx-resolved { font: 500 13px/1.4 var(--mfp-font-sans); color: var(--mfp-text-secondary); }
.sx-thumb { display: grid; place-items: center; width: 112px; height: 84px; margin-bottom: 8px; border-radius: var(--mfp-radius-md); background: color-mix(in srgb, currentColor 18%, transparent); }
.sx-thumb svg { width: 28px; height: 28px; }
.sx-counter { margin: 0; padding-inline: var(--mfp-space-2); font: 500 12px/1.3 var(--mfp-font-sans); color: var(--mfp-danger-fg); font-variant-numeric: tabular-nums; }
.sx-note { margin: 0; font: 400 13px/1.45 var(--mfp-font-sans); color: var(--mfp-text-secondary); }
.sx-stack { display: flex; flex-direction: column; gap: var(--mfp-space-3); min-width: 0; }
.sx-list { list-style: none; margin: 0; padding: 0; border: 1px solid var(--mfp-border-default); border-radius: var(--mfp-radius-lg); background: var(--mfp-bg-surface); overflow: hidden; }
.sx-row { display: flex; align-items: center; }
.sx-row > .mfp-list-item { flex: 1; min-width: 0; text-decoration: none; color: inherit; }
.sx-row > .mfp-icon-button { flex: none; margin-right: 4px; }
.mfp-empty-state { margin-block: auto; }
"""

# Só as telas internas com aviso: a Snackbar fica a 24 px de baixo, porque não há TabBar, e no centro da janela em
# qualquer largura, como em `proto.css` (README da Snackbar, DEC-1050).
ESTILO_AVISO = """.proto-snackbar { bottom: var(--mfp-space-6); }
"""

# Só a tela Assistente: anexo, ditado e rodapé com o painel do treino (as outras duas telas não mudam).
ESTILO_ASSISTENTE = """.mfp-workout-coach__warning { flex: none; display: grid; place-items: center; min-height: 44px; text-align: center; }
.sx-thumb--sm { width: 56px; height: 44px; margin: 0; background: var(--mfp-bg-subtle); color: var(--mfp-text-secondary); }
.sx-attach { display: flex; align-items: center; gap: var(--mfp-space-2); padding-inline: var(--mfp-space-2); }
.sx-attach .sx-note { flex: 1; }
.sx-mic { width: 14px; height: 14px; vertical-align: -2px; margin-right: 4px; }
.sx-listening { animation: sx-pulse 1.4s ease-in-out infinite; }
@keyframes sx-pulse { 50% { box-shadow: 0 0 0 8px color-mix(in srgb, var(--mfp-action-primary-bg) 22%, transparent); } }
@media (prefers-reduced-motion: reduce) { .sx-listening { animation: none; } }
.sx-foot { flex: none; display: flex; flex-direction: column; }
/* O campo cresce com o texto até a altura máxima do Composer, e depois rola. */
.mfp-composer__input[data-cheio] { height: 144px; }
.mfp-composer__input:placeholder-shown { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
"""

CABECA = """<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>@@TITULO@@</title>
<script src="../../../_compartilhado/_runtime/react.js"></script>
<script src="../../../_compartilhado/_runtime/react-dom.js"></script>
<script src="../../../_compartilhado/_runtime/support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&amp;family=Fraunces:wght@600&amp;display=swap">
<link rel="stylesheet" href="../../../../design-system/tokens/tokens.css">
<link rel="stylesheet" href="../../../../design-system/componentes/mfp-components.css">
<link rel="stylesheet" href="../../../_compartilhado/proto.css">
<style>
@@ESTILO@@
</style>
</helmet>
<div class="proto proto--adaptive" data-theme="{{theme}}" data-size="{{size}}">
  <div class="mfp-app proto-screen">
   <div class="proto-shell">
    <nav class="mfp-nav-rail proto-rail-compact" aria-label="Navegação principal">
      <sc-for list="{{tabs}}" as="t">
        <a class="mfp-nav-rail__item" href="{{t.href}}" aria-current="{{t.current}}" data-module="{{t.module}}">
          <span class="mfp-nav-rail__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{{t.icon}}"></path></svg></span>
          <span>{{t.label}}</span>
        </a>
      </sc-for>
    </nav>
    <nav class="mfp-nav-rail mfp-nav-rail--expanded proto-rail-expanded" aria-label="Navegação principal">
      <div class="mfp-nav-rail__header"><span class="proto-logo"><span class="proto-logo__symbol"><img src="../../../../marca/logotipo/simbolo.svg" alt=""></span>My Family Pal</span></div>
      <sc-for list="{{tabs}}" as="t">
        <a class="mfp-nav-rail__item" href="{{t.href}}" aria-current="{{t.current}}" data-module="{{t.module}}">
          <span class="mfp-nav-rail__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{{t.icon}}"></path></svg></span>
          <span>{{t.label}}</span>
        </a>
      </sc-for>
    </nav>
    <div class="proto-shell__main" style="position:relative">
      <header class="mfp-top-bar mfp-top-bar--large proto-center">
        <sc-if value="{{backHref}}"><a class="mfp-icon-button mfp-icon-button--outline" href="{{backHref}}" aria-label="Voltar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"></path></svg></a></sc-if>
        <div class="mfp-top-bar__titles"><h1 class="mfp-top-bar__title">{{title}}</h1></div>
        <div class="mfp-top-bar__actions">@@ACOES@@</div>
      </header>
      <main class="mfp-screen__body proto-shell__body proto-center" style="gap:var(--mfp-space-4)">
@@BLOCOS@@
      </main>
@@RODAPE@@
      <sc-if value="{{showTabs}}">
      <nav class="mfp-tab-bar" aria-label="Navegação principal">
        <sc-for list="{{tabs}}" as="t" hint-placeholder-count="5">
          <a class="mfp-tab-bar__item" href="{{t.href}}" aria-current="{{t.current}}" data-module="{{t.module}}">
            <span class="mfp-tab-bar__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{{t.icon}}"></path></svg></span>
            <span>{{t.label}}</span>
          </a>
        </sc-for>
      </nav>
      </sc-if>
    </div>
   </div>
@@SOBREPOSTOS@@
    <sc-if value="{{snack}}">
      <div class="proto-snackbar"><div class="mfp-snackbar" role="status"><p class="mfp-snackbar__text">{{snack}}</p></div></div>
    </sc-if>
  </div>
  <div class="proto-dock" aria-label="Controles do protótipo (não fazem parte da tela)">
    <div class="proto-dock__row" style="justify-content:space-between"><p class="proto-dock__title">Protótipo · rascunho</p><sc-if value="{{tbc}}"><span class="proto-tbc">A decidir: {{tbc}}</span></sc-if></div>
    <div class="proto-dock__row">
      <label class="proto-dock__label" for="proto-state">Estado</label>
      <select id="proto-state" class="proto-dock__select" value="{{state}}" onChange="{{onState}}">
        <sc-for list="{{states}}" as="s"><option value="{{s.id}}">{{s.label}}</option></sc-for>
      </select>
    </div>
    <div class="proto-dock__row">
      <span class="proto-dock__label">Tema</span>
      <div class="mfp-segmented" role="group" aria-label="Tema">
        <sc-for list="{{themes}}" as="t"><button type="button" class="mfp-segmented__item" aria-pressed="{{t.pressed}}" onClick="{{t.pick}}">{{t.label}}</button></sc-for>
      </div>
    </div>
    <div class="proto-dock__row">
      <span class="proto-dock__label">Tamanho</span>
      <div class="mfp-segmented" role="group" aria-label="Tamanho de tela">
        <sc-for list="{{sizes}}" as="z"><button type="button" class="mfp-segmented__item" aria-pressed="{{z.pressed}}" onClick="{{z.pick}}">{{z.label}}</button></sc-for>
      </div>
    </div>
@@OPCOES@@  </div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":1020}}'>
const CFG = @@CFG@@;
class Component extends DCLogic {
  renderVals() {
    const q = new URLSearchParams(window.location.search);
    const st = this.state || {};
    const theme = st.theme || q.get('theme') || 'system';
    const size = st.size || q.get('size') || 'compact';
    const themes = [['system', 'Sistema'], ['light', 'Claro'], ['dark', 'Escuro']].map(([id, label]) => ({
      id, label, pressed: String(id === theme), pick: () => this.setState({ theme: id })
    }));
    const sizes = [['compact', 'Celular'], ['medium', 'Foldable'], ['expanded', 'Tablet'], ['large', 'Web']].map(([id, label]) => ({
      id, label, pressed: String(id === size), pick: () => this.setState({ size: id })
    }));
@@CAMPO@@    const keep = (href) => href + (href.indexOf('?') < 0 ? '?' : '&') + 'size=' + size + '&theme=' + theme;
    const ids = CFG.states.map((s) => s.id);
    let state = st.state || q.get('state') || CFG.states[0].id;
    if (ids.indexOf(state) < 0) state = CFG.states[0].id;
    const S = CFG.states[ids.indexOf(state)];
    const path = (t) => t === CFG.name ? t + '.dc.html' : (t.indexOf('/') >= 0 ? t : '../' + t + '/' + t + '.dc.html');
    const link = (t, s) => keep(path(t) + (s ? '?state=' + s : ''));
    const vals = {};
    CFG.links.forEach(([t, s]) => { vals['L_' + t.replace(/[^A-Za-z0-9]/g, '') + '_' + s.replace(/[^A-Za-z0-9]/g, '') ] = link(t, s); });
    CFG.states.forEach((s) => { vals['b_' + s.id.replace(/[^A-Za-z0-9]/g, '')] = s.id === state; });
    (CFG.overlays || []).forEach((o) => { vals['o_' + o] = S.overlay === o; });
    const arch = '../../../../_arquivo/0-prototipo-inicial/';
    const ok = '../../../3-aprovado/';
    const tabs = [
      { id: 'home', label: 'Início', href: arch + 'Main.dc.html', module: '', icon: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' },
      { id: 'food', label: 'Alimentação', href: keep(ok + 'alimentacao/Cardapio/Cardapio.dc.html'), module: 'alimentacao', icon: 'M7 3v8M4 3v5a3 3 0 0 0 3 3 3 3 0 0 0 3-3V3M7 11v10M17 21V3c-2.5 1.5-3.5 4-3.5 7.5 0 1.7 1.5 2.5 3.5 2.5' },
      { id: 'health', label: 'Saúde', href: keep(ok + 'saude-e-exercicios/TreinosPlano/TreinosPlano.dc.html'), module: 'saude', icon: 'M3 12h4l2-6 4 12 2-6h6' },
      { id: 'ai', label: 'Assistente', href: link('Assistente', 'inicio'), module: 'assistente', icon: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z' },
      { id: 'family', label: 'Família', href: keep(ok + 'identidade-e-familia/Familia/Familia.dc.html'), module: '', icon: 'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3M15.5 5.2a3.5 3.5 0 0 1 0 6.6' }
    ].map((t) => ({ ...t, current: t.id === 'ai' ? 'page' : 'false' }));
    const L = (pair) => pair ? link(pair[0] || CFG.name, pair[1]) : '';
    return {
      ...vals, theme, themes, size, sizes, state, tabs,@@VALORES_CAMPO@@
      states: CFG.states.map((s) => ({ id: s.id, label: s.label })),
      onState: (e) => this.setState({ state: e.target.value }),
      title: S.title || CFG.title, backHref: L(S.back), showTabs: S.tabs !== false,
      snack: S.snack || '', tbc: S.tbc === undefined ? CFG.tbc : S.tbc
    };
  }
}
</script>
</body>
</html>
"""


# Só a tela Assistente: a plataforma que ainda não tem foto e ditado mostra o campo sem os dois botões (?campo=texto), e a que
# guarda a sessão do treino no serviço mostra o painel que espera a internet (?sessao=servico, RN-IA-TREINO-014).
OPCAO_CAMPO = """    <div class="proto-dock__row">
      <span class="proto-dock__label">Campo</span>
      <div class="mfp-segmented" role="group" aria-label="Campo de mensagem">
        <sc-for list="{{campos}}" as="c"><button type="button" class="mfp-segmented__item" aria-pressed="{{c.pressed}}" onClick="{{c.pick}}">{{c.label}}</button></sc-for>
      </div>
    </div>
    <div class="proto-dock__row">
      <span class="proto-dock__label">Sessão do treino</span>
      <div class="mfp-segmented" role="group" aria-label="Onde vive a sessão do treino">
        <sc-for list="{{sessoes}}" as="c"><button type="button" class="mfp-segmented__item" aria-pressed="{{c.pressed}}" onClick="{{c.pick}}">{{c.label}}</button></sc-for>
      </div>
    </div>
"""


def logica_do_campo() -> str:
    return f"""    const campo = st.campo || q.get('campo') || 'completo';
    const campos = [['completo', 'Foto e ditado'], ['texto', 'Só texto']].map(([id, label]) => ({{
      id, label, pressed: String(id === campo), pick: () => this.setState({{ campo: id }})
    }}));
    const comAnexos = campo !== 'texto';
    const dicaDoCampo = comAnexos ? '{t("assistant.inputShort")}' : '{t("assistant.inputLabel")}';
    const sessao = st.sessao || q.get('sessao') || 'aparelho';
    const sessoes = [['aparelho', 'Apps'], ['servico', 'Web']].map(([id, label]) => ({{
      id, label, pressed: String(id === sessao), pick: () => this.setState({{ sessao: id }})
    }}));
    const sessaoNoServico = sessao === 'servico';
    const sessaoNoAparelho = !sessaoNoServico;
"""


def chave(estado: str) -> str:
    return "".join(c for c in estado if c.isalnum())


def L(tela: str, estado: str) -> str:
    return "{{L_" + tela + "_" + chave(estado) + "}}"


def montar(nome: str, titulo: str, estados: list[dict], blocos: dict[str, str], rodapes: dict[str, str], acoes: str, links: list[list[str]],
           sobrepostos: str = "", overlays: list[str] | None = None, tbc: str = "", estilo: str = "", campo: bool = False) -> str:
    def liga(html_: str) -> str:
        # Tela ligada que está noutra etapa: o caminho entre pastas troca a etapa também.
        fora = {x: f"../../../{etapa(x)}/assistente-ia/{x}/{x}.dc.html" for x in {a for a, _ in links} | {"Assistente"} if etapa(x) != etapa(nome)}
        if not fora:
            return html_
        antes = "const path = (t) => t === CFG.name"
        assert antes in html_
        return html_.replace(antes, f"const FORA = {json.dumps(fora, sort_keys=True)};\n    const path = (t) => FORA[t] ? FORA[t] : t === CFG.name")
    b = "\n".join(f'        <sc-if value="{{{{b_{chave(s["id"])}}}}}">{blocos[s["id"]]}</sc-if>' for s in estados)
    r = "\n".join(f'      <sc-if value="{{{{b_{chave(s["id"])}}}}}">{rodapes[s["id"]]}</sc-if>' for s in estados if rodapes.get(s["id"]))
    cfg = {"name": nome, "title": titulo, "tbc": tbc, "links": links, "overlays": overlays or [], "states": estados}
    return liga(CABECA.replace("@@TITULO@@", e(titulo)).replace("@@ESTILO@@", ESTILO + estilo).replace("@@ACOES@@", acoes).replace("@@BLOCOS@@", b)
            .replace("@@RODAPE@@", r).replace("@@SOBREPOSTOS@@", sobrepostos)
            .replace("@@OPCOES@@", OPCAO_CAMPO if campo else "").replace("@@CAMPO@@", logica_do_campo() if campo else "")
            .replace("@@VALORES_CAMPO@@", " campos, comAnexos, dicaDoCampo, sessoes, sessaoNoAparelho, sessaoNoServico," if campo else "").replace("@@CFG@@", json.dumps(cfg, ensure_ascii=False)))


def botao_icone(rotulo: str, icone: str, href: str) -> str:
    return f'<a class="mfp-icon-button" href="{href}" aria-label="{rotulo}">{svg(I[icone])}</a>'


# id, rótulo do seletor, conversa (caso de GetConversation), início (caso de GetAssistantStart), extras
ASSISTENTE = [
    ("inicio", "Início, administrador (RF-IA-CONVERSA-001, -006)", None, "admin", {"sugestoes": True}),
    ("inicio-membro", "Início, membro (RF-IA-CONVERSA-006)", None, "membro", {"sugestoes": True}),
    ("inicio-dependente", "Início, dependente com conta (RF-IA-CONVERSA-006)", None, "dependente", {"sugestoes": True}),
    ("pensando", "Pedido enviado: pensando (RF-IA-CONVERSA-011)", "pensando", "admin", {"modo": "respondendo"}),
    ("respondendo", "Resposta chegando, com Parar (RF-IA-CONVERSA-011)", "respondendo", "admin", {"modo": "respondendo"}),
    ("interrompida", "Resposta interrompida (RF-IA-CONVERSA-011, -013)", "interrompida", "admin", {}),
    ("resultado", "Cartão de resultado com Abrir e Desfazer (RF-IA-CONVERSA-005)", "resultado", "admin", {}),
    ("desfeito", "Registro desfeito (RF-IA-CONVERSA-005)", "desfeito", "admin", {}),
    ("escolha", "Escolha por botões (RF-IA-CONVERSA-004, RF-IA-REGISTRO-001)", "escolha", "membro", {}),
    ("confirmacao", "Confirmação simples (RF-IA-LIMITES-004, -005)", "confirmacao", "admin", {}),
    ("reforcada", "Confirmação reforçada (RF-IA-LIMITES-004)", "reforcada", "admin", {}),
    ("confirmada", "Confirmada, com resultado (RF-IA-LIMITES-005)", "confirmada", "admin", {}),
    ("cancelada", "Cancelada (RF-IA-LIMITES-005)", "cancelada", "admin", {}),
    ("expirada", "Confirmação expirada (RF-IA-LIMITES-005)", "expirada", "admin", {}),
    ("lote", "Pedido em lote (RF-IA-LIMITES-011)", "lote", "admin", {}),
    ("so-na-tela", "Ação que só existe na tela (RF-IA-LIMITES-004)", "so-na-tela", "admin", {}),
    ("sem-permissao", "Permissão mudou antes de confirmar (RF-IA-LIMITES-010)", "sem-permissao", "admin", {}),
    ("convite", "Compartilhar convite (RF-IA-CONVERSA-010)", "convite", "admin", {}),
    ("leitor", "Abrir o leitor de código de barras (RF-IA-CONVERSA-010)", "leitor", "admin", {}),
    ("erro", "Falha ao executar (RF-IA-CONVERSA-008)", "erro", "admin", {}),
    ("falha-parcial", "Falha parcial (RF-IA-CONVERSA-008, RF-IA-LIMITES-011)", "falha-parcial", "admin", {}),
    ("nao-enviada", "Mensagem não enviada (RF-IA-CONVERSA-013)", "nao-enviada", "admin", {"faixa": "offline"}),
    ("sem-conexao", "Sem conexão (RF-IA-CONVERSA-013)", "sem-conexao", "admin", {"faixa": "offline", "modo": "bloqueado"}),
    ("limite", "Limite do mês atingido (RF-IA-CONVERSA-012)", None, "limite", {"faixa": "limite", "modo": "bloqueado"}),
    ("pausado", "Assistente pausado, com data para voltar (RF-IA-CONVERSA-018)", None, "pausado", {"faixa": "pausado", "modo": "bloqueado"}),
    ("pausado-sem-data", "Assistente pausado, sem data (RF-IA-CONVERSA-018)", None, "pausado-sem-data", {"faixa": "pausado", "modo": "bloqueado"}),
    ("muitos-pedidos", "Muitos pedidos em pouco tempo (RF-IA-CONVERSA-012)", "muitos-pedidos", "admin", {}),
    ("indisponivel", "Assistente indisponível (RF-IA-CONVERSA-012)", "indisponivel", "admin", {}),
    ("longa", "Mensagem longa demais (RF-IA-CONVERSA-012)", None, "admin", {"modo": "longa", "rascunho": "longa"}),
    ("saude", "Aviso de emergência (RF-IA-LIMITES-014)", "saude", "admin", {}),
    ("acoes-do-dia", "O que você fez por mim hoje (RF-IA-LIMITES-013)", "acoes-do-dia", "admin", {}),
    ("plano", "Proposta de plano de treino (RF-IA-PLANOS-001)", "plano", "admin", {}),
    ("ajustar", "Ajustar a proposta (RF-IA-PLANOS-001)", "ajustar", "admin", {"dica": "assistant.proposal.adjustHint"}),
    ("plano-ajustado", "Proposta substituída por outra (RF-IA-PLANOS-001)", "plano-ajustado", "admin", {}),
    ("plano-salvo", "Plano salvo (RF-IA-PLANOS-001)", "plano-salvo", "admin", {}),
    ("plano-dependente", "Plano para a Lia (RF-IA-PLANOS-001)", "plano-dependente", "admin", {}),
    ("plano-expirado", "Proposta expirada (RF-IA-PLANOS-001)", "plano-expirado", "admin", {}),
    ("plano-descartado", "Proposta descartada (RF-IA-PLANOS-001)", "plano-descartado", "admin", {}),
    ("plano-falha", "Falha ao salvar o plano (RF-IA-PLANOS-001)", "plano-falha", "admin", {}),
    ("plano-recusado", "Dor ou lesão: sem plano (RF-IA-PLANOS-001, RF-IA-LIMITES-014)", "plano-recusado", "admin", {}),
    ("refeicao", "Proposta de refeição (RF-IA-REGISTRO-001)", "refeicao", "membro", {}),
    ("refeicao-marcas", "Medida padrão e item não encontrado (RF-IA-REGISTRO-001)", "refeicao-marcas", "membro", {}),
    ("refeicao-dependente", "Refeição da Lia, com aviso de restrição (RF-IA-REGISTRO-001)", "refeicao-dependente", "admin", {}),
    ("refeicao-registrada", "Refeição registrada (RF-IA-REGISTRO-001)", "refeicao-registrada", "membro", {}),
    ("refeicao-falha", "Falha ao registrar (RF-IA-REGISTRO-001)", "refeicao-falha", "membro", {}),
    ("planejado", "Comi o planejado (RF-IA-REGISTRO-001)", "planejado", "admin", {}),
    ("receita-foto", "Escolher a foto da receita (RF-IA-RECEITA-001)", "receita-foto", "admin", {}),
    ("receita", "Proposta de receita com ingredientes a resolver (RF-IA-RECEITA-001)", "receita", "admin", {}),
    ("receita-pronta", "Proposta de receita pronta para salvar (RF-IA-RECEITA-001)", "receita-pronta", "admin", {}),
    ("receita-salva", "Receita salva (RF-IA-RECEITA-001)", "receita-salva", "admin", {}),
    ("foto-ilegivel", "Foto sem receita legível (RF-IA-RECEITA-001)", "foto-ilegivel", "admin", {}),
    ("foto-recusada", "Arquivo não aceito (RF-IA-RECEITA-001)", "foto-recusada", "admin", {}),
    ("cardapio", "Cardápio com pedidos (RF-IA-CARDAPIO-001)", "cardapio", "admin", {}),
    ("cardapio-avisos", "Pedido que não pôde ser atendido (RF-IA-CARDAPIO-001)", "cardapio-avisos", "admin", {}),
    ("cardapio-recusado", "Pedido que o app não sabe aplicar (RF-IA-CARDAPIO-001)", "cardapio-recusado", "admin", {}),
    ("retomada", "Conversa retomada do histórico (RF-IA-CONVERSA-009)", "retomada", "admin", {"back": ["HistoricoConversas", "lista"]}),
    # rodada r02: cartões de visualização, foto, ditado, avaliação, limite de tentativas e modo treino
    ("cartao-dia", "Cartão: resumo do dia (RF-IA-CONVERSA-016)", "cartao-dia", "admin", {}),
    ("cartao-dia-vazio", "Cartão: dia sem registros (RF-IA-CONVERSA-016)", "cartao-dia-vazio", "admin", {}),
    ("cartao-dia-dependente", "Cartão: dia da Lia (RF-IA-CONVERSA-016)", "cartao-dia-dependente", "admin", {}),
    ("cartao-cardapio", "Cartão: cardápio da semana (RF-IA-CONVERSA-016)", "cartao-cardapio", "admin", {}),
    ("cartao-medida", "Cartão: evolução do peso (RF-IA-CONVERSA-016)", "cartao-medida", "admin", {}),
    ("treino-hoje", "Cartão: treino de hoje, com Começar treino (RF-IA-CONVERSA-016, RF-IA-TREINO-001)", "treino-hoje", "admin", {}),
    ("foto-anexada", "Foto anexada, antes de enviar (RF-IA-CONVERSA-014)", None, "admin", {"anexo": True, "rascunho": "foto"}),
    ("foto-prato", "Foto do prato vira proposta de registro (RF-IA-CONVERSA-014)", "foto-prato", "admin", {}),
    ("foto-embalagem", "Foto de embalagem (RF-IA-CONVERSA-014)", "foto-embalagem", "admin", {}),
    ("foto-embalagem-web", "Foto de embalagem no web, sem o leitor (RF-IA-CONVERSA-014, -010)", "foto-embalagem-web", "admin", {}),
    ("foto-equipamento", "Foto de um aparelho da academia (RF-IA-CONVERSA-014)", "foto-equipamento", "admin", {}),
    ("foto-saude", "Foto de saúde: sem avaliação (RF-IA-CONVERSA-014, RF-IA-LIMITES-014)", "foto-saude", "admin", {}),
    ("ditando", "Ditado por voz: ouvindo (RF-IA-CONVERSA-015)", None, "admin", {"modo": "ditando", "rascunho": "ditado"}),
    ("microfone-negado", "Microfone sem permissão (RF-IA-CONVERSA-015)", None, "admin", {"faixa": "microfone", "sugestoes": True}),
    ("microfone-negado-web", "Microfone sem permissão no web, sem o botão (RF-IA-CONVERSA-015)", None, "admin", {"faixa": "microfone-web", "sugestoes": True}),
    ("avaliada", "Resposta avaliada: ajudou (RF-IA-CONVERSA-017)", "avaliada", "admin", {}),
    ("nao-ajudou", "Não ajudou: motivo e envio da conversa (RF-IA-CONVERSA-017)", "nao-ajudou", "admin", {}),
    ("limite-tentativas", "Limite de tentativas atingido (RF-IA-LIMITES-015)", "limite-tentativas", "admin", {}),
    ("proposta-nao-fechou", "Proposta que não fechou (RF-IA-LIMITES-015)", "proposta-nao-fechou", "admin", {}),
    ("treino-em-andamento", "Treino em andamento: continuar com o assistente (RF-IA-TREINO-001)", None, "admin", {"sugestoes": True, "faixa_treino": "assistant.workout.continueWithAssistant"}),
    ("treino-sem-plano", "Começar sem plano ativo (RF-IA-TREINO-001)", "treino-sem-plano", "membro", {}),
    ("treino-inicio", "Modo treino: primeira série, peso do corpo (RF-IA-TREINO-001, -002)", "treino-inicio", "admin", {"painel": "inicio"}),
    ("treino-serie", "Modo treino: série a registrar (RF-IA-TREINO-002, -003)", None, "admin", {"painel": "serie"}),
    ("treino-descanso", "Modo treino: descanso (RF-IA-TREINO-004)", None, "admin", {"painel": "descanso"}),
    ("treino-serie-voz", "Modo treino: série registrada por voz, com Desfazer (RF-IA-TREINO-003)", "treino-serie-voz", "admin", {"painel": "descanso"}),
    ("treino-serie-desfeita", "Modo treino: série desfeita (RF-IA-TREINO-003)", "treino-serie-desfeita", "admin", {"painel": "serie"}),
    ("treino-desatualizado", "Modo treino: o treino mudou enquanto o assistente respondia (RF-IA-TREINO-003)", "treino-desatualizado", "admin", {"painel": "descanso"}),
    ("treino-fora-do-limite", "Modo treino: carga fora do limite (RF-IA-TREINO-003)", "treino-fora-do-limite", "admin", {"painel": "serie"}),
    ("treino-duvida", "Modo treino: guia do exercício (RF-IA-TREINO-005)", "treino-duvida", "admin", {"painel": "serie"}),
    ("treino-dor", "Modo treino: dor durante o treino (RF-IA-TREINO-005)", "treino-dor", "admin", {"painel": "serie"}),
    ("treino-quanto-falta", "Modo treino: quanto falta (RF-IA-TREINO-006)", "treino-quanto-falta", "admin", {"painel": "serie"}),
    ("treino-troca", "Modo treino: troca de exercício na tela do treino (RF-IA-TREINO-006)", "treino-troca", "admin", {"painel": "serie"}),
    ("treino-recolhido", "Modo treino: painel recolhido com o teclado aberto (RF-IA-TREINO-002)", "treino-quanto-falta", "admin", {"painel": "recolhido"}),
    ("treino-ultima", "Modo treino: todas as séries feitas (RF-IA-TREINO-007)", "treino-ultima", "admin", {"painel": "ultima"}),
    ("treino-confirmar-fim", "Modo treino: concluir com séries por fazer (RF-IA-TREINO-007)", "treino-confirmar-fim", "admin", {"painel": "serie"}),
    ("treino-descartar", "Modo treino: descartar o treino (RF-IA-TREINO-007)", "treino-descartar", "admin", {"painel": "serie"}),
    ("treino-concluido", "Treino concluído: cartão de resumo (RF-IA-TREINO-007)", "treino-concluido", "admin", {}),
    ("treino-nao-sincronizado", "Treino concluído sem conexão (RF-IA-TREINO-007, -008)", "treino-nao-sincronizado", "admin", {"faixa": "offline", "modo": "bloqueado"}),
    ("treino-sem-conexao", "Modo treino sem conexão: o painel continua nos apps e espera a internet no web-app (RF-IA-TREINO-008)", None, "admin",
     {"painel": "serie", "faixa": "offline", "modo": "bloqueado", "sessao_por_plataforma": True}),
    ("treino-parado", "Treino parado há mais de 6 horas (RF-IA-TREINO-008)", None, "admin", {"painel": "parado"}),
    ("treino-recolhido-saida", "Saiu do modo treino: voltar ao treino (RF-IA-TREINO-001)", "treino-quanto-falta", "admin", {"faixa_treino": "assistant.workout.backToWorkout"}),
    ("treino-dependente", "Modo treino: treino da Lia (RF-IA-TREINO-002)", "treino-dependente", "admin", {"painel": "dependente"}),
]


def tela_assistente() -> str:
    estados, blocos, rodapes = [], {}, {}
    seq = [0]
    for sid, rotulo, conv, ini, x in ASSISTENTE:
        inicio = caso("GetAssistantStart", ini)
        partes = []
        if x.get("faixa") == "offline":
            partes.append(faixa("warning", "offline", "", t("assistant.offline")))
        if x.get("faixa") == "limite":
            partes.append(faixa("info", "info", t("assistant.limit.title"), t("assistant.limit.body", date="1º de janeiro")))
        if x.get("faixa") == "pausado":
            ate = inicio.get("pausedUntil")
            corpo = t("assistant.paused.bodyUntil", date=f"{ate[8:10]}/{ate[5:7]}") if ate else t("assistant.paused.body")
            partes.append(faixa("info", "info", t("assistant.paused.title"), corpo))
        if x.get("faixa") == "microfone":
            partes.append(faixa("warning", "mic", "", t("assistant.voice.denied"))
                          + f'<div class="sx-card-actions"><button class="mfp-button mfp-button--outline mfp-button--sm" type="button">{t("assistant.voice.openSettings")}</button></div>')
        if x.get("faixa") == "microfone-web":      # uma página não abre as configurações do navegador (RF-IA-CONVERSA-015, C06)
            partes.append(faixa("warning", "mic", "", t("assistant.voice.denied")))
        ses = SESSOES.get(x.get("painel", ""))
        partes.append(conversa(conv, seq) if conv else (boas_vindas() if not ses else ""))
        blocos[sid] = "".join(partes)
        comp = compositor(inicio, x.get("modo", "livre"), x.get("sugestoes", False), x.get("dica", ""), RASCUNHOS.get(x.get("rascunho", ""), ""), x.get("anexo", False), bool(ses), x.get("sessao_por_plataforma", False))
        topo = painel(ses) if ses else (faixa_treino("Puxar 1", x["faixa_treino"]) if x.get("faixa_treino") else "")
        if x.get("sessao_por_plataforma"):
            topo = f'<sc-if value="{{{{sessaoNoAparelho}}}}">{topo}</sc-if><sc-if value="{{{{sessaoNoServico}}}}">{painel(ses, sem_conexao=True)}</sc-if>'
        rodapes[sid] = f'<div class="sx-foot">{topo}{comp}</div>' if topo else comp
        s = {"id": sid, "label": rotulo}
        if ses:
            s["tabs"] = False      # modo treino: sem a barra de abas, para o painel e a conversa caberem
        if x.get("back"):
            s["back"] = x["back"]
        estados.append(s)
    acoes = botao_icone(t("assistant.newConversation"), "plus", L("Assistente", "inicio")) + botao_icone(t("assistant.history.title"), "history", L("HistoricoConversas", "lista"))
    return montar("Assistente", "Assistente", estados, blocos, rodapes, acoes, [["Assistente", "inicio"], ["HistoricoConversas", "lista"]], estilo=ESTILO_ASSISTENTE, campo=True)


def quando(iso: str) -> str:
    dia, hora = iso[:10], iso[11:16]
    meses = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]
    ref = ler(DADOS)["data_de_referencia"]
    if dia == ref:
        return f"Hoje, {hora}"
    if dia == "2026-12-07":
        return f"Ontem, {hora}"
    return f"{int(dia[8:])} {meses[int(dia[5:7]) - 1]}"


def tela_historico() -> str:
    def lista(nome: str) -> str:
        itens = caso("ListConversations", nome)["items"]
        if not itens:
            return (f'<section class="mfp-empty-state" aria-labelledby="vz"><div class="mfp-empty-state__illustration mfp-empty-state__illustration--assistente">{svg(I["history"])}</div>'
                    f'<h2 class="mfp-empty-state__title" id="vz">{t("assistant.history.empty")}</h2><p class="mfp-empty-state__body">{t("assistant.history.emptyBody")}</p>'
                    f'<div class="mfp-empty-state__actions"><a class="mfp-button mfp-button--primary" href="{L("Assistente", "inicio")}">{t("assistant.newConversation")}</a></div></section>'
                    + rodape_lista(False))
        linhas = "".join(
            f'<li class="sx-row"><a class="mfp-list-item" href="{L("Assistente", "retomada")}"><span class="mfp-list-item__content"><span class="mfp-list-item__title">{e(c["title"])}</span>'
            f'<span class="mfp-list-item__meta">{quando(c["updatedAt"])}</span></span></a>'
            f'<a class="mfp-icon-button" href="{L("HistoricoConversas", "apagar")}" aria-label="{t("assistant.history.delete")}">{svg(I["trash"])}</a></li>' for c in itens)
        return f'<div class="sx-stack"><ul class="mfp-list mfp-list--divided sx-list">{linhas}</ul></div>' + rodape_lista(True)

    def rodape_lista(com_apagar: bool, mcp: bool = False) -> str:
        conectar = (f'<li><a class="mfp-list-item" href="{L("ConexaoMcp", "conectado")}"><span class="mfp-list-item__icon mfp-list-item__icon--assistente">{svg(I["link"])}</span>'
                    f'<span class="mfp-list-item__content"><span class="mfp-list-item__title">{t("assistant.mcp.title")}</span></span><span class="mfp-list-item__chevron">{svg(I["chevron"])}</span></a></li>') if mcp else ""
        divisor = " mfp-list--divided" if mcp else ""
        apagar = (f'<a class="mfp-button mfp-button--text" style="color:var(--mfp-danger-fg);align-self:flex-start" href="{L("HistoricoConversas", "apagar-tudo")}">{t("assistant.history.deleteAll")}</a>'
                  if com_apagar else "")
        return (f'<div class="sx-stack"><p class="sx-note">{t("assistant.history.retention")}</p>{apagar}'
                f'<ul class="mfp-list{divisor} sx-list"><li><a class="mfp-list-item" href="{L("AcoesDoAssistente", "lista")}"><span class="mfp-list-item__icon mfp-list-item__icon--assistente">{svg(I["list"])}</span>'
                f'<span class="mfp-list-item__content"><span class="mfp-list-item__title">{t("assistant.actions.title")}</span></span><span class="mfp-list-item__chevron">{svg(I["chevron"])}</span></a></li>{conectar}</ul></div>')

    estados = [
        {"id": "lista", "label": "Conversas guardadas (RF-IA-CONVERSA-009)", "back": ["Assistente", "inicio"], "tabs": False},
        {"id": "apagar", "label": "Apagar uma conversa (RF-IA-CONVERSA-009)", "back": ["Assistente", "inicio"], "tabs": False, "overlay": "apagar"},
        {"id": "apagada", "label": "Conversa apagada (RF-IA-CONVERSA-009)", "back": ["Assistente", "inicio"], "tabs": False, "snack": TEXTOS["assistant.history.deleted"]["pt-BR"]},
        {"id": "apagar-tudo", "label": "Apagar todas as conversas (RF-IA-CONVERSA-009)", "back": ["Assistente", "inicio"], "tabs": False, "overlay": "tudo"},
        {"id": "vazia", "label": "Nenhuma conversa guardada (RF-IA-CONVERSA-009)", "back": ["Assistente", "inicio"], "tabs": False},
        {"id": "comMcp", "label": "Pessoa liberada para o MCP: entrada Conectar outra IA (RF-IA-MCP-002)", "back": ["Assistente", "inicio"], "tabs": False},
        {"id": "vaziaComMcp", "label": "Pessoa liberada, nenhuma conversa guardada (RF-IA-MCP-002)", "back": ["Assistente", "inicio"], "tabs": False},
    ]
    cheia = lista("lista")
    menos_uma = cheia.replace(cheia[cheia.index('<li class="sx-row">'):cheia.index("</li>") + 5], "", 1)
    blocos = {"lista": cheia, "apagar": cheia, "apagada": menos_uma, "apagar-tudo": cheia, "vazia": lista("vazia"),
              "comMcp": cheia.replace(rodape_lista(True), rodape_lista(True, True)),
              "vaziaComMcp": lista("vazia").replace(rodape_lista(False), rodape_lista(False, True))}

    def dialogo(o: str, titulo: str, botao: str, destino: str) -> str:
        return (f'    <sc-if value="{{{{o_{o}}}}}"><div class="proto-overlay"><div class="mfp-scrim mfp-scrim--contained"></div>'
                f'<section class="mfp-dialog" role="dialog" aria-modal="true" aria-labelledby="dl-{o}" aria-describedby="db-{o}"><h2 class="mfp-dialog__title" id="dl-{o}">{t(titulo)}</h2>'
                f'<p class="mfp-dialog__body" id="db-{o}">{t("assistant.history.deleteBody")}</p><div class="mfp-dialog__actions">'
                f'<a class="mfp-button mfp-button--text" href="{L("HistoricoConversas", "lista")}">{t("assistant.confirm.cancel")}</a>'
                f'<a class="mfp-button mfp-button--danger" href="{L("HistoricoConversas", destino)}">{t(botao)}</a></div></section></div></sc-if>')
    sobre = dialogo("apagar", "assistant.history.deleteTitle", "assistant.history.deleteConfirm", "apagada") + "\n" + dialogo("tudo", "assistant.history.deleteAllTitle", "assistant.history.deleteAllConfirm", "vazia")
    acoes = botao_icone(t("assistant.newConversation"), "plus", L("Assistente", "inicio"))
    links = [["Assistente", "inicio"], ["Assistente", "retomada"], ["HistoricoConversas", "lista"], ["HistoricoConversas", "apagar"], ["HistoricoConversas", "apagada"],
             ["HistoricoConversas", "apagar-tudo"], ["HistoricoConversas", "vazia"], ["AcoesDoAssistente", "lista"], ["ConexaoMcp", "conectado"]]
    return montar("HistoricoConversas", TEXTOS["assistant.history.title"]["pt-BR"], estados, blocos, {}, acoes, links, sobre, ["apagar", "tudo"], estilo=ESTILO_AVISO)


def tela_acoes() -> str:
    selo = {"done": ("assistant.actions.done", " mfp-badge--success"), "declined": ("assistant.actions.declined", " mfp-badge--warning"),
            "failed": ("assistant.actions.failed", " mfp-badge--danger"), "cancelled": ("assistant.actions.cancelled", "")}

    def lista(nome: str) -> str:
        itens = caso("ListMyAssistantActions", nome)["items"]
        if not itens:
            return (f'<section class="mfp-empty-state" aria-labelledby="vz"><div class="mfp-empty-state__illustration mfp-empty-state__illustration--assistente">{svg(I["list"])}</div>'
                    f'<h2 class="mfp-empty-state__title" id="vz">{t("assistant.actions.empty")}</h2><p class="mfp-empty-state__body">{t("assistant.actions.emptyBody")}</p></section>')
        linhas = []
        for a in itens:
            meta = [quando(a["occurredAt"])]
            if a.get("target"):
                meta.insert(0, t("assistant.for", name=a["target"]["displayName"]))
            if a.get("requestedBy"):
                meta.append(t("assistant.actions.requestedBy", name=a["requestedBy"]))
            if a["confirmation"] == "confirmed":
                meta.append(t("assistant.actions.confirmedByYou"))
            if a.get("client"):
                meta.append(t("assistant.actions.viaClient", client=a["client"]["name"]))
            k, cls = ("assistant.actions.undone", "") if a.get("undone") else selo[a["outcome"]]
            linhas.append(f'<li><div class="mfp-list-item"><span class="mfp-list-item__content"><span class="mfp-list-item__title">{e(a["summary"])}</span>'
                          f'<span class="mfp-list-item__meta">{" · ".join(meta)}</span></span><span class="mfp-list-item__trailing"><span class="mfp-badge{cls}">{t(k)}</span></span></div></li>')
        return f'<p class="sx-note">{t("assistant.actions.period")}</p><ul class="mfp-list mfp-list--divided sx-list">{"".join(linhas)}</ul>'

    estados = [
        {"id": "lista", "label": "Ações em nome do Guilherme e sobre a Lia (RF-IA-LIMITES-013)", "back": ["HistoricoConversas", "lista"], "tabs": False},
        {"id": "membro", "label": "Ações em nome da Marina (RF-IA-LIMITES-013)", "back": ["HistoricoConversas", "lista"], "tabs": False},
        {"id": "vazia", "label": "Nenhuma ação (RF-IA-LIMITES-013)", "back": ["HistoricoConversas", "lista"], "tabs": False},
        {"id": "mcp", "label": "Ações pedidas pelo Claude, por MCP (RF-IA-MCP-006)", "back": ["HistoricoConversas", "comMcp"], "tabs": False},
    ]
    blocos = {"lista": lista("admin"), "membro": lista("membro"), "vazia": lista("vazia"), "mcp": lista("mcp")}
    return montar("AcoesDoAssistente", TEXTOS["assistant.actions.title"]["pt-BR"], estados, blocos, {}, "", [["HistoricoConversas", "lista"], ["HistoricoConversas", "comMcp"]])


ESTILO_MCP = """.sx-steps { margin: 0; padding-left: 22px; display: flex; flex-direction: column; gap: var(--mfp-space-2); font: 400 15px/1.5 var(--mfp-font-sans); }
.sx-section { display: flex; flex-direction: column; gap: var(--mfp-space-3); }
.sx-address { display: flex; flex-wrap: wrap; align-items: flex-end; gap: var(--mfp-space-3); }
.sx-address .mfp-field { flex: 1 1 240px; min-width: 0; }
"""


def tela_mcp() -> str:
    """Conectar outra IA (RF-IA-MCP-002, -003, -007 e -010): só quem foi liberado vê a entrada."""
    casos = ler(DADOS)["respostas_de_outros_servicos"]["family"]["GetMyMcpAccess"]
    dados = next(c["result"] for c in casos if c["caso"] == "conectado")
    suporte = "support@my-family-pal.com"

    def data(iso: str) -> str:
        return f"{iso[8:10]}/{iso[5:7]}/{iso[:4]}"

    pontos = "".join(f"<li>{t('assistant.mcp.' + k)}</li>" for k in ("noticeData", "noticeContract", "noticeActions", "noticeRevoke"))
    aviso = (f'<section class="mfp-card sx-section" aria-labelledby="av"><h2 class="mfp-card__title" id="av">{t("assistant.mcp.noticeTitle")}</h2>'
             f'<p class="mfp-card__body">{t("assistant.mcp.noticeIntro")}</p><ul class="sx-steps">{pontos}</ul></section>')
    mudou = faixa("warning", "warn", t("assistant.mcp.updatedTitle"), t("assistant.mcp.updatedBody"))
    aceitar = f'<div class="mfp-action-dock proto-center"><a class="mfp-button mfp-button--primary mfp-button--lg" href="{L("ConexaoMcp", "conectar")}">{t("assistant.mcp.accept")}</a></div>'
    passos_ = "".join(f"<li>{t('assistant.mcp.step' + str(n))}</li>" for n in (1, 2, 3, 4))
    como = (f'<section class="mfp-card sx-section" aria-labelledby="cm"><h2 class="mfp-card__title" id="cm">{t("assistant.mcp.howTitle")}</h2>'
            f'<div class="sx-address"><div class="mfp-field"><label class="mfp-field__label" for="ad">{t("assistant.mcp.address")}</label>'
            f'<input class="mfp-field__input" id="ad" readonly value="{e(dados["serverUrl"])}"></div>'
            f'<a class="mfp-button mfp-button--secondary" href="{L("ConexaoMcp", "copiado")}">{t("assistant.mcp.copy")}</a></div>'
            f'<ol class="sx-steps">{passos_}</ol></section>')
    retirar = (f'<div class="sx-stack"><p class="sx-note">{t("assistant.mcp.acceptedOn", date=data(dados["notice"]["acceptedAt"]))}</p>'
               f'<a class="mfp-button mfp-button--text" style="color:var(--mfp-danger-fg);align-self:flex-start" href="{L("ConexaoMcp", "retirarAceite")}">{t("assistant.mcp.withdraw")}</a></div>')

    def apps(clientes: list[dict]) -> str:
        if clientes:
            corpo = '<ul class="mfp-list mfp-list--divided sx-list">' + "".join(
                f'<li class="sx-row"><div class="mfp-list-item"><span class="mfp-list-item__content"><span class="mfp-list-item__title">{e(c["name"])}</span>'
                f'<span class="mfp-list-item__meta">{t("assistant.mcp.clientMeta", date=data(c["connectedAt"]), lastUse=quando(c["lastUsedAt"]).lower())}</span></span></div>'
                f'<a class="mfp-button mfp-button--text" href="{L("ConexaoMcp", "desconectar")}" aria-label="{t("assistant.mcp.disconnect")} {e(c["name"])}">{t("assistant.mcp.disconnect")}</a></li>'
                for c in clientes) + "</ul>"
        else:
            corpo = f'<div class="mfp-card"><p class="mfp-card__title">{t("assistant.mcp.clientsEmpty")}</p><p class="mfp-card__body">{t("assistant.mcp.clientsEmptyBody")}</p></div>'
        return f'<section class="sx-section" aria-labelledby="ap"><h2 class="mfp-text-h3" id="ap">{t("assistant.mcp.clientsTitle")}</h2>{corpo}</section>'

    sem_acesso = (f'<section class="mfp-empty-state" aria-labelledby="sa"><div class="mfp-empty-state__illustration mfp-empty-state__illustration--assistente">{svg(I["link"])}</div>'
                  f'<h2 class="mfp-empty-state__title" id="sa">{t("assistant.mcp.noAccessTitle")}</h2><p class="mfp-empty-state__body">{t("assistant.mcp.noAccessBody", email=suporte)}</p>'
                  f'<div class="mfp-empty-state__actions"><a class="mfp-button mfp-button--primary" href="mailto:{suporte}">{t("assistant.mcp.contact")}</a></div></section>')
    pedido = next(c["result"] for c in casos if c["caso"] == "pedido")["requests"][0]
    def pedindo(situacao: str) -> str:
        return (f'<section class="mfp-card sx-section" aria-labelledby="pd"><h2 class="mfp-card__title" id="pd">{t("assistant.mcp.requestTitle", client=pedido["name"])}</h2>'
               f'<p class="sx-note">{t("assistant.mcp.requestMeta", site=pedido["site"], date=quando(pedido["requestedAt"]).lower())}</p>'
               f'<p class="mfp-card__body">{t("assistant.mcp.requestBody")}</p><p class="mfp-card__body"><strong>{situacao}</strong></p><div class="sx-card-actions">'
               f'<a class="mfp-button mfp-button--primary" href="{L("ConexaoMcp", "permitido")}">{t("assistant.mcp.allow")}</a>'
               f'<a class="mfp-button mfp-button--text" href="{L("ConexaoMcp", "recusado")}">{t("assistant.mcp.refuse")}</a></div></section>')
    novo = {"name": pedido["name"], "connectedAt": pedido["requestedAt"], "lastUsedAt": pedido["requestedAt"]}
    vazio, cheio = como + apps([]) + retirar, apps(dados["clients"]) + como + retirar
    nome = dados["clients"][0]["name"]
    volta = {"back": ["HistoricoConversas", "comMcp"], "tabs": False}
    estados = [
        {"id": "aviso", "label": "Aviso antes de conectar (RF-IA-MCP-003)", **volta},
        {"id": "avisoNovo", "label": "O texto do aviso mudou (RF-IA-MCP-003)", **volta},
        {"id": "conectar", "label": "Como conectar, nenhum app ainda (RF-IA-MCP-002, -007)", **volta},
        {"id": "copiado", "label": "Endereço copiado (RF-IA-MCP-002)", **volta, "snack": TEXTOS["assistant.mcp.copied"]["pt-BR"]},
        {"id": "conectado", "label": "Um app conectado (RF-IA-MCP-007)", **volta},
        {"id": "pedido", "label": "Um app novo pede permissão (RF-IA-MCP-010)", **volta},
        {"id": "pedidoParado", "label": "Passadas 24 horas sem resposta (RF-IA-MCP-010)", **volta},
        {"id": "permitido", "label": "Pedido permitido (RF-IA-MCP-010)", **volta, "snack": TEXTOS["assistant.mcp.allowed"]["pt-BR"].replace("{client}", pedido["name"])},
        {"id": "recusado", "label": "Pedido recusado (RF-IA-MCP-010)", **volta, "snack": TEXTOS["assistant.mcp.refused"]["pt-BR"]},
        {"id": "desconectar", "label": "Desconectar: confirmação (RF-IA-MCP-007)", **volta, "overlay": "desconectar"},
        {"id": "desconectado", "label": "App desconectado (RF-IA-MCP-007)", **volta, "snack": TEXTOS["assistant.mcp.disconnected"]["pt-BR"].replace("{client}", nome)},
        {"id": "retirarAceite", "label": "Retirar o aceite: confirmação (RF-IA-MCP-003)", **volta, "overlay": "retirar"},
        {"id": "aceiteRetirado", "label": "Aceite retirado (RF-IA-MCP-003)", **volta, "snack": TEXTOS["assistant.mcp.withdrawn"]["pt-BR"]},
        {"id": "semAcesso", "label": "Acesso retirado pela equipe (RF-IA-MCP-007)", "back": ["HistoricoConversas", "lista"], "tabs": False},
    ]
    blocos = {"aviso": aviso, "avisoNovo": mudou + aviso, "conectar": vazio, "copiado": vazio, "conectado": cheio,
              "pedido": pedindo(t("assistant.mcp.requestGrace", time="amanhã, " + pedido["worksUntil"][11:16])) + cheio, "pedidoParado": pedindo(t("assistant.mcp.requestPaused")) + cheio,
              "permitido": apps(dados["clients"] + [novo]) + como + retirar, "recusado": cheio, "desconectar": cheio,
              "desconectado": vazio, "retirarAceite": cheio, "aceiteRetirado": aviso, "semAcesso": sem_acesso}
    rodapes = {"aviso": aceitar, "avisoNovo": aceitar, "aceiteRetirado": aceitar}

    def dialogo(o: str, titulo: str, corpo: str, botao: str, destino: str) -> str:
        return (f'    <sc-if value="{{{{o_{o}}}}}"><div class="proto-overlay"><div class="mfp-scrim mfp-scrim--contained"></div>'
                f'<section class="mfp-dialog" role="dialog" aria-modal="true" aria-labelledby="dl-{o}" aria-describedby="db-{o}"><h2 class="mfp-dialog__title" id="dl-{o}">{titulo}</h2>'
                f'<p class="mfp-dialog__body" id="db-{o}">{corpo}</p><div class="mfp-dialog__actions">'
                f'<a class="mfp-button mfp-button--text" href="{L("ConexaoMcp", "conectado")}">{t("assistant.confirm.cancel")}</a>'
                f'<a class="mfp-button mfp-button--danger" href="{L("ConexaoMcp", destino)}">{botao}</a></div></section></div></sc-if>')
    sobre = (dialogo("desconectar", t("assistant.mcp.disconnectTitle", client=nome), t("assistant.mcp.disconnectBody"), t("assistant.mcp.disconnect"), "desconectado") + "\n"
             + dialogo("retirar", t("assistant.mcp.withdrawTitle"), t("assistant.mcp.withdrawBody"), t("assistant.mcp.withdrawConfirm"), "aceiteRetirado"))
    links = [["ConexaoMcp", s["id"]] for s in estados] + [["HistoricoConversas", "comMcp"], ["HistoricoConversas", "lista"]]
    return montar("ConexaoMcp", TEXTOS["assistant.mcp.title"]["pt-BR"], estados, blocos, rodapes, "", links, sobre, ["desconectar", "retirar"], estilo=ESTILO_MCP + ESTILO_AVISO)



PREVIA = """<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>@@NOME@@ — My Family Pal</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:wght@600&display=swap">
<link rel="stylesheet" href="../../../tokens/tokens.css">
<link rel="stylesheet" href="../../mfp-components.css">
<style>
/* Moldura da prévia (não faz parte do componente) */
body { margin: 0; background: var(--mfp-color-neutro-300); font-family: var(--mfp-font-sans); }
.pv-head { padding: 16px 24px; background: var(--mfp-color-neutro-900); color: var(--mfp-color-neutro-50); }
.pv-head h1 { margin: 0; font: 600 22px/1.2 var(--mfp-font-display); }
.pv-head p { margin: 4px 0 0; font: 400 14px/1.4 var(--mfp-font-sans); color: var(--mfp-color-neutro-300); }
.pv { display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); }
.pv-theme { padding: 24px; background: var(--mfp-bg-app); container: proto / inline-size; }
.pv-theme > h2 { margin: 0 0 16px; font: 700 12px/1.3 var(--mfp-font-sans); letter-spacing: .06em; text-transform: uppercase; color: var(--mfp-text-secondary); }
.pv-group { margin: 0 0 24px; max-width: 420px; }
.pv-group > h3 { margin: 0 0 10px; font: 500 13px/1.3 var(--mfp-font-sans); color: var(--mfp-text-secondary); }
.pv-group .mfp-view-card { max-width: none; }
.sx-card-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--mfp-space-2); margin-top: var(--mfp-space-2); }
</style>
</head>
<body>
<header class="pv-head">
  <h1>@@NOME@@</h1>
  <p>@@DESCRICAO@@</p>
</header>
<main class="pv">
@@TEMAS@@
</main>
</body>
</html>
"""


def previa(nome: str, descricao: str, grupos: list[tuple[str, str]]) -> str:
    temas = []
    for tema, rotulo in (("light", "Tema claro"), ("dark", "Tema escuro")):
        corpo = "".join(f'    <div class="pv-group"><h3>{e(titulo)}</h3>{bloco.replace(" proto-center", "").replace("vc-", f"vc-{tema}-")}</div>\n' for titulo, bloco in grupos)
        temas.append(f'  <section class="pv-theme mfp-app" data-theme="{tema}" aria-label="{rotulo}">\n    <h2>{rotulo}</h2>\n{corpo}  </section>')
    return PREVIA.replace("@@NOME@@", nome).replace("@@DESCRICAO@@", e(descricao)).replace("@@TEMAS@@", "\n".join(temas))


def previas() -> dict[str, str]:
    def cartao(conv: str, i: int) -> str:
        p = next(p for m in caso("GetConversation", conv)["messages"] for p in m["parts"] if p["type"] == "view_card")
        return '<div class="mfp-chat">' + p_visual(p, f"vc-{i}") + "</div>"
    ses = SESSOES
    return {
        "WorkoutCoach": previa("WorkoutCoach", "Painel do treino em andamento no assistente: o que fazer agora, registrar com um toque e descanso. Feito para uso na academia, com pouca atenção na tela.", [
            ("Série a registrar", painel(ses["serie"])), ("Descanso", painel(ses["descanso"])), ("Exercício sem carga (peso do corpo)", painel(ses["inicio"])),
            ("Todas as séries feitas", painel(ses["ultima"])), ("Treino de dependente", painel(ses["dependente"])), ("Recolhido (teclado aberto)", painel(ses["recolhido"])),
            ("Parado há mais de 6 horas", painel(ses["parado"])), ("Faixa: treino em andamento", faixa_treino("Puxar 1", "assistant.workout.continueWithAssistant"))]),
        "ViewCard": previa("ViewCard", "Cartão de visualização na conversa: a resposta de uma consulta com a mesma forma que o dado tem nas telas do app.", [
            ("Resumo do dia", cartao("cartao-dia", 1)), ("Resumo do dia de um dependente", cartao("cartao-dia-dependente", 2)), ("Dia sem registros", cartao("cartao-dia-vazio", 3)),
            ("Cardápio da semana", cartao("cartao-cardapio", 4)), ("Treino de hoje, com Começar treino", cartao("treino-hoje", 5)), ("Guia do exercício", cartao("treino-duvida", 6)),
            ("Treino concluído", cartao("treino-concluido", 7)), ("Treino concluído sem conexão", cartao("treino-nao-sincronizado", 8)), ("Evolução de uma medida", cartao("cartao-medida", 9))]),
    }


def main() -> None:
    telas = {"Assistente": tela_assistente(), "HistoricoConversas": tela_historico(), "AcoesDoAssistente": tela_acoes(), "ConexaoMcp": tela_mcp()}
    verificar = "--verificar" in sys.argv
    velhos = []
    for nome, conteudo in previas().items():
        arq = os.path.join(R, "05-design/design-system/componentes/3-aprovado", nome, "preview.html")
        os.makedirs(os.path.dirname(arq), exist_ok=True)
        atual = open(arq, encoding="utf-8").read() if os.path.exists(arq) else ""
        if atual != conteudo:
            velhos.append("prévia " + nome)
            if not verificar:
                with open(arq, "w", encoding="utf-8") as f:
                    f.write(conteudo)
    for nome, conteudo in telas.items():
        pasta = os.path.join(R, "05-design/telas", etapa(nome), "assistente-ia", nome)
        os.makedirs(pasta, exist_ok=True)
        arq = os.path.join(pasta, f"{nome}.dc.html")
        atual = open(arq, encoding="utf-8").read() if os.path.exists(arq) else ""
        if atual != conteudo:
            velhos.append(nome)
            if not verificar:
                with open(arq, "w", encoding="utf-8") as f:
                    f.write(conteudo)
    if verificar:
        print("protótipos do assistente: " + ("em dia" if not velhos else "desatualizados: " + ", ".join(velhos)))
        sys.exit(1 if velhos else 0)
    print(f"{len(telas)} protótipos gerados em {SAIDA} ({len(ASSISTENTE)} + 7 + 4 + 10 estados); alterados: {', '.join(velhos) or 'nenhum'}")


if __name__ == "__main__":
    main()
