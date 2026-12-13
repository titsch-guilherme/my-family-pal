#!/usr/bin/env python3
"""Gera os protótipos do módulo 04 (assistente) a partir dos dados de exemplo e do catálogo de textos.

    python3 -I 05-design/_ferramentas/gerar_prototipos_assistente.py            # escreve os três .dc.html
    python3 -I 05-design/_ferramentas/gerar_prototipos_assistente.py --verificar  # sai com 1 se algum estiver desatualizado

As conversas dos protótipos não são escritas à mão no HTML: são as respostas de exemplo de `QRY-GetConversation`
(`01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json`), no formato do contrato (ADR-0056).
Cada parte tipada vira o componente correspondente do design system, e todo rótulo fixo vem do catálogo de textos (pt-BR).
Assim o protótipo, as capturas e os clientes mostram a mesma conversa gravada, sem depender do modelo (ADR-0053).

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
SAIDA = "05-design/telas/1-rascunho/assistente-ia"


def ler(rel: str):
    with open(os.path.join(R, rel), encoding="utf-8") as f:
        return json.load(f)


F = ler(DADOS)["respostas"]
RASCUNHOS = ler(DADOS).get("rascunhos", {})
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
    forte = ("<p><strong>", "</strong></p>") if p["kind"] == "unavailable" else ("<p>", "</p>")
    return f'<div class="mfp-chat-bubble mfp-chat-bubble--error" role="alert">{forte[0]}{t(chave, **params)}{forte[1]}{corpo}{tentar}</div>'


def p_dispositivo(p: dict) -> str:
    return f'<a class="mfp-button mfp-button--secondary sx-device" href="#">{t(p["labelKey"])}</a>'


def p_escolha(p: dict) -> str:
    return ('<div class="sx-choices" role="group">' + "".join(f'<button class="mfp-chip" type="button">{e(o["label"])}</button>' for o in p["options"]) + "</div>")


def mensagem(m: dict, seq: list[int]) -> str:
    out: list[str] = []
    if m["role"] == "user":
        anexo = any(p["type"] == "attachment" for p in m["parts"])
        txt = "".join(f'<p class="mfp-chat-bubble__text">{e(p["text"])}</p>' for p in m["parts"] if p["type"] == "text")
        foto = f'<span class="sx-thumb">{svg(I["photo"])}</span>' if anexo else ""
        meta = t("assistant.photoSent") if anexo else (t("assistant.notSent") if m["state"] == "not_sent" else "")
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
        elif tp == "tool_status":
            if p["state"] == "running":
                fecha()
                out.append(f'<p class="mfp-chat-status" role="status"><span class="mfp-typing" aria-hidden="true"><span></span><span></span><span></span></span>{t(p["statusKey"])}</p>')
        else:
            fecha()
            seq[0] += 1
            n = f"cartao-{seq[0]}"
            out.append({"confirmation": lambda: p_confirmacao(p, n), "proposal": lambda: p_proposta(p, n), "notice": lambda: p_aviso(p),
                        "device_action": lambda: p_dispositivo(p), "choice": lambda: p_escolha(p)}[tp]())
    fecha(True)
    return "".join(out)


def conversa(nome: str, seq: list[int]) -> str:
    c = caso("GetConversation", nome)
    return '<div class="mfp-chat" role="log">' + "".join(mensagem(m, seq) for m in c["messages"]) + "</div>"


def faixa(tipo: str, icone: str, titulo: str, corpo: str) -> str:
    tt = f'<p class="mfp-banner__title">{titulo}</p>' if titulo else ""
    return (f'<div class="mfp-banner mfp-banner--{tipo}">{svg(I[icone], "mfp-banner__icon")}'
            f'<div class="mfp-banner__content">{tt}<p class="mfp-banner__body" style="margin:0">{corpo}</p></div></div>')


def boas_vindas() -> str:
    return (f'<section class="mfp-empty-state" aria-labelledby="ola"><div class="mfp-empty-state__illustration mfp-empty-state__illustration--assistente">{svg(I["spark"])}</div>'
            f'<h2 class="mfp-empty-state__title" id="ola">{t("assistant.greeting")}</h2></section>')


def compositor(inicio: dict, modo: str = "livre", sugestoes: bool = False, dica: str = "", rascunho: str = "") -> str:
    nome = inicio["actingAs"]["displayName"]
    sug = ""
    if sugestoes and inicio["suggestions"]:
        sug = ('<div class="mfp-composer__suggestions">' + "".join(
            f'<button class="mfp-chip mfp-chip--suggestion" type="button">{t("assistant.suggestion." + s)}</button>' for s in inicio["suggestions"]) + "</div>")
    rot = t(dica) if dica else t("assistant.inputLabel")
    parado = modo in ("bloqueado", "longa")
    campo = f'<textarea class="mfp-composer__input" rows="1" placeholder="{rot}" aria-label="{t("assistant.inputLabel")}"{" disabled" if modo == "bloqueado" else ""}>{e(rascunho)}</textarea>'
    if modo == "respondendo":
        botao = f'<button class="mfp-icon-button mfp-icon-button--filled" type="button" aria-label="{t("assistant.stop")}">{svg(I["stop"])}</button>'
    else:
        botao = f'<button class="mfp-icon-button mfp-icon-button--filled" type="button" aria-label="{t("assistant.send")}"{" disabled" if parado else ""}>{svg(I["send"])}</button>'
    conta = f'<p class="sx-counter" role="status">{t("assistant.counter", count="2.140")}</p>' if modo == "longa" else ""
    return (f'<div class="mfp-composer proto-center">{sug}<div class="mfp-composer__bar">{campo}{botao}</div>{conta}'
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
  </div>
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
    const keep = (href) => href + (href.indexOf('?') < 0 ? '?' : '&') + 'size=' + size + '&theme=' + theme;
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
      ...vals, theme, themes, size, sizes, state, tabs,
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


def chave(estado: str) -> str:
    return "".join(c for c in estado if c.isalnum())


def L(tela: str, estado: str) -> str:
    return "{{L_" + tela + "_" + chave(estado) + "}}"


def montar(nome: str, titulo: str, estados: list[dict], blocos: dict[str, str], rodapes: dict[str, str], acoes: str, links: list[list[str]],
           sobrepostos: str = "", overlays: list[str] | None = None, tbc: str = "") -> str:
    b = "\n".join(f'        <sc-if value="{{{{b_{chave(s["id"])}}}}}">{blocos[s["id"]]}</sc-if>' for s in estados)
    r = "\n".join(f'      <sc-if value="{{{{b_{chave(s["id"])}}}}}">{rodapes[s["id"]]}</sc-if>' for s in estados if rodapes.get(s["id"]))
    cfg = {"name": nome, "title": titulo, "tbc": tbc, "links": links, "overlays": overlays or [], "states": estados}
    return (CABECA.replace("@@TITULO@@", e(titulo)).replace("@@ESTILO@@", ESTILO).replace("@@ACOES@@", acoes).replace("@@BLOCOS@@", b)
            .replace("@@RODAPE@@", r).replace("@@SOBREPOSTOS@@", sobrepostos).replace("@@CFG@@", json.dumps(cfg, ensure_ascii=False)))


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
        partes.append(conversa(conv, seq) if conv else boas_vindas())
        blocos[sid] = "".join(partes)
        rodapes[sid] = compositor(inicio, x.get("modo", "livre"), x.get("sugestoes", False), x.get("dica", ""), RASCUNHOS.get(x.get("rascunho", ""), ""))
        s = {"id": sid, "label": rotulo}
        if x.get("back"):
            s["back"] = x["back"]
        estados.append(s)
    acoes = botao_icone(t("assistant.newConversation"), "plus", L("Assistente", "inicio")) + botao_icone(t("assistant.history.title"), "history", L("HistoricoConversas", "lista"))
    return montar("Assistente", "Assistente", estados, blocos, rodapes, acoes, [["Assistente", "inicio"], ["HistoricoConversas", "lista"]])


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

    def rodape_lista(com_apagar: bool) -> str:
        apagar = (f'<a class="mfp-button mfp-button--text" style="color:var(--mfp-danger-fg);align-self:flex-start" href="{L("HistoricoConversas", "apagar-tudo")}">{t("assistant.history.deleteAll")}</a>'
                  if com_apagar else "")
        return (f'<div class="sx-stack"><p class="sx-note">{t("assistant.history.retention")}</p>{apagar}'
                f'<ul class="mfp-list sx-list"><li><a class="mfp-list-item" href="{L("AcoesDoAssistente", "lista")}"><span class="mfp-list-item__icon mfp-list-item__icon--assistente">{svg(I["list"])}</span>'
                f'<span class="mfp-list-item__content"><span class="mfp-list-item__title">{t("assistant.actions.title")}</span></span><span class="mfp-list-item__chevron">{svg(I["chevron"])}</span></a></li></ul></div>')

    estados = [
        {"id": "lista", "label": "Conversas guardadas (RF-IA-CONVERSA-009)", "back": ["Assistente", "inicio"]},
        {"id": "apagar", "label": "Apagar uma conversa (RF-IA-CONVERSA-009)", "back": ["Assistente", "inicio"], "overlay": "apagar"},
        {"id": "apagada", "label": "Conversa apagada (RF-IA-CONVERSA-009)", "back": ["Assistente", "inicio"], "snack": TEXTOS["assistant.history.deleted"]["pt-BR"]},
        {"id": "apagar-tudo", "label": "Apagar todas as conversas (RF-IA-CONVERSA-009)", "back": ["Assistente", "inicio"], "overlay": "tudo"},
        {"id": "vazia", "label": "Nenhuma conversa guardada (RF-IA-CONVERSA-009)", "back": ["Assistente", "inicio"]},
    ]
    cheia = lista("lista")
    menos_uma = cheia.replace(cheia[cheia.index('<li class="sx-row">'):cheia.index("</li>") + 5], "", 1)
    blocos = {"lista": cheia, "apagar": cheia, "apagada": menos_uma, "apagar-tudo": cheia, "vazia": lista("vazia")}

    def dialogo(o: str, titulo: str, botao: str, destino: str) -> str:
        return (f'    <sc-if value="{{{{o_{o}}}}}"><div class="proto-overlay"><div class="mfp-scrim mfp-scrim--contained"></div>'
                f'<section class="mfp-dialog" role="dialog" aria-modal="true" aria-labelledby="dl-{o}" aria-describedby="db-{o}"><h2 class="mfp-dialog__title" id="dl-{o}">{t(titulo)}</h2>'
                f'<p class="mfp-dialog__body" id="db-{o}">{t("assistant.history.deleteBody")}</p><div class="mfp-dialog__actions">'
                f'<a class="mfp-button mfp-button--text" href="{L("HistoricoConversas", "lista")}">{t("assistant.confirm.cancel")}</a>'
                f'<a class="mfp-button mfp-button--danger" href="{L("HistoricoConversas", destino)}">{t(botao)}</a></div></section></div></sc-if>')
    sobre = dialogo("apagar", "assistant.history.deleteTitle", "assistant.history.deleteConfirm", "apagada") + "\n" + dialogo("tudo", "assistant.history.deleteAllTitle", "assistant.history.deleteAllConfirm", "vazia")
    acoes = botao_icone(t("assistant.newConversation"), "plus", L("Assistente", "inicio"))
    links = [["Assistente", "inicio"], ["Assistente", "retomada"], ["HistoricoConversas", "lista"], ["HistoricoConversas", "apagar"], ["HistoricoConversas", "apagada"],
             ["HistoricoConversas", "apagar-tudo"], ["HistoricoConversas", "vazia"], ["AcoesDoAssistente", "lista"]]
    return montar("HistoricoConversas", TEXTOS["assistant.history.title"]["pt-BR"], estados, blocos, {}, acoes, links, sobre, ["apagar", "tudo"])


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
            k, cls = ("assistant.actions.undone", "") if a.get("undone") else selo[a["outcome"]]
            linhas.append(f'<li><div class="mfp-list-item"><span class="mfp-list-item__content"><span class="mfp-list-item__title">{e(a["summary"])}</span>'
                          f'<span class="mfp-list-item__meta">{" · ".join(meta)}</span></span><span class="mfp-list-item__trailing"><span class="mfp-badge{cls}">{t(k)}</span></span></div></li>')
        return f'<p class="sx-note">{t("assistant.actions.period")}</p><ul class="mfp-list mfp-list--divided sx-list">{"".join(linhas)}</ul>'

    estados = [
        {"id": "lista", "label": "Ações em nome do Guilherme e sobre a Lia (RF-IA-LIMITES-013)", "back": ["HistoricoConversas", "lista"], "tabs": False},
        {"id": "membro", "label": "Ações em nome da Marina (RF-IA-LIMITES-013)", "back": ["HistoricoConversas", "lista"], "tabs": False},
        {"id": "vazia", "label": "Nenhuma ação (RF-IA-LIMITES-013)", "back": ["HistoricoConversas", "lista"], "tabs": False},
    ]
    blocos = {"lista": lista("admin"), "membro": lista("membro"), "vazia": lista("vazia")}
    return montar("AcoesDoAssistente", TEXTOS["assistant.actions.title"]["pt-BR"], estados, blocos, {}, "", [["HistoricoConversas", "lista"]])


def main() -> None:
    telas = {"Assistente": tela_assistente(), "HistoricoConversas": tela_historico(), "AcoesDoAssistente": tela_acoes()}
    verificar = "--verificar" in sys.argv
    velhos = []
    for nome, conteudo in telas.items():
        pasta = os.path.join(R, SAIDA, nome)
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
    print(f"{len(telas)} protótipos gerados em {SAIDA} ({len(ASSISTENTE)} + 5 + 3 estados); alterados: {', '.join(velhos) or 'nenhum'}")


if __name__ == "__main__":
    main()
