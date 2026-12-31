#!/usr/bin/env python3
"""Gera os protótipos do módulo 08 (tarefas e calendário) a partir de uma família e de um dia de exemplo.

    python3 -I 05-design/_ferramentas/gerar_prototipos_tarefas.py              # escreve os .dc.html
    python3 -I 05-design/_ferramentas/gerar_prototipos_tarefas.py --verificar  # sai com 1 se algum estiver desatualizado

As onze telas mostram as mesmas pessoas, tarefas e eventos, no mesmo "hoje" (terça-feira, 8 de dezembro de 2026, a data
canônica dos dados de exemplo). Escrever isso uma vez só evita que o quadro diga uma coisa e o calendário, outra.
Cada tela é uma função que registra blocos de HTML com os estados em que aparecem; a moldura (barra, rail, controles do
protótipo) é comum. Para mudar uma tela, edite a função dela e rode o roteiro; não edite o .dc.html à mão.

Links: `@estado` leva a outro estado da mesma tela e `@Tela.estado`, a outra tela do módulo. Estado que não existe é erro.
Só biblioteca padrão.
"""
from __future__ import annotations

import json
import os
import re
import sys

R = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MODULO = "tarefas-e-calendario"
ETAPAS = ("1-rascunho", "2-em-revisao", "3-aprovado")

I = {
    "home": "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
    "food": "M7 3v8M4 3v5a3 3 0 0 0 3 3 3 3 0 0 0 3-3V3M7 11v10M17 21V3c-2.5 1.5-3.5 4-3.5 7.5 0 1.7 1.5 2.5 3.5 2.5",
    "health": "M3 12h4l2-6 4 12 2-6h6",
    "ai": "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z",
    "family": "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3M15.5 5.2a3.5 3.5 0 0 1 0 6.6",
    "calendar": "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
    "tasks": "M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2",
    "more": "M5 12h.01M12 12h.01M19 12h.01",
    "check": "M5 12.5l4.5 4.5L19 7", "close": "M6 6l12 12M18 6 6 18", "back": "M15 6l-6 6 6 6", "next": "M9 6l6 6-6 6",
    "down": "M6 9l6 6 6-6", "up": "M6 15l6-6 6 6", "plus": "M12 5v14M5 12h14", "minus": "M5 12h14",
    "search": "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-4-4", "filter": "M4 6h16M7 12h10M10 18h4",
    "clock": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2", "timer": "M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16M12 9v4M9 2h6",
    "star": "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.500 9.700l5.900-.9z",
    "gift": "M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2 0-4.500-.5-4.500-2.500S11 2.500 12 7c1-4.500 4.500-4.500 4.500-2.500S14 7 12 7",
    "box": "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8", "bell": "M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4",
    "belloff": "M6 16V11a6 6 0 0 1 9-5.200M18 11v5l1.500 2H8M10 21h4M3 3l18 18",
    "edit": "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4", "trash": "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
    "skip": "M5 6l8 6-8 6zM18 6v12", "undo": "M9 7H15a5 5 0 0 1 0 10H8M9 7 6 4M9 7 6 10", "hand": "M8 13V6a1.500 1.500 0 0 1 3 0v5M11 11V4.500a1.500 1.500 0 0 1 3 0V11M14 11V6a1.500 1.500 0 0 1 3 0v8a6 6 0 0 1-6 6c-3 0-4.500-1.500-6-4l-1.500-3a1.500 1.500 0 0 1 2.500-1.500L8 13",
    "swap": "M4 8h13l-3-3M20 16H7l3 3", "history": "M3 12a9 9 0 1 0 3-6.7M3 4v4h4M12 8v4l3 2",
    "info": "M12 11v5M12 8v.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
    "warn": "M12 9v4M12 17h.01M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.500h15.400a2 2 0 0 0 1.700-3L13.7 3.9a2 2 0 0 0-3.4 0z",
    "offline": "M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.5h.01M3 3l18 18",
    "pin": "M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11M12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5",
    "note": "M5 4h14v16H5zM9 9h6M9 13h6M9 17h3", "link": "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7",
    "refresh": "M20 11a8 8 0 0 0-14.500-4L3 9.500M4 13a8 8 0 0 0 14.500 4L21 14.500M3 4.500v5h5M21 19.500v-5h-5", "repeat": "M4 11V9a3 3 0 0 1 3-3h12l-3-3M20 13v2a3 3 0 0 1-3 3H5l3 3",
    "pause": "M9 6v12M15 6v12", "play": "M8 5l11 7-11 7z", "stop": "M7 7h10v10H7z", "lock": "M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3", "phone": "M8 3h8v18H8zM11 18h2",
    # Ícones de tarefa: decorativos (RN-TAR-ROTINA-008), o leitor de tela lê só o título
    "coffee": "M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2 2 0 0 1 0 5h-2M8 3v3M12 3v3", "tooth": "M12 6c-2-2-7-2-7 3 0 4 1.500 5 2 10 .2 2 2.500 2 3-1 .3-2 .8-3 2-3s1.700 1 2 3c.5 3 2.800 3 3 1 .5-5 2-6 2-10 0-5-5-5-7-3",
    "bin": "M5 8h14l-1.500 12h-11zM3.500 5h17v3h-17zM10 12v4M14 12v4", "plant": "M8 15h8l-1 6H9zM12 15V9M12 9c0-3-2-5-6-5 0 4 2 5 6 5M12 11c0-3 2-4.500 6-4.500 0 3-2 4.500-6 4.500",
    "bed": "M3 19V6M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-7v6M7 12.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3", "book": "M12 6c-2-1.500-5-2-8-1.500V18c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V4.500C17 4 14 4.500 12 6M12 6v13.500",
    "paw": "M12 13c-2.500 0-5 2.500-5 4.500S9 20 12 20s5-.5 5-2.500-2.500-4.500-5-4.500M6 11.500h.01M9.500 7h.01M14.500 7h.01M18 11.500h.01", "car": "M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v2.500M17 16v2.500M7.500 14h.01M16.500 14h.01",
    "clean": "M14 3l-3 8M7 11h8l2 9H5zM9 15v5M13 15v5", "wrench": "M14.500 6.500a4 4 0 0 1 5-1l-2.500 2.500 1 2 2 .5a4 4 0 0 1-6 2.500L7.500 20A2 2 0 0 1 4.500 17l7-6.500a4 4 0 0 1 3-4", "package": "M4 8l8-4 8 4v8l-8 4-8-4zM8 6l8 4v4",
    "gym": "M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11", "bag": "M6 9h12v11H6zM9 9V7a3 3 0 0 1 6 0v2M9 14h6", "moon": "M19 14.500A8 8 0 1 1 10 4.500a6.500 6.500 0 0 0 9 10", "speech": "M4 5h16v11H11l-4 4v-4H4z",
    "toy": "M5 13h6v6H5zM13 13h6v6h-6zM9 5h6v6H9z", "film": "M4 6h16v12H4zM8 6v12M16 6v12M4 12h16", "cone": "M8 11l4 10 4-10M7 11a5 5 0 1 1 10 0z",
}


def svg(nome: str, cls: str = "", fill: str = "none", w: str = "2") -> str:
    c = f' class="{cls}"' if cls else ""
    return (f'<svg{c} viewBox="0 0 24 24" fill="{fill}" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" '
            f'stroke-linejoin="round" aria-hidden="true"><path d="{I[nome]}"></path></svg>')


# ---------------------------------------------------------------- pessoas
P = {"guilherme": ("Guilherme", "G", 1), "marina": ("Marina", "M", 2), "theo": ("Theo", "T", 3), "lia": ("Lia", "L", 4)}


def avatar(m: str, px: int = 0, cls: str = "") -> str:
    nome, ini, tom = P[m]
    st = f' style="width:{px}px;height:{px}px;font-size:{round(px * .46)}px"' if px else ""
    return f'<span class="mfp-avatar mfp-avatar--sm mfp-avatar--tone-{tom} {cls}"{st} aria-hidden="true">{ini}</span>'.replace(" \"", '"')


def pilha(ms, px=26):
    return f'<span class="mfp-avatar-stack">{"".join(avatar(m, px) for m in ms)}</span>'


# ---------------------------------------------------------------- peças do design system
def botao(rotulo, href="", tipo="primary", icone="", extra="", cls=""):
    ic = svg(icone, "mfp-button__icon") if icone else ""
    if href == "off":
        return f'<button type="button" class="mfp-button mfp-button--{tipo} {cls}" disabled>{ic}{rotulo}</button>'
    return f'<a class="mfp-button mfp-button--{tipo} {cls}" href="{href}"{extra}>{ic}{rotulo}</a>'


def ib(icone, rotulo, href, var="", extra=""):
    v = f" mfp-icon-button--{var}" if var else ""
    return f'<a class="mfp-icon-button{v}" href="{href}" aria-label="{rotulo}"{extra}>{svg(icone)}</a>'


def faixa(tipo, corpo, titulo="", acoes="", icone="info"):
    t = f'<p class="mfp-banner__title">{titulo}</p>' if titulo else ""
    a = f'<div class="mfp-banner__actions">{acoes}</div>' if acoes else ""
    papel = ' role="alert"' if tipo == "danger" else ""
    return (f'<div class="mfp-banner mfp-banner--{tipo}"{papel}>{svg(icone, "mfp-banner__icon")}<div class="mfp-banner__content">{t}'
            f'<p class="mfp-banner__body">{corpo}</p>{a}</div></div>')


def folha(titulo, corpo, fechar, acoes="", idt="fl"):
    ac = f'<div class="mfp-sheet__actions">{acoes}</div>' if acoes else ""
    return (f'<div class="mfp-scrim mfp-scrim--contained"></div><section class="mfp-sheet mfp-sheet--contained tk-sheet" role="dialog" aria-modal="true" aria-labelledby="{idt}-t">'
            f'<span class="mfp-sheet__handle" aria-hidden="true"></span><div class="mfp-sheet__header"><h2 class="mfp-sheet__title" id="{idt}-t">{titulo}</h2>'
            f'{ib("close", "Fechar", fechar)}</div>{corpo}{ac}</section>')


def dialogo(titulo, corpo, acoes, extra="", idt="dl", empilhar=False):
    st = ' style="flex-direction:column;align-items:stretch"' if empilhar else ""
    return (f'<div class="proto-overlay"><div class="mfp-scrim mfp-scrim--contained"></div><section class="mfp-dialog" role="dialog" aria-modal="true" aria-labelledby="{idt}-t" aria-describedby="{idt}-b">'
            f'<h2 class="mfp-dialog__title" id="{idt}-t">{titulo}</h2><p class="mfp-dialog__body" id="{idt}-b">{corpo}</p>{extra}<div class="mfp-dialog__actions"{st}>{acoes}</div></section></div>')


def item(titulo, meta="", href="", icone="", lead="", trail="", perigo=False, chevron=False):
    st = ' style="color:var(--mfp-danger-fg)"' if perigo else ""
    si = ' style="color:var(--mfp-danger-fg);background:var(--mfp-danger-bg)"' if perigo else ""
    ld = lead or (f'<span class="mfp-list-item__icon"{si}>{svg(icone)}</span>' if icone else "")
    ld = f'<span class="mfp-list-item__leading">{ld}</span>' if ld else ""
    m = f'<span class="mfp-list-item__meta">{meta}</span>' if meta else ""
    if chevron:
        trail += svg("next", "mfp-list-item__chevron")
    tr = f'<span class="mfp-list-item__trailing">{trail}</span>' if trail else ""
    corpo = f'{ld}<span class="mfp-list-item__content"><span class="mfp-list-item__title" style="white-space:normal">{titulo}</span>{m}</span>{tr}'
    if href:
        return f'<li><a class="mfp-list-item mfp-list-item--interactive" href="{href}"{st}>{corpo}</a></li>'
    return f'<li class="mfp-list-item"{st}>{corpo}</li>'


def lista(*itens):
    return f'<ul class="mfp-list">{"".join(itens)}</ul>'


def campo(rotulo, valor="", ajuda="", erro="", opcional=False, dica="", unidade="", idc="", area=False, icone=""):
    idc = idc or "f-" + re.sub(r"[^a-z]", "", rotulo.lower())
    op = ' <span class="mfp-field__optional">(opcional)</span>' if opcional else ""
    un = f'<span class="mfp-field__unit">{unidade}</span>' if unidade else ""
    ic = svg(icone, "mfp-field__leading") if icone else ""
    inv = ' aria-invalid="true"' if erro else ""
    aj = f'<p class="mfp-field__help">{ajuda}</p>' if ajuda else ""
    er = f'<p class="mfp-field__error">{svg("warn")}<span>{erro}</span></p>' if erro else ""
    if area:
        ctl = f'<textarea class="mfp-field__input" id="{idc}" rows="2" style="padding-block:12px;min-height:76px;resize:none" placeholder="{dica}">{valor}</textarea>'
    else:
        ctl = f'<input class="mfp-field__input" id="{idc}" type="text" value="{valor}" placeholder="{dica}"{inv}>'
    return (f'<div class="mfp-field{" mfp-field--error" if erro else ""}{" mfp-field--unit" if unidade else ""}{" mfp-field--leading" if icone else ""}"><label class="mfp-field__label" for="{idc}">{rotulo}{op}</label>'
            f'<div class="mfp-field__control">{ic}{ctl}{un}</div>{aj}{er}</div>')


def data(rotulo, valor, relativo="", erro="", vazio=False, opcional=False, icone="calendar"):
    if relativo in ("Hoje", "Amanhã"):  # o ano corrente fica implícito
        valor = valor.replace(" de 2026", "")
    rel = f'<span class="mfp-date-field__relative">{relativo}</span> · ' if relativo else ""
    op = ' <span class="mfp-field__optional">(opcional)</span>' if opcional else ""
    er = f'<p class="mfp-field__error">{svg("warn")}<span>{erro}</span></p>' if erro else ""
    inv = ' aria-invalid="true"' if erro else ""
    return (f'<div class="mfp-field{" mfp-field--error" if erro else ""}"><span class="mfp-field__label">{rotulo}{op}</span><button type="button" class="mfp-date-field__button" aria-label="{rotulo}: {relativo} {valor}"{inv}>'
            f'<span class="mfp-date-field__value{" mfp-date-field__value--empty" if vazio else ""}">{rel}{valor}</span>{svg(icone, "mfp-date-field__icon")}</button>{er}</div>')


def seg(rotulo, itens):
    """itens: (rótulo, href, marcado)"""
    return (f'<div class="mfp-segmented" role="group" aria-label="{rotulo}">' +
            "".join(f'<a class="mfp-segmented__item" href="{h}" aria-pressed="{"true" if on else "false"}">{r}</a>' for r, h, on in itens) + "</div>")


def chip(rotulo, on=False, href="@.", membro="", icone=""):
    ini = avatar(membro, 22) if membro else (svg(icone, "mfp-chip__icon") if icone else "")
    return f'<a class="mfp-chip" href="{href}" aria-pressed="{"true" if on else "false"}">{ini}{rotulo}</a>'


def chips(rotulo, *cs, rola=False):
    return f'<div class="{"tk-scroll" if rola else "tk-chips"}" role="group" aria-label="{rotulo}">{"".join(cs)}</div>'


def caixa(rotulo, on=False, desc="", cartao=False, off=False):
    d = f'<span class="mfp-checkbox__description">{desc}</span>' if desc else ""
    return (f'<label class="mfp-checkbox{" mfp-checkbox--card" if cartao else ""}"><input class="mfp-checkbox__input" type="checkbox"{" checked" if on else ""}{" disabled" if off else ""}><span class="mfp-checkbox__box" aria-hidden="true">{svg("check")}</span>'
            f'<span class="mfp-checkbox__text"><span class="mfp-checkbox__label">{rotulo}</span>{d}</span></label>')


def passo(rotulo, valor, menos, mais, ajuda=""):
    aj = f'<p class="mfp-field__help">{ajuda}</p>' if ajuda else ""
    return (f'<div class="mfp-field" role="group" aria-label="{rotulo}"><span class="mfp-field__label">{rotulo}</span><div class="tk-stepper">{ib("minus", menos, "@.", "outline")}'
            f'<span class="tk-stepper__value">{valor}</span>{ib("plus", mais, "@.", "outline")}</div>{aj}</div>')


VEZES = ("Primeira", "Segunda", "Terceira", "Penúltima", "Última")


def por_mes(jeito, vez="Segunda", dia=2, numero="8"):
    """Repetição por mês, dos dois jeitos (RN-TAR-CHORE-016): só o que vem depois de "A cada N meses"."""
    h = seg("Em que dia do mês", [("Pela semana", "@.", jeito == "semana"), ("Pelo número do dia", "@.", jeito == "dia")])
    if jeito == "dia":
        return h + campo("Dia do mês", numero, ajuda="Num mês sem esse dia, vale o último.")
    dias = "".join(f'<a href="@." aria-pressed="{"true" if i == dia else "false"}" aria-label="{SEMANA_LONGA[i]}">{SEMANA[i]}</a>' for i in range(7))
    return h + chips("Qual vez no mês", *[chip(v, v == vez) for v in VEZES]) + f'<div class="tk-weekdays" role="group" aria-label="Dia da semana">{dias}</div>'


def grupo(titulo, *corpo):
    return f'<section class="tk-block"><h2 class="tk-block__title">{titulo}</h2>{"".join(corpo)}</section>'


def vazio(icone, titulo, corpo, acoes=""):
    a = f'<div class="mfp-empty-state__actions">{acoes}</div>' if acoes else ""
    return f'<div class="mfp-empty-state"><div class="mfp-empty-state__illustration">{svg(icone)}</div><h2 class="mfp-empty-state__title">{titulo}</h2><p class="mfp-empty-state__body">{corpo}</p>{a}</div>'


def estrela(n):
    return f'<span class="mfp-task-item__stars">{svg("star", fill="currentColor")}{n}<span class="mfp-visually-hidden"> {"estrela" if n == 1 else "estrelas"}</span></span>'


def tarefa(titulo, icone, tom=0, est="", hora="", desde="", estrelas=0, minutos=0, meta="", href="@acoes", check="@.", nota=""):
    """est: '', 'feita', 'pulada', 'futura' (sem marcar), 'fixa' (feita, sem mudar), 'embranco'"""
    cl = {"feita": " mfp-task-item--done", "fixa": " mfp-task-item--done", "pulada": " mfp-task-item--skipped"}.get(est, "")
    ms = []
    if est == "pulada":
        ms.append("<span>Pulada</span>")
    if desde:
        ms.append(f'<span>{svg("history")}Desde {desde}</span>')
    if hora:
        ms.append(f'<span>{svg("clock")}{hora}</span>')
    if meta:
        ms.append(f"<span>{meta}</span>")
    if minutos:
        ms.append(f"<span>{minutos} min</span>")
    if estrelas:
        ms.append(estrela(estrelas))
    if nota:
        ms.append(f"<span>{nota}</span>")
    m = f'<span class="mfp-task-item__meta">{"".join(ms)}</span>' if ms else ""
    marca = svg("check") if est in ("feita", "fixa") else (svg("minus") if est == "pulada" else "")
    circ = f'<span class="mfp-task-item__circle">{marca}</span>'
    if est in ("futura", "fixa", "embranco"):
        rot = {"futura": "Ainda não chegou o dia", "fixa": "Feita", "embranco": "Não marcada"}[est]
        ck = f'<span class="mfp-task-item__check" role="img" aria-disabled="true" aria-label="{rot}">{circ}</span>'
    else:
        ck = f'<a class="mfp-task-item__check" role="checkbox" aria-checked="{"true" if est == "feita" else "false"}" href="{check}" aria-label="Marcar {titulo} como feita">{circ}</a>'
    tm = f'<span class="mfp-task-item__trailing">{ib("timer", f"Cronômetro de {titulo}", "@Cronometro.pronto")}</span>' if minutos and est == "" else ""
    tn = f" mfp-task-item--tone-{tom}" if tom else ""
    return (f'<li class="mfp-task-item{tn}{cl}">{ck}<span class="mfp-task-item__icon" aria-hidden="true">{svg(icone)}</span>'
            f'<a class="mfp-task-item__text" href="{href}"><span class="mfp-task-item__title">{titulo}</span>{m}</a>{tm}</li>')


def secao(titulo, itens, alterna="", fechada=0):
    """Um trecho do grupo do quadro. `alterna`: link do botão que esconde ou mostra a parte do dia."""
    n = f' <span class="tk-part__count">· {fechada} {"tarefa" if fechada == 1 else "tarefas"}</span>' if fechada else ""
    if alterna:
        cab = f'<h3 class="tk-part"><a class="tk-part__toggle" href="{alterna}" aria-expanded="{"false" if fechada else "true"}">{titulo}{n}{svg("down" if fechada else "up")}</a></h3>'
    else:
        cab = f'<h3 class="tk-part">{titulo}{n}</h3>'
    return cab + ("" if fechada else f'<ul class="tk-tasks">{"".join(itens)}</ul>')


def se(estados, html):
    """Trecho que só aparece em alguns estados, dentro de um bloco maior (evita repetir o bloco inteiro)."""
    return f"[[se {' '.join(estados.split() if isinstance(estados, str) else estados)}]]{html}[[fim]]"


def grupo_membro(m, feitas, total, corpo, voce=False, festa=""):
    nome, _, _ = P[m]
    pc = round(100 * feitas / total) if total else 0
    v = " (você)" if voce else ""
    return (f'<section class="tk-group" aria-label="Tarefas de {nome}">{festa}<header class="tk-group__head">{avatar(m, 40)}<div class="tk-group__id"><h2 class="tk-group__name">{nome}{v}</h2>'
            f'<p class="tk-group__count">{feitas} de {total}</p></div></header>'
            f'<div class="mfp-progress" role="progressbar" aria-valuenow="{feitas}" aria-valuemin="0" aria-valuemax="{total}" aria-label="{nome}: {feitas} de {total} tarefas feitas" style="--mfp-progress-value:{pc}%"><div class="mfp-progress__fill"></div></div>'
            f"{corpo}</section>")


SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"]
SEMANA_LONGA = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"]
HOJE = 8


def dow(d):
    return (d + 1) % 7     # 1º de dezembro de 2026 é terça-feira


# ---------------------------------------------------------------- eventos de dezembro de 2026
FAM = ("guilherme", "marina", "theo", "lia")
EV = {
    "reuniao": dict(d=(2, 2), h="19h", f="20h", t="Reunião da escola", w=("guilherme", "marina"), local="Escola"),
    "vovo": dict(d=(5, 5), t="Aniversário da vovó", w=FAM),
    "dentista": dict(d=(8, 8), h="8h", f="8h45", t="Dentista do Theo", w=("theo", "guilherme"), local="Rua das Flores, 120"),
    "consulta": dict(d=(8, 8), h="14h", f="15h", t="Consulta da Lia", w=("lia", "marina"), local="Clínica Girassol"),
    "ocupado": dict(d=(8, 8), h="15h", f="16h30", t="Ocupado", w=("guilherme",), tipo="busy", origem="Trabalho"),
    "nat1": dict(d=(1, 1), h="18h", f="19h", t="Natação", w=("theo",), rep=True),
    "nat2": dict(d=(8, 8), h="18h", f="19h", t="Natação", w=("theo",), rep=True),
    "nat3": dict(d=(15, 15), h="18h", f="19h", t="Natação", w=("theo",), rep=True),
    "nat4": dict(d=(22, 22), h="18h", f="19h", t="Natação", w=("theo",), rep=True),
    "nat5": dict(d=(29, 29), h="18h", f="19h", t="Natação", w=("theo",), rep=True),
    "yoga": dict(d=(10, 10), h="7h", f="8h", t="Ioga", w=("marina",)),
    "ocupado2": dict(d=(10, 10), h="10h", f="11h", t="Ocupado", w=("guilherme",), tipo="busy", origem="Trabalho"),
    "natal_escola": dict(d=(10, 10), h="19h", f="20h30", t="Apresen&shy;tação de Natal", w=FAM, local="Escola"),
    "excursao": dict(d=(10, 10), t="Dia de uniforme livre", w=("lia",), origem="Escola da Lia"),
    "feira": dict(d=(12, 12), h="9h", f="12h", t="Feira de ciências", w=("theo", "marina"), local="Escola"),
    "viagem": dict(d=(18, 20), t="Viagem à praia", w=FAM),
    "ceia": dict(d=(24, 24), h="20h", f="23h", t="Ceia de Natal", w=FAM, local="Casa da vovó"),
    "natal": dict(d=(25, 25), t="Natal", w=FAM, origem="Feriados"),
}
CAMADAS = {
    "c_lixo": dict(d=(8, 8), h="18h30", t="Levar o lixo", w=("guilherme",), tipo="layer", camada="Tarefa doméstica", ic="tasks", ir="@QuadroTarefas.acoes"),
    "c_banheiro": dict(d=(8, 8), t="Lavar o banheiro", w=("marina",), tipo="layer", camada="Tarefa doméstica", ic="tasks", ir="@QuadroTarefas.acoes"),
    "c_carro": dict(d=(11, 11), h="18h30", t="Levar o lixo", w=("guilherme",), tipo="layer", camada="Tarefa doméstica", ic="tasks", ir="@QuadroTarefas.acoes"),
    "c_almoco": dict(d=(8, 8), h="12h30", t="Frango com legumes", w=FAM, tipo="layer", camada="Almoço", ic="food", ir="@.food"),
    "c_treino": dict(d=(8, 8), t="Puxar 1", w=("guilherme",), tipo="layer", camada="Treino", ic="gym", ir="@.health"),
}


def do_dia(d, evs):
    xs = [e for e in evs if e["d"][0] <= d <= e["d"][1]]
    def ordem(e):
        h = e.get("h", "")
        m = re.match(r"(\d+)h(\d*)", h)
        return (1, int(m[1]) * 60 + int(m[2] or 0)) if m else (0, 0)
    return sorted(xs, key=ordem)


def destino(e):
    if e.get("ir"):
        return e["ir"]
    if e.get("tipo") == "busy":
        return "@ocupado"
    return "@detalheConectada" if e.get("origem") else "@detalhe"


def evento(e, empilhado=False, passado=False, href=""):
    tom = "" if set(e["w"]) == set(FAM) else f' mfp-event-item--tone-{P[e["w"][0]][2]}'
    diatodo = "h" not in e
    cl = tom + (" mfp-event-item--busy" if e.get("tipo") == "busy" else "") + (" mfp-event-item--layer" if e.get("tipo") == "layer" else "")
    cl += " mfp-event-item--stacked" if empilhado else ""
    cl += " mfp-event-item--past" if passado else ""
    if diatodo and e.get("tipo") != "layer":
        cl += " mfp-event-item--all-day"
    fim = f'<small>{"– " if empilhado else ""}{e["f"]}</small>' if e.get("f") else ""
    tempo = f'<span class="mfp-event-item__time">{e["h"]} {fim}</span>' if not diatodo else ""
    toda = set(e["w"]) == set(FAM)
    ms = []
    if e.get("camada"):
        ms.append(svg(e["ic"]) + e["camada"])
    elif diatodo and not empilhado:
        ms.append("Dia inteiro" if e["d"][0] == e["d"][1] else f'{e["d"][0]} a {e["d"][1]} de dez.')
    if toda and not e.get("camada"):
        ms.append("Família toda")
    if e.get("local") and not empilhado:
        ms.append(e["local"])
    if e.get("tipo") == "busy":
        ms.append(P[e["w"][0]][0])
    elif e.get("origem") and not empilhado:
        ms.append(e["origem"])
    mt = f'<span class="mfp-event-item__meta">{" · ".join(ms)}</span>' if ms else ""
    quem = "" if toda or (empilhado and e.get("tipo") == "busy") else f'<span class="mfp-event-item__who">{pilha(e["w"], 24 if empilhado else 28)}</span>'
    nomes = "" if toda else f'<span class="mfp-visually-hidden">{" e ".join(P[m][0] for m in e["w"])}</span>'
    return f'<a class="mfp-event-item{cl}" href="{href or destino(e)}">{tempo}<span class="mfp-event-item__content"><span class="mfp-event-item__title">{e["t"]}</span>{mt}{nomes}</span>{quem}</a>'


def grade_mes(evs, sel=HOJE):
    dias = [("nov", 29), ("nov", 30)] + [("dez", d) for d in range(1, 32)] + [("jan", 1), ("jan", 2)]
    h = '<div class="mfp-month-grid" role="grid" aria-label="Dezembro de 2026"><div class="mfp-month-grid__weekdays" role="row">' + "".join(f'<span role="columnheader">{s}</span>' for s in SEMANA) + "</div>"
    for i in range(0, 35, 7):
        h += '<div class="mfp-month-grid__week" role="row">'
        for mes, d in dias[i:i + 7]:
            fora = mes != "dez"
            xs = [] if fora else do_dia(d, evs)
            at = ' aria-current="date"' if not fora and d == HOJE else ""
            at += f' aria-selected="{"true" if not fora and d == sel else "false"}"'
            pts = "".join(f'<span class="mfp-month-grid__dot{"" if set(x["w"]) == set(FAM) else " mfp-month-grid__dot--tone-%d" % P[x["w"][0]][2]}"></span>' for x in xs[:3])
            if len(xs) > 3:
                pts += f"<span>+{len(xs) - 3}</span>"
            fx = ""
            for x in xs[:2]:
                tom = "" if set(x["w"]) == set(FAM) else f' mfp-event-item--tone-{P[x["w"][0]][2]}'
                tp = f' mfp-event-item--{x["tipo"]}' if x.get("tipo") else ""
                fx += f'<span class="mfp-event-item mfp-event-item--chip{tom}{tp}">{x["h"] + " " if x.get("h") else ""}{x["t"]}</span>'
            if len(xs) > 2:
                fx += f'<span class="mfp-month-grid__more">+{len(xs) - 2}</span>'
            rot = f'{d} de {"dezembro" if mes == "dez" else ("novembro" if mes == "nov" else "janeiro")}, {len(xs) or "sem"} {"evento" if len(xs) == 1 else "eventos"}'
            alvo = "@mesDia" if d == 10 and not fora else ("@mes" if d == 8 and not fora else "@.")
            h += (f'<a role="gridcell" class="mfp-month-grid__day{" mfp-month-grid__day--outside" if fora else ""}" href="{alvo}" aria-label="{rot}"{at}><span class="mfp-month-grid__number">{d}</span>'
                  f'<span class="mfp-month-grid__dots tk-only-narrow">{pts}</span><span class="mfp-month-grid__events tk-only-wide">{fx}</span></a>')
        h += "</div>"
    return h + "</div>"


# ---------------------------------------------------------------- moldura
CSS = """
.proto-shell__body > * { flex-shrink: 0; }
.proto-shell__body { gap: var(--mfp-space-4); }
.tk-wide { padding-inline: var(--mfp-space-4); }
@container proto (min-width: 600px) { .tk-wide { padding-inline: var(--mfp-space-6); } }
.tk-scroll { display: flex; gap: 8px; overflow-x: auto; padding: 4px 0; scrollbar-width: none; }
.tk-scroll > * { flex: none; }
.tk-chips { display: flex; flex-wrap: wrap; gap: 10px 8px; }
.tk-only-wide { display: none !important; }
@container proto (min-width: 840px) { .tk-only-wide { display: revert !important; } .tk-list.tk-only-wide, .mfp-month-grid__events.tk-only-wide { display: flex !important; } .tk-only-narrow { display: none !important; } }
.tk-bar { display: flex; flex-direction: column; gap: 10px; }
.tk-datenav { display: flex; align-items: center; gap: 4px; }
.tk-datenav__label { flex: 1; min-width: 0; margin: 0; text-align: center; font: 700 16px/1.3 var(--mfp-font-sans); }
.tk-datenav__label span { font-weight: 400; color: var(--mfp-text-secondary); }
@container proto (min-width: 600px) { .tk-bar { flex-direction: row; align-items: center; justify-content: space-between; } .tk-bar > .mfp-segmented { min-width: 260px; } } @container proto (min-width: 840px) { .tk-datenav__label { min-width: 200px; } }
.tk-board { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--mfp-space-4); align-items: start; }
@container proto (min-width: 600px) { .tk-board { grid-template-columns: repeat(2, minmax(0, 1fr)); } .tk-board--one { grid-template-columns: minmax(0, 560px); } }
@container proto (min-width: 840px) { .tk-board { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--mfp-space-3); } .tk-board--one { grid-template-columns: minmax(0, 560px); } .tk-board--two { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.tk-group { position: relative; min-width: 0; padding: 14px; border: 1px solid var(--mfp-border-default); border-radius: var(--mfp-radius-xl); background: var(--mfp-bg-surface); container: tkgroup / inline-size; }
.tk-group__head { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.tk-group__id { min-width: 0; }
.tk-group__name { margin: 0; font: 600 19px/1.2 var(--mfp-font-display); overflow-wrap: anywhere; }
.tk-group__count { margin: 2px 0 0; font: 500 13px/1.3 var(--mfp-font-sans); color: var(--mfp-text-secondary); font-variant-numeric: tabular-nums; }
.tk-tasks { margin: 0; padding: 0; list-style: none; }
.tk-part { margin: 14px 0 2px; font: 700 13px/1.3 var(--mfp-font-sans); color: var(--mfp-text-secondary); }
.tk-part__toggle { display: flex; align-items: center; min-height: 44px; margin: -10px 0; text-decoration: none; color: inherit; border-radius: var(--mfp-radius-sm); }
.tk-part__toggle svg { width: 18px; height: 18px; margin-left: auto; }
.tk-part__count { font-weight: 400; margin-left: 4px; }
@container tkgroup (max-width: 210px) { .mfp-task-item__icon { display: none; } }
.tk-free { padding: 12px 14px; border-radius: var(--mfp-radius-xl); background: var(--mfp-bg-subtle); }
.tk-free__title { margin: 0; font: 600 19px/1.2 var(--mfp-font-display); }
.tk-free__note { margin: 2px 0 0; font: 400 13px/1.35 var(--mfp-font-sans); color: var(--mfp-text-secondary); }
.tk-free .tk-tasks { display: grid; grid-template-columns: minmax(0, 1fr); column-gap: var(--mfp-space-6); margin-top: 4px; }
@container proto (min-width: 600px) { .tk-free .tk-tasks { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.tk-free .mfp-task-item__icon { background: var(--mfp-bg-surface); }
.tk-party { position: relative; margin-bottom: 14px; } .tk-party .mfp-widget-celebrate > * { z-index: 1; } .tk-party__bits { position: absolute; inset: 0; overflow: hidden; border-radius: var(--mfp-radius-2xl); pointer-events: none; }
@container tkgroup (max-width: 210px) { .tk-party .mfp-widget-celebrate__art { display: none; } }
.tk-party__bits i { position: absolute; top: 0; width: 8px; height: 12px; border-radius: 2px; background: var(--mfp-accent-bg); opacity: .9; }
.tk-party__bits i:nth-child(3n) { background: var(--mfp-avatar-3-bg); } .tk-party__bits i:nth-child(3n+1) { background: var(--mfp-avatar-4-bg); }
@media (prefers-reduced-motion: no-preference) { .tk-party__bits i { animation: tk-fall 1.6s var(--mfp-easing-standard) both; } @keyframes tk-fall { from { transform: translateY(-20px) rotate(0); opacity: 0; } 30% { opacity: 1; } to { transform: translateY(150px) rotate(260deg); opacity: 0; } } }
.tk-week { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--mfp-space-3); }
.tk-day { padding: 12px 14px; border: 1px solid var(--mfp-border-default); border-radius: var(--mfp-radius-lg); background: var(--mfp-bg-surface); }
.tk-day--today { border-color: var(--mfp-action-primary-bg); box-shadow: inset 0 0 0 1px var(--mfp-action-primary-bg); }
.tk-day__head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin: 0; font: 700 15px/1.3 var(--mfp-font-sans); }
.tk-day__head span { font: 500 13px/1.3 var(--mfp-font-sans); color: var(--mfp-text-secondary); }
@container proto (min-width: 600px) { .tk-week { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; } }
.tk-table { width: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; font: 400 13px/1.35 var(--mfp-font-sans); }
.tk-table th { padding: 8px 6px; text-align: left; vertical-align: bottom; font: 500 13px/1.3 var(--mfp-font-sans); color: var(--mfp-text-secondary); }
.tk-table thead th:first-child { width: 92px; }
.tk-table th strong { display: block; font: 600 20px/1.1 var(--mfp-font-display); color: var(--mfp-text-primary); }
.tk-table td, .tk-table tbody th { padding: 10px 6px; border-top: 1px solid var(--mfp-border-default); vertical-align: top; }
.tk-table .is-today { background: var(--mfp-bg-subtle); }
.tk-table thead .is-today { border-radius: var(--mfp-radius-md) var(--mfp-radius-md) 0 0; }
.tk-mini { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 5px; }
.tk-mini li { display: flex; gap: 6px; line-height: 1.35; overflow-wrap: anywhere; }
.tk-mini svg { width: 14px; height: 14px; flex: none; margin-top: calc(.675em - 7px); color: var(--mfp-action-primary-bg); stroke-width: 3; }
.tk-mini .o { width: 10px; height: 10px; flex: none; margin: calc(.675em - 5px) 2px 0; border: 1.5px solid var(--mfp-border-control); border-radius: 50%; box-sizing: border-box; }
.tk-mini .f { color: var(--mfp-text-secondary); }
.tk-whead { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; color: var(--mfp-text-primary); font-weight: 700; overflow-wrap: anywhere; }
.tk-block { display: flex; flex-direction: column; gap: var(--mfp-space-3); padding: var(--mfp-space-4); border: 1px solid var(--mfp-border-default); border-radius: var(--mfp-radius-xl); background: var(--mfp-bg-surface); }
.tk-block__title { margin: 0; font: 700 16px/1.3 var(--mfp-font-sans); }
.tk-chips .mfp-avatar, .tk-scroll .mfp-avatar { box-shadow: 0 0 0 1.5px var(--mfp-bg-surface); }
@container proto (min-width: 380px) { .tk-block .mfp-field-row { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); } .tk-block .mfp-field-row .mfp-date-field__button { gap: 6px; } }
.mfp-stat dd small { font: 500 13px/1.3 var(--mfp-font-sans); color: var(--mfp-text-secondary); }
.tk-note { margin: 0; font: 400 14px/1.45 var(--mfp-font-sans); color: var(--mfp-text-secondary); }
.tk-iconrow { display: flex; align-items: flex-start; gap: 12px; }
.tk-iconrow > .tk-iconpick { margin-top: 23px; }
.tk-iconrow > .mfp-field { flex: 1; }
.tk-iconpick { flex: none; display: grid; place-items: center; width: 48px; height: 48px; border: 1.5px solid var(--mfp-border-control); border-radius: var(--mfp-radius-md); background: var(--mfp-bg-surface); color: var(--mfp-text-primary); }
.tk-iconpick svg { width: 24px; height: 24px; }
.tk-iconpick[aria-pressed="true"] { border-color: var(--mfp-action-primary-bg); background: var(--mfp-action-secondary-bg); color: var(--mfp-action-secondary-fg); }
.tk-icons { display: grid; grid-template-columns: repeat(auto-fill, minmax(48px, 1fr)); gap: 10px; justify-items: center; }
.tk-stepper { display: flex; align-items: center; gap: 10px; }
.tk-stepper__value { min-width: 44px; text-align: center; font: 600 22px/1.2 var(--mfp-font-display); font-variant-numeric: tabular-nums; }
.tk-every { display: flex; flex-direction: column; gap: 10px; }
.tk-weekdays { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; max-width: 400px; }
.tk-weekdays a { display: grid; place-items: center; height: 44px; border: 1.5px solid var(--mfp-border-control); border-radius: var(--mfp-radius-full); font: 500 13px/1 var(--mfp-font-sans); text-decoration: none; color: var(--mfp-text-primary); }
.tk-weekdays a[aria-pressed="true"] { background: var(--mfp-action-secondary-bg); color: var(--mfp-action-secondary-fg); border-color: var(--mfp-action-secondary-fg); font-weight: 700; }
.tk-order { counter-reset: o; margin: 0; padding: 0; list-style: none; }
.tk-balance { display: flex; align-items: center; gap: 16px; padding: 20px; border-radius: var(--mfp-radius-2xl); background: var(--mfp-accent-bg); color: var(--mfp-accent-fg); }
.tk-balance > svg { width: 44px; height: 44px; flex: none; }
.tk-balance__value { margin: 0; font: 600 40px/1.05 var(--mfp-font-display); font-variant-numeric: tabular-nums; }
.tk-balance__label { margin: 2px 0 0; font: 500 14px/1.35 var(--mfp-font-sans); }
.tk-amount { font: 700 15px/1.3 var(--mfp-font-sans); color: var(--mfp-text-primary); font-variant-numeric: tabular-nums; white-space: nowrap; }
.tk-rewards { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--mfp-space-3); }
@container proto (min-width: 600px) { .tk-rewards { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.tk-reward { display: flex; flex-direction: column; gap: 12px; padding: var(--mfp-space-4); border: 1px solid var(--mfp-border-default); border-radius: var(--mfp-radius-xl); background: var(--mfp-bg-surface); }
.tk-reward__top { display: flex; gap: 12px; align-items: flex-start; }
.tk-reward__id { flex: 1; min-width: 0; }
.tk-reward__id h3 { margin: 0 0 6px; font: 700 16px/1.3 var(--mfp-font-sans); }
.tk-reward__foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: auto; }
.tk-reward__foot p { margin: 0; font: 500 13px/1.35 var(--mfp-font-sans); color: var(--mfp-text-secondary); }
.tk-timer { display: flex; flex-direction: column; align-items: center; gap: 20px; padding: 20px 0; text-align: center; }
.tk-dial { position: relative; width: 260px; height: 260px; }
.tk-dial svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.tk-dial circle { fill: none; stroke-width: 10; stroke: var(--mfp-bg-subtle); }
.tk-dial circle + circle { stroke: var(--mfp-action-primary-bg); stroke-linecap: round; }
.tk-dial__time { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
.tk-dial__time strong { font: 600 60px/1 var(--mfp-font-display); font-variant-numeric: tabular-nums; }
.tk-dial__time span { font: 500 14px/1.3 var(--mfp-font-sans); color: var(--mfp-text-secondary); }
.tk-dial--plain { height: auto; } .tk-dial--plain .tk-dial__time { position: static; padding: 40px 0; } .tk-dial--plain svg { display: none; }
.tk-row { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
.tk-cal { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--mfp-space-4); align-items: start; }
@container proto (min-width: 840px) { .tk-cal { grid-template-columns: minmax(0, 1fr) 280px; } .tk-cal .mfp-month-grid__day { align-items: stretch; min-height: 92px; padding: 4px; } .tk-cal .mfp-month-grid__number { align-self: flex-start; } }
@container proto (min-width: 1200px) { .tk-cal { grid-template-columns: minmax(0, 1fr) 320px; } }
.tk-list { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.tk-dayhead { margin: 0; font: 700 15px/1.3 var(--mfp-font-sans); }
.tk-dayhead span { font-weight: 400; color: var(--mfp-text-secondary); }
.tk-cols { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--mfp-space-5); }
@container proto (min-width: 840px) { .tk-cols { grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 8px; align-items: start; } .tk-cols .tk-list { padding: 8px 4px; border-radius: var(--mfp-radius-md); min-height: 420px; } .tk-cols .tk-list--today { background: var(--mfp-bg-subtle); } .tk-cols .tk-dayhead { text-align: center; } .tk-cols .tk-dayhead span { display: block; } }
.tk-fact { margin: 0; padding-block: 6px; display: flex; gap: 12px; align-items: flex-start; font: 400 16px/1.45 var(--mfp-font-sans); }
.tk-fact svg { width: 22px; height: 22px; flex: none; margin-top: 1px; color: var(--mfp-text-secondary); }
.tk-fact small { display: block; font: 400 13px/1.4 var(--mfp-font-sans); color: var(--mfp-text-secondary); }
.tk-sheet { max-height: 92%; overflow-y: auto; }
.tk-steps { margin: 0; padding-left: 22px; display: flex; flex-direction: column; gap: 8px; font: 400 15px/1.45 var(--mfp-font-sans); }
.mfp-snackbar__text:last-child { padding-right: 10px; }
.proto-snackbar { bottom: 92px; } .proto-snackbar--no-tabbar { bottom: 24px; } .tk-snack-tabs { bottom: 150px; }
@container proto (min-width: 600px) { .tk-snack-tabs { bottom: 92px; } }
.tk-system { position: absolute; inset: 0; z-index: 40; padding: 64px 16px; background: var(--mfp-bg-brand); color: var(--mfp-text-on-brand); display: flex; flex-direction: column; align-items: center; gap: 36px; }
.tk-system__clock { text-align: center; margin: 0; font: 600 72px/1 var(--mfp-font-display); font-variant-numeric: tabular-nums; }
.tk-system__clock span { display: block; margin-top: 8px; font: 500 16px/1.3 var(--mfp-font-sans); }
.tk-notif { width: 100%; max-width: 420px; box-sizing: border-box; display: flex; gap: 12px; align-items: center; padding: 14px; border-radius: var(--mfp-radius-xl); background: var(--mfp-bg-surface); color: var(--mfp-text-primary); text-decoration: none; }
.tk-notif img { width: 40px; height: 40px; flex: none; }
.tk-notif p { margin: 0; font: 700 16px/1.3 var(--mfp-font-sans); }
.tk-notif p + p { font-weight: 400; font-size: 14px; color: var(--mfp-text-secondary); }
"""

NAV = [("home", "Início", ""), ("food", "Alimentação", "alimentacao"), ("health", "Saúde", "saude"), ("ai", "Assistente", "assistente"), ("family", "Família", ""),
       ("tasks", "Tarefas", ""), ("calendar", "Calendário", "")]
FORA = {
    "home": "inicio/Inicio/Inicio.dc.html?state=inicio", "food": "alimentacao/Diario/Diario.dc.html?state=hoje", "health": "saude-e-exercicios/TreinosPlano/TreinosPlano.dc.html?state=visaoGeral",
    "ai": "assistente-ia/Assistente/Assistente.dc.html?state=inicio", "family": "identidade-e-familia/Familia/Familia.dc.html?state=admin",
}


class Tela:
    def __init__(self, nome, titulo, nav, tbc):
        self.nome, self.titulo, self.nav, self.tbc = nome, titulo, nav, tbc
        self.estados, self.meta, self.blocos = [], {}, {}

    def estado(self, ident, rotulo, **meta):
        """meta: titulo, sobre (linha de cima), volta, acoes (HTML), dock (rótulo, href), dock2, abas, larga, aviso"""
        self.estados.append((ident, rotulo))
        self.meta[ident] = meta

    def bloco(self, regiao, estados, html):
        self.blocos.setdefault(regiao, []).append((estados.split() if isinstance(estados, str) else estados, html))


TELAS: list[Tela] = []


# ================================================================ 1. Quadro
def quadro():
    T = Tela("QuadroTarefas", "Quadro de tarefas", "tasks", "TAR-P-03, -04, -07, -09, -16, -17")
    TELAS.append(T)
    ac = ib("search", "Buscar", "@busca") + ib("filter", "Filtrar", "@filtro") + ib("more", "Mais opções", "@menu")
    add = ("Adicionar tarefa", "@adicionar")
    base = dict(titulo="Tarefas", sobre="Família de Guilherme", acoes=ac, dock=add, abas=True, larga=True)
    f = lambda i, r, **k: T.estado(i, r, **{**base, **k})
    f("hoje", "Hoje: livres e um grupo por membro, com a pendência primeiro (RF-TAR-QUADRO-001, RF-TAR-CHORE-002)")
    f("membro", "Só o grupo de um membro (RF-TAR-QUADRO-001 C03)")
    f("parteEscondida", "Manhã escondida no grupo da Marina (RF-TAR-QUADRO-001 C04)")
    f("vazio", "Família sem tarefas (RF-TAR-QUADRO-001 C07)")
    f("marcada", "Marcar com um toque: “Treinar” (RF-TAR-QUADRO-005)")
    f("livreFeita", "Livre marcada: conta para quem fez, e dá para trocar (RF-TAR-CHORE-005)", aviso='Feita por Guilherme.|Trocar|@quemFez')
    f("quemFez", "Trocar quem fez a tarefa livre (RF-TAR-CHORE-005)")
    f("pega", "“Pegar para mim”: a livre passa para o grupo (RF-TAR-CHORE-005)", aviso="“Regar as plantas” é sua desta vez.|Devolver|@hoje")
    f("jaPega", "Alguém pegou antes (RF-TAR-CHORE-005 C04)", aviso="Marina já pegou esta tarefa.")
    f("comemoracao", "Tudo feito hoje: comemoração (RF-TAR-QUADRO-010)")
    f("semMovimento", "Tudo feito hoje, com movimento reduzido (RF-TAR-QUADRO-010 C03)")
    f("amanha", "Dia seguinte: só o previsto (RF-TAR-QUADRO-002)")
    f("ontem", "Dia passado: o que foi feito, sem cobrança (RF-TAR-QUADRO-002, RF-TAR-ROTINA-002)")
    f("novoCiclo", "Sexta-feira: o novo ciclo de “Levar o lixo” encerrou o de terça (RF-TAR-CHORE-003 C02)")
    f("semana", "Semana (RF-TAR-QUADRO-002)")
    f("filtro", "Filtro (RF-TAR-QUADRO-003)")
    f("filtrado", "Filtro ligado, com indicação (RF-TAR-QUADRO-003 C03)")
    f("busca", "Busca (RF-TAR-QUADRO-004)", titulo="Buscar tarefa", sobre="", volta="@hoje", acoes="", dock=None, abas=False, larga=False)
    f("buscaVazia", "Busca sem resultado (RF-TAR-QUADRO-004 C02)", titulo="Buscar tarefa", sobre="", volta="@hoje", acoes="", dock=("Criar “Lavar o carro”", "@FormularioTarefa.domestica"), abas=False, larga=False)
    f("acoes", "Opções de uma tarefa que se repete (RF-TAR-QUADRO-006, -007, -008)")
    f("acoesRotina", "Opções de uma rotina, com histórico (RF-TAR-HABITO-001)")
    f("acoesUnica", "Opções de uma tarefa que não se repete: sem “Pular” (RF-TAR-QUADRO-006 C03)")
    f("acoesLivre", "Opções de uma tarefa livre (RF-TAR-CHORE-005)")
    f("acoesPega", "Opções da livre que você pegou: “Devolver” no lugar de “Pegar para mim” (RF-TAR-CHORE-005, RN-TAR-CHORE-013)")
    f("acoesPulada", "Opções de uma pulada: “Desfazer pulo” no lugar de “Pular desta vez” (RF-TAR-QUADRO-006 C02)")
    f("acoesDia", "Opções de uma tarefa feita: por quem conta e quem marcou (RF-TAR-QUADRO-005)")
    f("pulada", "Pulada desta vez, com desfazer (RF-TAR-QUADRO-006)", aviso="“Levar o lixo” foi pulada desta vez.|Desfazer pulo|@hoje")
    f("excluir", "Excluir: alcance (RF-TAR-QUADRO-008)")
    f("excluirTudo", "Excluir tudo: diz o que será perdido (RF-TAR-QUADRO-008)")
    f("excluida", "Excluída a partir de hoje (RF-TAR-QUADRO-008)", aviso="“Levar o lixo” não aparece mais a partir de hoje.")
    f("adicionar", "Adicionar: rotina, tarefa doméstica ou da caixa")
    f("menu", "Mais opções: estrelas, recompensas, caixa e lembretes")
    f("pedido", "Aviso discreto de um pedido de recompensa (RN-TAR-ESTRELA-012)")
    f("caixaCheia", "A caixa está cheia: a tarefa é criada, e o app volta ao quadro (FL-TAR-MODELO-01, E1)", aviso="Tarefa criada. A caixa já tem 100 modelos, e este não coube.")
    f("naoExiste", "O lembrete era de uma tarefa que não existe mais (RF-TAR-LEMBRETE-004)", aviso="Esta tarefa não existe mais.")
    f("semConexao", "Sem conexão: último quadro carregado (RF-APP-DADOS-004)")
    f("marcarSemConexao", "Marcar sem conexão: nada muda (RF-TAR-QUADRO-005 C05)", aviso="Para marcar tarefas, é preciso estar online.")
    f("carregando", "Carregando (RF-APP-DADOS-006)")
    f("dependente", "O quadro do Theo, com conta própria (RF-TAR-QUADRO-009)", sobre="", acoes=ib("search", "Buscar", "@.") + ib("star", "Minhas estrelas", "@Estrelas.dependente"), dock=None)
    f("dependenteAcoes", "Opções do Theo: sem criar, editar, pular nem excluir (RF-TAR-QUADRO-009 C03)", sobre="", acoes=ib("search", "Buscar", "@.") + ib("star", "Minhas estrelas", "@Estrelas.dependente"), dock=None)

    sobre_hoje = ["hoje", "marcada", "livreFeita", "quemFez", "pega", "jaPega", "comemoracao", "semMovimento", "filtro", "acoes", "acoesRotina", "acoesUnica", "acoesLivre", "acoesPega", "acoesPulada", "acoesDia", "pulada",
                  "excluir", "excluirTudo", "excluida", "adicionar", "menu", "pedido", "caixaCheia", "naoExiste", "semConexao", "marcarSemConexao"]
    hoje = sobre_hoje + ["membro", "parteEscondida", "filtrado"]
    dep = ["dependente", "dependenteAcoes"]

    T.bloco("corpo", "semConexao marcarSemConexao", faixa("info", "Você está sem conexão. Este é o quadro das 9h40.", icone="offline"))
    T.bloco("corpo", "pedido", faixa("info", "Theo pediu “Escolher o filme de sexta”.", acoes=botao("Ver pedido", "@Recompensas.pedidos", "secondary", cls="mfp-button--sm"), icone="gift"))

    def barra(rot, sub, ant, prox, volta=False, sem=False):
        h = botao("Hoje", "@hoje", "outline", cls="mfp-button--sm") if volta else ""
        return (f'<div class="tk-bar">{seg("Período", [("Dia", "@hoje", not sem), ("Semana", "@semana", sem)])}<div class="tk-datenav">{ib("back", "Anterior", ant)}'
                f'<p class="tk-datenav__label">{rot} <span>{sub}</span></p>{ib("next", "Próximo", prox)}{h}</div></div>')
    T.bloco("corpo", hoje, barra("Hoje", "ter., 8 de dez.", "@ontem", "@amanha"))
    T.bloco("corpo", dep, barra("Hoje", "ter., 8 de dez.", "@.", "@."))
    T.bloco("corpo", "amanha", barra("Amanhã", "qua., 9 de dez.", "@hoje", "@.", True))
    T.bloco("corpo", "ontem", barra("Ontem", "seg., 7 de dez.", "@.", "@hoje", True))
    T.bloco("corpo", "novoCiclo", barra("Hoje", "sex., 11 de dez.", "@.", "@."))
    T.bloco("corpo", "semana", barra("6 a 12 de dez.", "", "@.", "@.", sem=True))

    def pessoas(quem):
        return ('<div class="tk-only-narrow">' + chips("De quem são as tarefas", chip("Todos", quem == "", "@hoje"), chip("Você", quem == "guilherme", "@.", "guilherme"), chip("Marina", quem == "marina", "@membro", "marina"),
                chip("Theo", quem == "theo", "@.", "theo"), chip("Lia", quem == "lia", "@.", "lia"), rola=True) + "</div>")
    T.bloco("corpo", [s for s in hoje if s not in ("membro", "parteEscondida")] + ["amanha", "ontem", "novoCiclo"], pessoas(""))
    T.bloco("corpo", "membro parteEscondida", pessoas("marina"))
    T.bloco("corpo", "semana", '<div class="tk-only-narrow">' + chips("De quem são as tarefas", chip("Você", True, "@.", "guilherme"), chip("Marina", False, "@.", "marina"), chip("Theo", False, "@.", "theo"), chip("Lia", False, "@.", "lia"), rola=True) + "</div>")
    T.bloco("corpo", "filtrado", chips("Filtro ligado", chip("Filtro: sem concluídas e sem puladas", True, "@filtro", icone="filter"), botao("Limpar filtros", "@hoje", "text", cls="mfp-button--sm")))

    # Livres
    regar = lambda **k: tarefa("Regar as plantas", "plant", estrelas=3, href="@acoesLivre", check="@livreFeita", **k)
    encomenda = tarefa("Buscar a encomenda na portaria", "package", href="@acoesLivre")
    def livres(*xs):
        return f'<section class="tk-free" aria-label="Tarefas livres"><h2 class="tk-free__title">Livres</h2><p class="tk-free__note">Para quem puder fazer</p><ul class="tk-tasks">{"".join(xs)}</ul></section>'
    T.bloco("corpo", [s for s in sobre_hoje if s not in ("pega", "acoesPega", "livreFeita", "quemFez", "jaPega")] + ["filtrado"], livres(regar(), encomenda))
    T.bloco("corpo", "pega acoesPega jaPega", livres(encomenda))
    T.bloco("corpo", "livreFeita quemFez", livres(tarefa("Regar as plantas", "plant", est="feita", estrelas=3, meta="Feita por Guilherme", href="@acoesDia", check="@hoje"), encomenda))
    T.bloco("corpo", dep, livres(tarefa("Regar as plantas", "plant", estrelas=3, href="@dependenteAcoes"), tarefa("Buscar a encomenda na portaria", "package", href="@dependenteAcoes")))
    T.bloco("corpo", "amanha", livres(tarefa("Descongelar o frango", "food", est="futura", hora="8h")))

    # Grupos
    def gui(cafe="feita", treino="", carro="", lixo="", porta="", fio="", regar_=False, festa="", filtro=False):
        pend = [tarefa("Levar o carro à revisão", "car", 1, desde="seg., 7 de dez.", est=carro, href="@acoesUnica")]
        hj = [tarefa("Levar o lixo", "bin", 1, hora="18h30", est=lixo, href="@acoesPulada" if lixo == "pulada" else "@acoes")]
        if regar_:
            hj.append(tarefa("Regar as plantas", "plant", 1, estrelas=3, href="@acoesPega"))
        man = [tarefa("Café", "coffee", 1, est=cafe, href="@acoesDia", check="@."), tarefa("Treinar", "gym", 1, est=treino, minutos=45, href="@acoesRotina", check="@hoje" if treino else "@marcada")]
        if filtro:
            hj, man = [x for x in hj if "--skipped" not in x], man[1:]
        itens = [carro, lixo, porta, cafe, treino, fio]
        tot = 6 + regar_ - (lixo == "pulada")
        return grupo_membro("guilherme", sum(x == "feita" for x in itens), tot, secao("Pendentes", pend) + (secao("Hoje", hj) if hj else "") + secao("Sem data", [tarefa("Consertar a porta", "wrench", 1, est=porta, href="@acoesUnica")]) +
                            secao("Manhã", man, "@.") + secao("Noite", [tarefa("Fio dental", "tooth", 1, est=fio, href="@acoesRotina")], "@."), True, festa)

    def mar(fechada=False, extra="", filtro=False):
        hj = [tarefa("Lavar o banheiro", "clean", 2, meta="Toda terça-feira")] + ([extra] if extra else [])
        man = [tarefa("Devocional", "book", 2, est="feita", href="@acoesRotina"), tarefa("Colocar ração", "paw", 2, est="feita", href="@acoesRotina")]
        manha = "" if filtro else secao("Manhã", man, "@hoje" if fechada else "@parteEscondida", 2 if fechada else 0)
        return grupo_membro("marina", 2, 5 + bool(extra), secao("Hoje", hj) + manha + secao("Noite", [tarefa("Colocar ração", "paw", 2, href="@acoesRotina"), tarefa("Estudar inglês", "speech", 2, minutos=20, href="@acoesRotina")], "@."))

    def teo(voce=False, alvo="@acoesRotina", filtro=False):
        man = "" if filtro else secao("Manhã", [tarefa("Escovar os dentes", "tooth", 3, est="feita", minutos=2, href=alvo)], "@.")
        return grupo_membro("theo", 1, 4, secao("Hoje", [tarefa("Arrumar o quarto", "bed", 3, estrelas=2, href=alvo)]) + man +
                            secao("Tarde", [tarefa("Lição de casa", "book", 3, estrelas=2, minutos=30, href=alvo)], "@.") + secao("Noite", [tarefa("Escovar os dentes", "tooth", 3, minutos=2, href=alvo)], "@."), voce)

    def lia(filtro=False):
        man = "" if filtro else secao("Manhã", [tarefa("Arrumar a cama", "bed", 4, est="feita", estrelas=2, href="@acoesRotina"), tarefa("Escovar os dentes", "tooth", 4, est="feita", minutos=2, href="@acoesRotina")], "@.")
        return grupo_membro("lia", 2, 4, man + secao("Tarde", [tarefa("Guardar os brinquedos", "toy", 4, estrelas=1, href="@acoesRotina")], "@.") + secao("Noite", [tarefa("Escovar os dentes", "tooth", 4, minutos=2, href="@acoesRotina")], "@."))

    pontos = "".join(f'<i style="left:{x}%;animation-delay:{(x * 7) % 10 / 20}s"></i>' for x in range(4, 98, 8))
    msg = '<div class="mfp-widget-celebrate" role="status"><div><p class="mfp-widget-celebrate__title">Tudo feito hoje!</p><p class="mfp-widget-celebrate__body">6 de 6, Guilherme.</p></div>' + svg("star", "mfp-widget-celebrate__art", w="1.6") + "</div>"
    quadro_ = lambda *g, c="": f'<div class="tk-board {c}">{"".join(g)}</div>'
    normais = [s for s in sobre_hoje if s not in ("marcada", "pega", "jaPega", "comemoracao", "semMovimento", "pulada", "excluida", "acoesPega", "acoesPulada")]
    com = normais + ["marcada", "pega", "acoesPega", "jaPega", "pulada", "acoesPulada", "excluida", "comemoracao", "semMovimento"]
    lixo_ = secao("Hoje", [tarefa("Levar o lixo", "bin", 1, hora="18h30")])
    sem_lixo = gui().replace(lixo_, "").replace("1 de 6", "1 de 5").replace('valuemax="6"', 'valuemax="5"').replace("value:17%", "value:20%")
    tudo = dict(cafe="feita", treino="feita", carro="feita", lixo="feita", porta="feita", fio="feita")
    T.bloco("corpo", com, quadro_(
        se(normais + ["jaPega"], gui()), se("marcada", gui(treino="feita")), se("pega acoesPega", gui(regar_=True)), se("pulada acoesPulada", gui(lixo="pulada")), se("excluida", sem_lixo),
        se("comemoracao", gui(**tudo, festa=f'<div class="tk-party">{msg}<div class="tk-party__bits" aria-hidden="true">{pontos}</div></div>')), se("semMovimento", gui(**tudo, festa=f'<div class="tk-party">{msg}</div>')),
        se([x for x in com if x != "jaPega"], mar()), se("jaPega", mar(extra=tarefa("Regar as plantas", "plant", 2, estrelas=3))), teo(), lia()))
    T.bloco("corpo", "membro", quadro_(mar(), c="tk-board--one"))
    T.bloco("corpo", "parteEscondida", quadro_(mar(True), c="tk-board--one"))
    T.bloco("corpo", "filtrado", quadro_(gui(filtro=True), mar(filtro=True), teo(filtro=True), lia(True)))
    T.bloco("corpo", dep, quadro_(teo(True, "@dependenteAcoes"), c="tk-board--one"))

    # Amanhã: só o previsto; ontem: como terminou, com correção dos últimos 7 dias
    fut = lambda t, i, tom, **k: tarefa(t, i, tom, est="futura", href="@.", **k)
    T.bloco("corpo", "amanha", quadro_(
        grupo_membro("guilherme", 0, 3, secao("Manhã", [fut("Café", "coffee", 1), fut("Treinar", "gym", 1, minutos=45)]) + secao("Noite", [fut("Fio dental", "tooth", 1)]), True),
        grupo_membro("marina", 0, 4, secao("Dia", [fut("Lavar a louça", "clean", 2, meta="Revezamento")]) + secao("Manhã", [fut("Devocional", "book", 2), fut("Colocar ração", "paw", 2)]) + secao("Noite", [fut("Colocar ração", "paw", 2)])),
        grupo_membro("theo", 0, 3, secao("Manhã", [fut("Escovar os dentes", "tooth", 3)]) + secao("Tarde", [fut("Lição de casa", "book", 3, estrelas=2)]) + secao("Noite", [fut("Escovar os dentes", "tooth", 3)])),
        grupo_membro("lia", 0, 3, secao("Manhã", [fut("Arrumar a cama", "bed", 4, estrelas=2), fut("Escovar os dentes", "tooth", 4)]) + secao("Noite", [fut("Escovar os dentes", "tooth", 4)]))))
    T.bloco("corpo", "ontem", '<p class="tk-note">Esqueceu de marcar algo? Dá para corrigir os últimos 7 dias.</p>' + quadro_(
        grupo_membro("guilherme", 3, 5, secao("Dia", [tarefa("Levar o carro à revisão", "car", 1, href="@acoesUnica"), tarefa("Pagar a conta de luz", "note", 1, est="feita")]) + secao("Manhã", [tarefa("Café", "coffee", 1, est="feita"), tarefa("Treinar", "gym", 1, est="feita")]) + secao("Noite", [tarefa("Fio dental", "tooth", 1)]), True),
        grupo_membro("marina", 3, 3, secao("Manhã", [tarefa("Devocional", "book", 2, est="feita"), tarefa("Colocar ração", "paw", 2, est="feita")]) + secao("Noite", [tarefa("Colocar ração", "paw", 2, est="feita")])),
        grupo_membro("theo", 3, 3, secao("Manhã", [tarefa("Escovar os dentes", "tooth", 3, est="feita")]) + secao("Tarde", [tarefa("Lição de casa", "book", 3, est="feita", estrelas=2)]) + secao("Noite", [tarefa("Escovar os dentes", "tooth", 3, est="feita")])),
        grupo_membro("lia", 2, 2, secao("Manhã", [tarefa("Arrumar a cama", "bed", 4, est="feita", estrelas=2)]) + secao("Noite", [tarefa("Escovar os dentes", "tooth", 4, est="feita")]))))

    # Novo ciclo: a pendência única de sete de dezembro continua; a de "Levar o lixo" de terça foi encerrada e há uma só, a de hoje
    T.bloco("corpo", "novoCiclo", quadro_(
        grupo_membro("guilherme", 1, 4, secao("Pendentes", [tarefa("Levar o carro à revisão", "car", 1, desde="seg., 7 de dez.", href="@acoesUnica")]) + secao("Hoje", [tarefa("Levar o lixo", "bin", 1, hora="18h30")]) +
                     secao("Manhã", [tarefa("Café", "coffee", 1, est="feita", href="@acoesDia", check="@."), tarefa("Treinar", "gym", 1, minutos=45, href="@acoesRotina")], "@."), True),
        grupo_membro("marina", 1, 2, secao("Hoje", [tarefa("Lavar a louça", "clean", 2, meta="Revezamento")]) + secao("Manhã", [tarefa("Devocional", "book", 2, est="feita", href="@acoesRotina")], "@.")),
        grupo_membro("theo", 1, 3, secao("Manhã", [tarefa("Escovar os dentes", "tooth", 3, est="feita", minutos=2, href="@acoesRotina")], "@.") + secao("Tarde", [tarefa("Lição de casa", "book", 3, estrelas=2, minutos=30, href="@acoesRotina")], "@.") + secao("Noite", [tarefa("Escovar os dentes", "tooth", 3, minutos=2, href="@acoesRotina")], "@.")),
        grupo_membro("lia", 1, 2, secao("Manhã", [tarefa("Arrumar a cama", "bed", 4, est="feita", estrelas=2, href="@acoesRotina")], "@.") + secao("Noite", [tarefa("Escovar os dentes", "tooth", 4, minutos=2, href="@acoesRotina")], "@."))))

    # Semana: no celular e no foldable, um membro por vez; em telas largas, todos
    F, A = True, False
    escovar = lambda *a: [("Escovar os dentes", x) for x in a]
    sem = {
        "guilherme": [[("Café", F), ("Treinar", F)], [("Levar o carro à revisão", A), ("Pagar a conta de luz", F), ("Café", F), ("Treinar", F), ("Fio dental", A)],
                      [("Levar o carro à revisão", A), ("Levar o lixo", A), ("Consertar a porta", A), ("Café", F), ("Treinar", A), ("Fio dental", A)],
                      [("Café", A), ("Treinar", A), ("Fio dental", A)], [("Lavar a louça", A), ("Café", A), ("Treinar", A)], [("Levar o lixo", A), ("Café", A), ("Treinar", A)], [("Café", A), ("Treinar", A)]],
        "marina": [[("Devocional", F), ("Colocar ração", F), ("Colocar ração", F)], [("Devocional", F), ("Colocar ração", F), ("Colocar ração", F)],
                   [("Lavar o banheiro", A), ("Devocional", F), ("Colocar ração", F), ("Colocar ração", A), ("Estudar inglês", A)],
                   [("Lavar a louça", A), ("Devocional", A), ("Colocar ração", A), ("Colocar ração", A)], [("Devocional", A), ("Colocar ração", A), ("Estudar inglês", A)], [("Lavar a louça", A), ("Devocional", A)], [("Devocional", A), ("Colocar ração", A)]],
        "theo": [escovar(F, F), escovar(F) + [("Lição de casa", F)] + escovar(F), [("Arrumar o quarto", A)] + escovar(F) + [("Lição de casa", A)] + escovar(A)] + [escovar(A) + [("Lição de casa", A)] + escovar(A) for _ in range(3)] + [[("Arrumar o quarto", A)] + escovar(A, A)],
        "lia": [[("Arrumar a cama", F)] + escovar(F), [("Arrumar a cama", F)] + escovar(F), [("Arrumar a cama", F)] + escovar(F) + [("Guardar os brinquedos", A)] + escovar(A), [("Arrumar a cama", A)] + escovar(A, A)] + [[("Arrumar a cama", A)] + escovar(A) for _ in range(3)],
    }
    mini = lambda xs: '<ul class="tk-mini">' + "".join(f'<li{" class=f" if x[1] else ""}>{svg("check") if x[1] else "<span class=o></span>"}<span>{x[0]}{"<span class=mfp-visually-hidden> (feita)</span>" if x[1] else ""}</span></li>' for x in xs) + "</ul>"
    mini_ = lambda xs: mini(xs).replace("class=f", 'class="f"').replace("class=o", 'class="o"').replace("class=mfp-visually-hidden", 'class="mfp-visually-hidden"')
    dias = "".join(f'<section class="tk-day{" tk-day--today" if 6 + i == HOJE else ""}"><h2 class="tk-day__head">{SEMANA_LONGA[i]}, {6 + i}<span>{sum(x[1] for x in d)} de {len(d)}</span></h2>{mini_(d)}</section>' for i, d in enumerate(sem["guilherme"]))
    T.bloco("corpo", "semana", f'<div class="tk-week tk-only-narrow">{dias}</div>')
    cab = "".join(f'<th scope="col"{chr(32) + "class=" + chr(34) + "is-today" + chr(34) if 6 + i == HOJE else ""}>{SEMANA[i]}<strong>{6 + i}</strong></th>' for i in range(7))
    lin = "".join(f'<tr><th scope="row"><span class="tk-whead">{avatar(m, 32)}{P[m][0]}</span></th>' + "".join(f'<td{chr(32) + "class=" + chr(34) + "is-today" + chr(34) if 6 + i == HOJE else ""}>{mini_(d)}</td>' for i, d in enumerate(ds)) + "</tr>" for m, ds in sem.items())
    T.bloco("corpo", "semana", f'<div class="tk-only-wide"><table class="tk-table"><thead><tr><th scope="col"><span class="mfp-visually-hidden">Membro</span></th>{cab}</tr></thead><tbody>{lin}</tbody></table></div>')

    T.bloco("corpo", "vazio", vazio("tasks", "Comece pela primeira tarefa", "Uma <strong>rotina</strong> é um hábito, como escovar os dentes: se passar em branco, volta na próxima vez. Uma <strong>tarefa doméstica</strong> precisa ser feita, como levar o lixo: fica pendente até alguém fazer.",
            botao("Criar uma rotina", "@FormularioTarefa.rotina", "secondary") + botao("Criar uma tarefa doméstica", "@FormularioTarefa.domestica", "secondary")))
    esq = '<div class="mfp-skeleton__row"><span class="mfp-skeleton__shape mfp-skeleton__shape--circle"></span><span class="mfp-skeleton__lines"><span class="mfp-skeleton__shape mfp-skeleton__shape--text"></span><span class="mfp-skeleton__shape mfp-skeleton__shape--text-sm"></span></span></div>'
    T.bloco("corpo", "carregando", barra("Hoje", "ter., 8 de dez.", "@.", "@.") + '<p class="mfp-visually-hidden" role="status">Carregando as tarefas</p>' + quadro_(*[f'<section class="tk-group" aria-hidden="true"><div class="mfp-skeleton">{esq * 5}</div></section>' for _ in range(4)]))

    # Busca
    cp = lambda v: campo("Buscar", v, dica="Nome ou descrição", idc="q", icone="search")
    T.bloco("corpo", "busca", cp("lavar") + lista(
        item("Lavar o banheiro", "Tarefa doméstica · Marina · próxima: hoje", "@acoes", lead='<span class="mfp-list-item__icon">' + svg("clean") + "</span>", chevron=True),
        item("Lavar a louça", "Tarefa doméstica · Revezamento de Guilherme e Marina · próxima: amanhã", "@acoes", lead='<span class="mfp-list-item__icon">' + svg("clean") + "</span>", chevron=True),
        item("Lavar as mãos antes de comer", "Rotina · Theo e Lia · próxima: hoje", "@acoesRotina", lead='<span class="mfp-list-item__icon">' + svg("hand") + "</span>", chevron=True)))
    T.bloco("corpo", "buscaVazia", cp("Lavar o carro") + vazio("search", "Nada com esse nome", "Você pode criar uma tarefa chamada “Lavar o carro”."))

    # Folhas
    lig = lambda r, on=True, **k: caixa(r, on, **k)
    T.bloco("sobre", "filtro", folha("O que mostrar", '<p class="tk-note">Vale só neste aparelho. O progresso do dia não muda.</p>' + '<div class="mfp-stack" style="gap:4px">' + lig("Concluídas", False) + lig("Puladas", False) + lig("Pendentes") + lig("Livres") + "</div>" +
            '<p class="tk-dayhead">Membros</p><div class="mfp-stack" style="gap:4px">' + lig("Guilherme (você)") + lig("Marina") + lig("Theo") + lig("Lia") + "</div>", "@hoje", botao("Mostrar tarefas", "@filtrado") + botao("Limpar filtros", "@hoje", "text"), "ft"))
    ed = item("Editar", "", "@FormularioTarefa.editar", "edit")
    ex = item("Excluir", "", "@excluir", "trash", perigo=True)
    cx = item("Guardar na caixa de tarefas", "", "@CaixaTarefas.guardada", "box")
    T.bloco("sobre", "acoes", folha("Levar o lixo", '<p class="tk-note">Tarefa doméstica · Guilherme · toda terça e sexta-feira às 18h30</p>' + lista(item("Marcar como feita", "", "@.", "check"), item("Pular desta vez", "Volta na sexta-feira, 11 de dez.", "@pulada", "skip"),
            item("Passar para outra pessoa", "Só desta vez", "@.", "swap"), item("Abrir cronômetro", "", "@Cronometro.semDuracao", "timer"), ed, cx, ex), "@hoje", idt="ac"))
    T.bloco("sobre", "acoesRotina", folha("Treinar", '<p class="tk-note">Rotina · Guilherme · todo dia, de manhã · 45 min</p>' + lista(item("Marcar como feita", "", "@marcada", "check"), item("Iniciar cronômetro", "45 min", "@Cronometro.pronto", "timer"), item("Histórico", "5 seguidas", "@Habito.hojePorFazer", "calendar"),
            item("Pular desta vez", "Volta amanhã", "@.", "skip"), ed, cx, ex), "@hoje", idt="ar"))
    T.bloco("sobre", "acoesUnica", folha("Levar o carro à revisão", '<p class="tk-note">Tarefa doméstica · Guilherme · pendente desde seg., 7 de dez.</p>' + lista(item("Marcar como feita", "Conta no dia de hoje", "@.", "check"), item("Mudar a data", "", "@.", "calendar"), item("Passar para outra pessoa", "", "@.", "swap"), item("Abrir cronômetro", "", "@Cronometro.semDuracao", "timer"), ed, cx, ex), "@hoje", idt="au"))
    T.bloco("sobre", "acoesLivre", folha("Regar as plantas", '<p class="tk-note">Tarefa doméstica livre · a cada 3 dias · 3 estrelas</p>' + lista(item("Marcar como feita", "Conta para você", "@livreFeita", "check"), item("Pegar para mim", "Só desta vez", "@pega", "hand"), item("Pular desta vez", "Volta na sexta-feira, 11 de dez.", "@.", "skip"), item("Abrir cronômetro", "", "@Cronometro.semDuracao", "timer"), ed, cx, ex), "@hoje", idt="al"))
    T.bloco("sobre", "acoesPega", folha("Regar as plantas", '<p class="tk-note">Tarefa doméstica livre · é sua desta vez · 3 estrelas</p>' + lista(item("Marcar como feita", "", "@.", "check"), item("Devolver", "Volta para “Livres”, para quem puder fazer", "@hoje", "undo"), item("Pular desta vez", "Volta na sexta-feira, 11 de dez.", "@.", "skip"), item("Abrir cronômetro", "", "@Cronometro.semDuracao", "timer"), ed, cx, ex), "@pega", idt="ap"))
    T.bloco("sobre", "acoesPulada", folha("Levar o lixo", '<p class="tk-note">Tarefa doméstica · Guilherme · pulada desta vez</p>' + lista(item("Desfazer pulo", "Volta a ficar por fazer hoje", "@hoje", "undo"), ed, cx, ex), "@pulada", idt="aq"))
    T.bloco("sobre", "acoesDia", folha("Café", '<p class="tk-note">Rotina · Guilherme · todo dia, de manhã</p>' + f'<p class="tk-fact">{svg("check")}<span>Feita por Guilherme<small>Marcada por Marina, hoje às 7h12</small></span></p>' + lista(item("Desmarcar", "", "@hoje", "undo"), item("Histórico", "7 seguidas", "@Habito.mes", "calendar"), ed, ex), "@hoje", idt="ad"))
    T.bloco("sobre", "dependenteAcoes", folha("Regar as plantas", '<p class="tk-note">Tarefa livre · 3 estrelas</p>' + lista(item("Marcar como feita", "Você ganha 3 estrelas", "@dependente", "check"), item("Pegar para mim", "Só desta vez", "@dependente", "hand"), item("Abrir cronômetro", "", "@Cronometro.semDuracao", "timer")), "@dependente", idt="dp"))
    T.bloco("sobre", "quemFez", folha("Quem fez “Regar as plantas”?", '<p class="tk-note">As 3 estrelas vão para quem fez.</p>' + lista(*[item(P[m][0] + (" (você)" if m == "guilherme" else ""), "", "@livreFeita", lead=avatar(m, 40), trail=svg("check") if m == "guilherme" else "") for m in FAM]), "@livreFeita", idt="qf"))
    T.bloco("sobre", "adicionar", folha("Adicionar tarefa", lista(item("Rotina", "Um hábito numa parte do dia. Não acumula: se passar em branco, volta na próxima vez.", "@FormularioTarefa.rotina", "repeat", chevron=True),
            item("Tarefa doméstica", "Algo que precisa ser feito. Fica pendente até alguém fazer.", "@FormularioTarefa.domestica", "clean", chevron=True), item("Da caixa de tarefas", "Um modelo que vocês guardaram", "@CaixaTarefas.lista", "box", chevron=True)), "@hoje", idt="nv"))
    T.bloco("sobre", "menu", folha("Mais opções", lista(item("Estrelas", "Saldo e histórico de cada um", "@Estrelas.saldo", "star", chevron=True), item("Recompensas", "1 pedido esperando você", "@Recompensas.lista", "gift", chevron=True), item("Caixa de tarefas", "Modelos para criar de novo", "@CaixaTarefas.lista", "box", chevron=True), item("Lembretes", "Ligados neste aparelho", "@Lembretes.preferencias", "bell", chevron=True)), "@hoje", idt="mn"))
    T.bloco("sobre", "excluir", dialogo("Excluir “Levar o lixo”?", "Ela se repete toda terça e sexta-feira. O que você quer excluir?", botao("Só esta, de hoje", "@hoje", "secondary") + botao("Esta e as próximas", "@excluida", "secondary") + botao("Excluir tudo", "@excluirTudo", "danger") + botao("Cancelar", "@hoje", "text"), idt="ex", empilhar=True))
    T.bloco("sobre", "excluirTudo", dialogo("Excluir tudo de “Levar o lixo”?", "A tarefa e o histórico dela somem. Isso não pode ser desfeito.", botao("Cancelar", "@hoje", "text") + botao("Excluir tudo", "@excluida", "danger"), idt="et"))


# ================================================================ 2. Formulário de tarefa
def formulario_tarefa():
    T = Tela("FormularioTarefa", "Formulário de tarefa", "tasks", "TAR-P-02, -05, -06, -12, -20, -24")
    TELAS.append(T)
    salvar = ("Salvar", "@QuadroTarefas.hoje")
    f = lambda i, r, t, **k: T.estado(i, r, **{**dict(titulo=t, volta="@QuadroTarefas.hoje", dock=salvar), **k})
    R1, D1, E1 = "Nova rotina", "Nova tarefa doméstica", "Editar tarefa"
    f("rotina", "Nova rotina (RF-TAR-ROTINA-001)", R1)
    f("rotinaPreenchida", "Rotina de vários membros, em duas partes do dia e com fim (RF-TAR-ROTINA-001 C03, RF-TAR-ROTINA-003)", R1)
    f("rotinaErros", "Campos que faltam (RF-TAR-ROTINA-001 C04)", R1)
    f("icone", "Escolher o ícone", R1)
    f("mais", "Mais opções: descrição, estrelas e duração (RF-TAR-ESTRELA-001, RF-TAR-HABITO-003)", R1)
    f("domestica", "Nova tarefa doméstica, com data e hora (RF-TAR-CHORE-001)", D1)
    f("semData", "Sem data (RF-TAR-CHORE-001 C03)", D1)
    f("repetirData", "Repetir pela data, com fim (RF-TAR-CHORE-001 C04)", D1)
    f("repetirMes", "Repetir todo mês, pela semana (RF-TAR-CHORE-001 C07)", D1)
    f("repetirMesDia", "Repetir todo mês, pelo número do dia (RF-TAR-CHORE-001 C08)", D1)
    f("repetirConclusao", "Repetir depois de feita (RF-TAR-CHORE-004)", D1)
    f("livre", "Livre para qualquer um (RF-TAR-CHORE-005)", D1)
    f("cadaUm", "Vários membros, uma para cada (RF-TAR-CHORE-006)", D1)
    f("revezar", "Revezamento, com a ordem (RF-TAR-CHORE-007)", D1)
    f("domesticaErros", "Título vazio e fim antes do início (RF-TAR-CHORE-001 C05)", D1)
    f("doModelo", "Aberto da caixa: preenchido, sem membro (RF-TAR-MODELO-002)", D1)
    f("modeloRepetido", "Já existe um modelo com esse nome (RF-TAR-MODELO-001 C02)", D1)
    f("editar", "Editar (RF-TAR-QUADRO-007)", E1)
    f("alcance", "Editar: só esta ou esta e as próximas (RF-TAR-QUADRO-007 C01, C02)", E1)
    f("alcanceRepeticao", "Mudou a repetição: só vale daqui para a frente (RN-TAR-QUADRO-015)", E1)
    f("alcanceMembros", "Tarefa de vários: para um ou para todos (RF-TAR-QUADRO-007 C03)", E1)
    f("excluidaPorOutro", "Excluída por outra pessoa enquanto era editada (RF-TAR-QUADRO-007 C04)", E1)
    f("mudadaPorOutro", "Mudada por outra pessoa enquanto era editada (RN-TAR-QUADRO-017)", E1)
    f("descartar", "Sair sem salvar", D1)
    f("salvarErro", "Salvar sem conexão: nada se perde", D1)

    def titulo(v="", ic="tasks", erro="", dica=""):
        return f'<div class="tk-iconrow"><a class="tk-iconpick" href="@icone" aria-label="Escolher o ícone">{svg(ic)}</a>{campo("Título", v, erro=erro, dica=dica, idc="titulo")}</div>'

    def membros(*on, erro=""):
        er = f'<p class="mfp-field__error" style="display:flex">{svg("warn")}<span>{erro}</span></p>' if erro else ""
        return chips("Membros", *[chip("Você" if m == "guilherme" else P[m][0], m in on, "@.", m) for m in FAM]) + er

    def cada(n, u, us=("dias", "semanas")):
        return passo("A cada", f"{n}", "Diminuir o intervalo", "Aumentar o intervalo").replace("</div></div>", "</div>" + seg("Unidade", [(x, "@.", x.startswith(u)) for x in us]) + "</div>", 1)

    def semana_(*on):
        return '<div class="tk-weekdays" role="group" aria-label="Dias da semana">' + "".join(f'<a href="@." aria-pressed="{"true" if i in on else "false"}" aria-label="{SEMANA_LONGA[i]}">{SEMANA[i]}</a>' for i in range(7)) + "</div>"

    def partes(*on, erro=""):
        er = f'<p class="mfp-field__error" style="display:flex">{svg("warn")}<span>{erro}</span></p>' if erro else ""
        return chips("Partes do dia", *[chip(x, x in on) for x in ("Manhã", "Tarde", "Noite")]) + er

    mais = f'<ul class="mfp-list">{item("Mais opções", "Descrição, estrelas e duração", "@mais", "more", chevron=True)}</ul>'
    guardar = caixa("Guardar na caixa de tarefas", False, "Fica como modelo para criar de novo depois", cartao=True)
    guardar_on = caixa("Guardar na caixa de tarefas", True, "Fica como modelo para criar de novo depois", cartao=True)
    ajuda = '<p class="tk-note">Rotinas não acumulam. Se um dia passar em branco, ela volta na próxima vez.</p>'
    fim = lambda v="": data("Termina em", v or "Sem fim", opcional=True, vazio=not v)
    def rotina(tit, ic, ms, rep, pt, e1="", e2="", e3="", ate=""):
        return (titulo(tit, ic, e1, "Ex.: Escovar os dentes") + grupo("De quem é", membros(*ms, erro=e2)) + grupo("Quando", rep, '<p class="tk-dayhead">Parte do dia</p>', partes(*pt, erro=e3), data("Começa em", "8 de dez. de 2026", "Hoje"), fim(ate), ajuda))
    rot_base = rotina("", "repeat", [], cada(1, "dias"), ["Manhã"])
    T.bloco("corpo", "rotina icone", rot_base + mais + guardar)
    T.bloco("corpo", "rotinaPreenchida", rotina("Escovar os dentes", "tooth", ["guilherme", "theo", "lia"], cada(1, "dias"), ["Manhã", "Noite"], ate="30 de jun. de 2027") + '<p class="tk-note">Cada um marca a sua, uma vez de manhã e outra à noite.</p>' + mais + guardar)
    T.bloco("corpo", "rotinaErros", rotina("", "repeat", [], cada(1, "semanas") + semana_(1, 3), [], "Escreva um título.", "Escolha pelo menos um membro.", "Escolha pelo menos uma parte do dia.") + mais + guardar)
    T.bloco("corpo", "mais", rotina("Arrumar a cama", "bed", ["theo"], cada(1, "dias"), ["Manhã"]) + grupo("Mais opções", campo("Descrição", "Esticar o lençol e guardar o pijama.", ajuda="37 de 500", opcional=True, area=True), passo("Estrelas", "2", "Menos uma estrela", "Mais uma estrela", "De 0 a 10. Com 0, nada aparece no quadro."),
            campo("Duração", "5", ajuda="De 1 a 180 minutos. Mostra o cronômetro na tarefa.", opcional=True, unidade="min")) + guardar)
    grade = "".join(f'<a class="tk-iconpick" href="@rotina" aria-pressed="{"true" if k == "repeat" else "false"}" aria-label="{r}">{svg(k)}</a>' for k, r in [("repeat", "Padrão"), ("coffee", "Café"), ("tooth", "Dentes"), ("bed", "Cama"), ("book", "Livro"), ("gym", "Treino"), ("paw", "Bicho de estimação"), ("plant", "Planta"), ("bin", "Lixo"), ("clean", "Limpeza"), ("car", "Carro"), ("wrench", "Conserto"), ("bag", "Compras"), ("package", "Encomenda"), ("toy", "Brinquedos"), ("speech", "Idioma"), ("moon", "Noite"), ("food", "Comida"), ("gift", "Presente"), ("health", "Saúde")])
    T.bloco("sobre", "icone", folha("Escolher o ícone", f'<div class="tk-icons" role="group" aria-label="Ícones">{grade}</div>', "@rotina", idt="ic"))

    quem_seg = lambda livre: seg("A quem cabe", [("Escolher membros", "@domestica", not livre), ("Livre", "@livre", livre)])
    def repetir(on, corpo=""):
        return caixa("Repetir", on, cartao=False) + corpo
    lem = caixa("Lembrar na hora marcada", True, "Só para quem é responsável")
    lem_livre = caixa("Lembrar na hora marcada", True, "Para todos os adultos")
    def dh(d="8 de dez. de 2026", rel="Hoje", h="18h30"):
        return f'<div class="mfp-field-row">{data("Data", d, rel, opcional=True)}{data("Hora", h, opcional=True, icone="clock")}</div>'
    como = lambda pela: seg("Quando a próxima começa", [("Pela data", "@repetirData", pela), ("Depois de feita", "@repetirConclusao", not pela)])
    un = ("dias", "semanas", "meses", "anos")
    lixo = titulo("Levar o lixo", "bin")
    eu = grupo("A quem cabe", quem_seg(False), membros("guilherme"))
    T.bloco("corpo", "domestica descartar salvarErro modeloRepetido", lixo + eu + grupo("Quando", dh(), lem, repetir(False)) + mais)
    T.bloco("corpo", "domestica descartar salvarErro", guardar)
    T.bloco("corpo", "modeloRepetido", guardar_on)
    T.bloco("corpo", "semData", titulo("Consertar a porta", "wrench") + eu + grupo("Quando", f'<div class="mfp-field-row">{data("Data", "Sem data", opcional=True, vazio=True)}</div>', '<p class="tk-note">Aparece todos os dias em “Sem data”, até alguém fazer.</p>', repetir(False)) + mais + guardar)
    T.bloco("corpo", "repetirData", titulo("Lavar o banheiro", "clean") + grupo("A quem cabe", quem_seg(False), membros("marina")) + grupo("Quando", f'<div class="mfp-field-row">{data("Data", "8 de dez. de 2026", "Hoje", opcional=False)}{data("Hora", "Sem hora", opcional=True, vazio=True, icone="clock")}</div>', repetir(True), como(True), cada(1, "semanas", un), semana_(2), fim("31 de mar. de 2027"),
            '<p class="tk-note">Se não for feita, fica pendente até a terça-feira seguinte, quando a nova começa.</p>') + mais + guardar)
    mensal = lambda tit, ic, quando, regra_, nota: titulo(tit, ic) + eu + grupo("Quando", f'<div class="mfp-field-row">{data("Data", *quando, opcional=False)}{data("Hora", "Sem hora", opcional=True, vazio=True, icone="clock")}</div>', repetir(True), como(True), cada(1, "meses", un), regra_, fim(), f'<p class="tk-note">{nota}</p>') + mais + guardar
    T.bloco("corpo", "repetirMes", mensal("Limpar a geladeira", "clean", ("29 de dez. de 2026",), por_mes("semana", "Última"), "Toda última terça-feira do mês. Se não for feita, fica pendente até terça-feira, 26 de jan., quando a nova começa."))
    T.bloco("corpo", "repetirMesDia", mensal("Pagar o aluguel", "tasks", ("10 de dez. de 2026",), por_mes("dia", numero="10"), "Todo mês, no dia 10. Se não for feita, fica pendente até domingo, 10 de jan., quando a nova começa."))
    T.bloco("corpo", "repetirConclusao", titulo("Trocar o filtro do ar", "wrench") + eu + grupo("Quando", f'<div class="mfp-field-row">{data("Data", "8 de dez. de 2026", "Hoje", opcional=False)}{data("Hora", "Sem hora", opcional=True, vazio=True, icone="clock")}</div>', repetir(True), como(False),
            seg("Intervalo", [("Logo em seguida", "@.", False), ("Após um tempo", "@.", True)]), cada(3, "meses", un), '<p class="tk-note">Se for feita hoje, a próxima fica para 8 de mar. de 2027.</p>') + mais + guardar)
    T.bloco("corpo", "livre", titulo("Regar as plantas", "plant") + grupo("A quem cabe", quem_seg(True), '<p class="tk-note">Aparece em “Livres”, para quem puder fazer. O lembrete vai para todos os adultos.</p>') + grupo("Quando", dh(h="9h"), lem_livre, repetir(True), como(True), cada(3, "dias", un), fim()) + mais + guardar)
    dois = lambda rev: seg("Como dividir", [("Uma para cada", "@cadaUm", not rev), ("Revezar", "@revezar", rev)])
    T.bloco("corpo", "cadaUm", titulo("Arrumar o quarto", "bed") + grupo("A quem cabe", quem_seg(False), membros("theo", "lia"), dois(False), '<p class="tk-note">Theo e Lia têm cada um a sua. Marcar uma não marca a outra.</p>') + grupo("Quando", dh(h="17h"), lem, repetir(False)) + mais + guardar)
    setas = lambda m, a, b: (ib("up", f"Mover {P[m][0]} para cima", "@.") if a else "") + (ib("down", f"Mover {P[m][0]} para baixo", "@.") if b else "")
    T.bloco("corpo", "revezar", titulo("Lavar a louça", "clean") + grupo("A quem cabe", quem_seg(False), membros("guilherme", "marina"), dois(True), lista(item("1. Marina", "Quarta-feira, 9 de dez.", lead=avatar("marina", 36), trail=setas("marina", False, True)), item("2. Guilherme", "Quinta-feira, 10 de dez.", lead=avatar("guilherme", 36), trail=setas("guilherme", True, False))),
            '<p class="tk-note">A vez passa todo dia, mesmo quando alguém não faz.</p>') + grupo("Quando", f'<div class="mfp-field-row">{data("Data", "9 de dez.")}{data("Hora", "Sem hora", opcional=True, vazio=True, icone="clock")}</div>', repetir(True), como(True), cada(1, "dias", un), fim()) + mais + guardar)
    T.bloco("corpo", "domesticaErros", titulo("", "tasks", "Escreva um título.") + eu + grupo("Quando", dh(), lem, repetir(True), como(True), cada(1, "semanas", un), semana_(2), data("Termina em", "1º de dez. de 2026", erro="O fim precisa ser depois de 8 de dez.")) + mais + guardar)
    T.bloco("corpo", "doModelo", faixa("info", "Preenchido com um modelo da caixa. Nada é criado até você salvar.", icone="box") + titulo("Preparar a mala da escola", "bag") + grupo("A quem cabe", quem_seg(False), membros()) + grupo("Quando", dh(h="20h"), lem, repetir(True), como(True), cada(1, "semanas", un), semana_(0, 1, 2, 3, 4), fim()) + mais)
    ed = ["editar", "alcance", "alcanceRepeticao", "alcanceMembros", "excluidaPorOutro", "mudadaPorOutro"]
    T.bloco("corpo", [s for s in ed if s != "alcanceMembros"], titulo("Levar o lixo", "bin") + eu + grupo("Quando", dh(h="20h"), lem, repetir(True), como(True), cada(1, "semanas", un), semana_(2, 5), fim()) + mais)
    T.bloco("corpo", "alcanceMembros", rotina("Fio dental", "tooth", ["guilherme", "marina"], cada(1, "dias"), ["Manhã"]) + mais)

    ok = "@QuadroTarefas.hoje"
    T.bloco("sobre", "alcance", dialogo("Mudar qual delas?", "“Levar o lixo” se repete toda terça e sexta-feira. O que já passou não muda.", botao("Só esta, de hoje", ok, "secondary") + botao("Esta e as próximas", ok, "secondary") + botao("Cancelar", "@editar", "text"), idt="a1", empilhar=True))
    T.bloco("sobre", "alcanceRepeticao", dialogo("Mudar a repetição?", "A nova repetição vale para esta e as próximas. O que já passou não muda.", botao("Cancelar", "@editar", "text") + botao("Mudar", ok), idt="a2"))
    T.bloco("sobre", "alcanceMembros", dialogo("Mudar para quem?", "A rotina “Fio dental” é sua e de Marina.", botao("Só para mim", ok, "secondary") + botao("Para nós dois", ok, "secondary") + botao("Cancelar", "@editar", "text"), idt="a3", empilhar=True))
    T.bloco("sobre", "excluidaPorOutro", dialogo("Esta tarefa não existe mais", "Marina excluiu “Levar o lixo” enquanto você editava. Nada foi salvo.", botao("Voltar para Tarefas", ok), idt="a4"))
    T.bloco("sobre", "mudadaPorOutro", dialogo("Marina mudou esta tarefa", "A hora mudou para 19h enquanto você editava. Suas mudanças ainda não foram salvas.", botao("Ver a versão de Marina", "@editar", "text") + botao("Salvar a minha", ok), idt="a5"))
    T.bloco("sobre", "modeloRepetido", dialogo("Já existe um modelo “Levar o lixo”", "Quer substituir o modelo da caixa ou guardar outro com o mesmo nome?", botao("Substituir", ok, "secondary") + botao("Guardar outro", ok, "secondary") + botao("Não guardar", ok, "text"), idt="a6", empilhar=True))
    T.bloco("sobre", "descartar", dialogo("Sair sem salvar?", "O que você preencheu nesta tarefa será perdido.", botao("Continuar aqui", "@domestica", "text") + botao("Sair sem salvar", ok, "danger"), idt="a7"))
    T.bloco("topo", "salvarErro", faixa("danger", "Você está sem conexão. O que você preencheu continua aqui: tente salvar de novo quando voltar.", icone="offline"))


# ================================================================ 3. Caixa de tarefas
def caixa_tarefas():
    T = Tela("CaixaTarefas", "Caixa de tarefas", "tasks", "TAR-P-09")
    TELAS.append(T)
    f = lambda i, r, **k: T.estado(i, r, **{**dict(titulo="Caixa de tarefas", volta="@QuadroTarefas.menu"), **k})
    f("lista", "Modelos da família (RF-TAR-MODELO-002)")
    f("vazia", "Caixa vazia: como guardar o primeiro (RF-TAR-MODELO-002 C02)", dock=("Adicionar tarefa", "@QuadroTarefas.adicionar"))
    f("guardada", "Modelo guardado (RF-TAR-MODELO-001)", aviso="“Levar o lixo” está na caixa de tarefas.")
    f("acoes", "Opções do modelo (RF-TAR-MODELO-003)")
    f("editar", "Mudar o modelo (RF-TAR-MODELO-003)", titulo="Mudar modelo", volta="@lista", dock=("Salvar", "@lista"))
    f("editarMes", "Mudar um modelo que se repete todo mês (RF-TAR-MODELO-003 C03)", titulo="Mudar modelo", volta="@lista", dock=("Salvar", "@lista"))
    f("excluir", "Excluir o modelo (RF-TAR-MODELO-003 C02)")
    f("excluido", "Modelo excluído", aviso="Modelo excluído. As tarefas criadas com ele continuam no quadro.")
    md = [("Preparar a mala da escola", "Tarefa doméstica · domingo a quinta-feira, 20h", "bag"), ("Faxina de verão", "Tarefa doméstica · sem repetição", "clean"), ("Limpar a geladeira", "Tarefa doméstica · toda última terça-feira do mês", "clean"), ("Escovar os dentes", "Rotina · todo dia, manhã e noite", "tooth"), ("Dar banho no cachorro", "Tarefa doméstica · 30 dias depois de feita", "paw"), ("Ler antes de dormir", "Rotina · todo dia, à noite", "moon")]
    def linha(t, m, i):
        return (f'<li class="mfp-list-item"><span class="mfp-list-item__leading"><span class="mfp-list-item__icon">{svg(i)}</span></span><a class="mfp-list-item__content" href="@FormularioTarefa.doModelo" style="color:inherit;text-decoration:none;min-height:48px;justify-content:center"><span class="mfp-list-item__title" style="white-space:normal">{t}</span><span class="mfp-list-item__meta">{m}</span></a>'
                f'<span class="mfp-list-item__trailing">{ib("more", f"Opções de {t}", "@acoes")}</span></li>')
    txt = '<p class="tk-note">Toque num modelo para criar a tarefa. Você escolhe a data e quem faz.</p>'
    T.bloco("corpo", "lista acoes excluir", txt + lista(*[linha(*x) for x in md]))
    T.bloco("corpo", "guardada", txt + lista(linha("Levar o lixo", "Tarefa doméstica · terça e sexta-feira, 18h30", "bin"), *[linha(*x) for x in md]))
    T.bloco("corpo", "excluido", txt + lista(*[linha(*x) for x in md[1:]]))
    T.bloco("corpo", "vazia", vazio("box", "Guarde o que se repete de vez em quando", "Ao criar uma tarefa, ligue “Guardar na caixa de tarefas”. Ela fica aqui como modelo, para criar de novo em poucos toques."))
    regra = (seg("Quando a próxima começa", [("Pela data", "@.", True), ("Depois de feita", "@.", False)])
             + passo("A cada", "1", "Diminuir o intervalo", "Aumentar o intervalo").replace("</div></div>", "</div>" + seg("Unidade", [(x, "@.", x == "semanas") for x in ("dias", "semanas", "meses", "anos")]) + "</div>", 1)
             + '<div class="tk-weekdays" role="group" aria-label="Dias da semana">' + "".join(f'<a href="@." aria-pressed="{"true" if i < 5 else "false"}" aria-label="{SEMANA_LONGA[i]}">{SEMANA[i]}</a>' for i in range(7)) + "</div>")
    T.bloco("corpo", "editar", f'<div class="tk-iconrow"><a class="tk-iconpick" href="@." aria-label="Escolher o ícone">{svg("bag")}</a>{campo("Título", "Preparar a mala da escola", idc="titulo")}</div>' + grupo("Tipo e repetição", '<p class="tk-note">Tarefa doméstica. O tipo de um modelo não muda.</p>', caixa("Repetir", True), regra, f'<div class="mfp-field-row">{data("Hora", "20h", opcional=True, icone="clock")}</div>') +
            grupo("Detalhes", campo("Descrição", "Conferir a agenda e a garrafa de água.", opcional=True, area=True)) + '<p class="tk-note">As tarefas que já existem não mudam.</p>')
    regra_mes = (seg("Quando a próxima começa", [("Pela data", "@.", True), ("Depois de feita", "@.", False)])
                 + passo("A cada", "1", "Diminuir o intervalo", "Aumentar o intervalo").replace("</div></div>", "</div>" + seg("Unidade", [(x, "@.", x == "meses") for x in ("dias", "semanas", "meses", "anos")]) + "</div>", 1)
                 + por_mes("semana", "Última") + '<p class="tk-note">Toda última terça-feira do mês.</p>')
    T.bloco("corpo", "editarMes", f'<div class="tk-iconrow"><a class="tk-iconpick" href="@." aria-label="Escolher o ícone">{svg("clean")}</a>{campo("Título", "Limpar a geladeira", idc="titulo")}</div>' + grupo("Tipo e repetição", '<p class="tk-note">Tarefa doméstica. O tipo de um modelo não muda.</p>', caixa("Repetir", True), regra_mes, f'<div class="mfp-field-row">{data("Hora", "Sem hora", opcional=True, vazio=True, icone="clock")}</div>') +
            grupo("Detalhes", campo("Descrição", "", opcional=True, area=True)) + '<p class="tk-note">As tarefas que já existem não mudam.</p>')
    T.bloco("sobre", "acoes", folha("Preparar a mala da escola", lista(item("Criar tarefa", "", "@FormularioTarefa.doModelo", "plus"), item("Mudar modelo", "", "@editar", "edit"), item("Excluir modelo", "", "@excluir", "trash", perigo=True)), "@lista", idt="cm"))
    T.bloco("sobre", "excluir", dialogo("Excluir o modelo “Preparar a mala da escola”?", "Ele sai da caixa da família. As tarefas criadas com ele continuam no quadro.", botao("Cancelar", "@lista", "text") + botao("Excluir modelo", "@excluido", "danger"), idt="cx"))


# ================================================================ 4. Estrelas
def estrelas():
    T = Tela("Estrelas", "Estrelas", "tasks", "TAR-P-20, -21, -22")
    TELAS.append(T)
    f = lambda i, r, **k: T.estado(i, r, **{**dict(titulo="Estrelas", volta="@QuadroTarefas.menu", dock=("Ver recompensas", "@Recompensas.lista"), dock2=("Ajustar", "@ajustar")), **k})
    f("saldo", "Saldo e histórico da Lia (RF-TAR-ESTRELA-003)")
    f("reservadas", "Theo, com estrelas reservadas num pedido (RN-TAR-ESTRELA-006)")
    f("negativo", "Saldo negativo depois de desmarcar (RF-TAR-ESTRELA-002 C06)")
    f("semEstrelas", "Membro ainda sem estrelas")
    f("ajustar", "Ajustar: dar ou tirar, com motivo (RF-TAR-ESTRELA-006)")
    f("ajustarErro", "Ajustar sem motivo (FL-TAR-ESTRELA-02, E1)")
    f("ajustado", "Ajuste no histórico, com o nome de quem fez (RF-TAR-ESTRELA-006)", aviso="Theo ganhou 5 estrelas.")
    f("dependente", "Theo, com conta própria: só as dele (RF-TAR-ESTRELA-003 C02)", titulo="Minhas estrelas", volta="@QuadroTarefas.dependente", dock=("Ver recompensas", "@Recompensas.dependente"), dock2=None)
    def quem(on):
        return chips("De quem são as estrelas", *[chip("Você" if m == "guilherme" else P[m][0], m == on, {"guilherme": "@semEstrelas", "marina": "@negativo", "theo": "@reservadas", "lia": "@saldo"}[m], m) for m in FAM])
    T.bloco("corpo", "saldo", quem("lia"))
    T.bloco("corpo", "reservadas ajustar ajustarErro ajustado", quem("theo"))
    T.bloco("corpo", "negativo", quem("marina"))
    T.bloco("corpo", "semEstrelas", quem("guilherme"))
    def saldo(n, txt):
        return f'<section class="tk-balance" aria-label="Saldo">{svg("star", w="1.6")}<div><p class="tk-balance__value">{n}</p><p class="tk-balance__label">{txt}</p></div></section>'
    def hist(*xs):
        return '<h2 class="mfp-text-h3">Histórico</h2>' + lista(*[item(t, m, "", i, trail=f'<span class="tk-amount">{v}</span>') for t, m, i, v in xs])
    T.bloco("corpo", "saldo", saldo("12", "estrelas de Lia") + hist(("Arrumar a cama", "Hoje · tarefa feita", "bed", "+2"), ("Guardar os brinquedos", "Ontem · tarefa feita", "toy", "+1"), ("Sorvete no parque", "Dom., 6 de dez. · resgate feito por Marina", "gift", "−10"), ("Arrumar a cama", "Dom., 6 de dez. · tarefa feita", "bed", "+2"), ("Lançadas por engano", "Sáb., 5 de dez. · ajuste de Guilherme", "edit", "−2")))
    linhas = [("Lição de casa", "Ontem · tarefa feita", "book", "+2"), ("Regar as plantas", "Dom., 6 de dez. · tarefa livre feita", "plant", "+3"), ("Arrumar o quarto", "Sáb., 5 de dez. · tarefa feita", "bed", "+2")]
    pedido = ("Escolher o filme de sexta", "Hoje · pedido esperando um adulto", "film", "10 reservadas")
    T.bloco("corpo", "reservadas ajustar ajustarErro", saldo("5", "estrelas de Theo · mais 10 reservadas num pedido") + hist(pedido, *linhas))
    T.bloco("corpo", "ajustado", saldo("10", "estrelas de Theo · mais 10 reservadas num pedido") + hist(("Ajudou a avó", "Agora · ajuste de Guilherme", "edit", "+5"), pedido, *linhas))
    T.bloco("corpo", "dependente", saldo("5", "estrelas · mais 10 reservadas no seu pedido") + hist(pedido, *linhas))
    T.bloco("corpo", "negativo", saldo("−2", "estrelas de Marina") + '<p class="tk-note">Uma tarefa foi desmarcada depois do resgate. O saldo volta a subir com as próximas tarefas, e o resgate continua valendo.</p>' + hist(("Lavar o banheiro", "Hoje · tarefa desmarcada", "undo", "−3"), ("Tarde livre", "Ontem · resgate feito por Marina", "gift", "−15"), ("Lavar o banheiro", "Ontem · tarefa feita", "clean", "+3")))
    T.bloco("corpo", "semEstrelas", saldo("0", "estrelas suas") + vazio("star", "Nenhuma estrela ainda", "Elas entram quando você conclui uma tarefa que vale estrelas. Para uma tarefa valer, abra “Mais opções” ao criar ou editar."))
    def aj(motivo, erro):
        return folha("Ajustar estrelas de Theo", seg("O que fazer", [("Dar", "@.", True), ("Tirar", "@.", False)]) + passo("Quantidade", "5", "Menos uma", "Mais uma", "De 1 a 100 de cada vez.") + campo("Motivo", motivo, erro=erro, dica="Ex.: Ajudou a avó", idc="motivo"), "@reservadas", botao("Dar 5 estrelas", "@ajustado" if motivo else "@ajustarErro"), "aj")
    T.bloco("sobre", "ajustar", aj("Ajudou a avó", ""))
    T.bloco("sobre", "ajustarErro", aj("", "Escreva o motivo."))


# ================================================================ 5. Recompensas
def recompensas():
    T = Tela("Recompensas", "Recompensas", "tasks", "TAR-P-21, -22")
    TELAS.append(T)
    f = lambda i, r, **k: T.estado(i, r, **{**dict(titulo="Recompensas", volta="@QuadroTarefas.menu", dock=("Nova recompensa", "@nova")), **k})
    f("lista", "Recompensas para a Lia, com o que falta (RF-TAR-ESTRELA-004, -005)")
    f("vazia", "Nenhuma recompensa ainda")
    f("nova", "Nova recompensa (RF-TAR-ESTRELA-004)", titulo="Nova recompensa", volta="@lista", dock=("Salvar", "@lista"))
    f("novaErros", "Título e custo faltando (RF-TAR-ESTRELA-004 C02)", titulo="Nova recompensa", volta="@lista", dock=("Salvar", "@lista"))
    f("acoes", "Opções da recompensa")
    f("excluir", "Excluir recompensa (RF-TAR-ESTRELA-004 C04)")
    f("resgatar", "Confirmar o resgate (RF-TAR-ESTRELA-005 C01)")
    f("resgatada", "Resgate feito, com o saldo novo", aviso="Resgate feito. Lia ficou com 2 estrelas.")
    f("saldoMudou", "O saldo mudou em outro aparelho (RF-TAR-ESTRELA-005 C05)")
    f("pedidos", "Pedido do Theo para aceitar ou recusar (RF-TAR-ESTRELA-005 C03)")
    f("aceito", "Pedido aceito", aviso="Pedido aceito. Theo ficou com 5 estrelas.")
    f("recusado", "Pedido recusado: as estrelas voltam", aviso="Pedido recusado. As 10 estrelas voltaram para Theo.")
    dp = dict(volta="@Estrelas.dependente", dock=None)
    f("dependente", "Theo escolhe uma recompensa (RF-TAR-ESTRELA-005 C02)", **dp)
    f("pedir", "Theo confirma o pedido", **dp)
    f("aguardando", "“Aguardando um adulto”, com as estrelas reservadas", **dp)
    f("naoAceito", "O pedido do Theo não foi aceito", **dp)
    def cartao(t, ic, custo, para, saldo, alvo="@resgatar", rot="Resgatar", op=True, estado=""):
        falta = custo - saldo
        pe = f'<p>{estado}</p>' if estado else (f"<p>Faltam {falta} estrelas</p>" if falta > 1 else ("<p>Falta 1 estrela</p>" if falta == 1 else "<p>Já dá para resgatar</p>"))
        bt = "" if estado else botao(rot, "off" if falta > 0 else alvo, "secondary", cls="mfp-button--sm")
        return (f'<article class="tk-reward"><div class="tk-reward__top"><span class="mfp-list-item__icon">{svg(ic)}</span><div class="tk-reward__id"><h3>{t}</h3><span class="mfp-task-item__meta">{estrela(custo)}<span>{para}</span></span></div>{ib("more", f"Opções de {t}", "@acoes") if op else ""}</div><div class="tk-reward__foot">{pe}{bt}</div></article>')
    def quem(on):
        s = {"guilherme": 0, "marina": 4, "theo": 5, "lia": 12}
        return chips("Para quem", *[chip("Você" if m == "guilherme" else P[m][0], m == on, "@.", m) for m in FAM])
    def grade(saldo, **k):
        return '<div class="tk-rewards">' + cartao("Sorvete no parque", "cone", 10, "Theo e Lia", saldo, **k) + cartao("Escolher o filme de sexta", "film", 10, "Theo e Lia", saldo, **k) + cartao("Dormir meia hora mais tarde", "moon", 15, "Theo e Lia", saldo, **k) + cartao("Passeio no zoológico", "paw", 60, "Todos", saldo, **k) + "</div>"
    sal = lambda n, t: f'<p class="tk-note" style="display:flex;align-items:center;gap:8px">{estrela(n)}{t}</p>'
    T.bloco("corpo", "lista acoes excluir resgatar", faixa("info", "Theo pediu “Escolher o filme de sexta”.", acoes=botao("Ver pedido", "@pedidos", "secondary", cls="mfp-button--sm"), icone="gift"))
    T.bloco("corpo", "lista acoes excluir resgatar saldoMudou resgatada", quem("lia"))
    T.bloco("corpo", "lista acoes excluir resgatar", sal(12, "saldo de Lia") + grade(12))
    T.bloco("corpo", "resgatada saldoMudou", sal(2, "saldo de Lia") + grade(2))
    T.bloco("corpo", "pedidos", '<h2 class="mfp-text-h3">Pedidos</h2>' + f'<article class="tk-reward"><div class="tk-reward__top">{avatar("theo", 44)}<div class="tk-reward__id"><h3>Escolher o filme de sexta</h3><span class="mfp-task-item__meta">{estrela(10)}<span>Theo pediu hoje às 9h05</span></span></div></div><div class="mfp-dialog__actions">{botao("Recusar", "@recusado", "outline")}{botao("Aceitar", "@aceito", "secondary")}</div></article>')
    T.bloco("corpo", "pedidos aceito recusado", quem("theo"))
    T.bloco("corpo", "pedidos aceito", sal(5, "saldo de Theo") + grade(5))
    T.bloco("corpo", "recusado", sal(15, "saldo de Theo") + grade(15))
    T.bloco("corpo", "vazia", vazio("gift", "Criem a primeira recompensa", "Pode ser escolher o filme, um passeio ou meia hora a mais acordado. Cada família decide o que vale e quanto custa."))
    T.bloco("corpo", "dependente pedir", sal(15, "seu saldo") + grade(15, alvo="@pedir", rot="Pedir", op=False))
    ag = lambda sld, est: '<div class="tk-rewards">' + cartao("Escolher o filme de sexta", "film", 10, "Theo e Lia", sld, op=False, estado=est, alvo="@pedir", rot="Pedir") + cartao("Sorvete no parque", "cone", 10, "Theo e Lia", sld, alvo="@pedir", rot="Pedir", op=False) + cartao("Dormir meia hora mais tarde", "moon", 15, "Theo e Lia", sld, alvo="@pedir", rot="Pedir", op=False) + cartao("Passeio no zoológico", "paw", 60, "Todos", sld, alvo="@pedir", rot="Pedir", op=False) + "</div>"
    T.bloco("corpo", "aguardando", sal(5, "seu saldo · 10 reservadas") + ag(5, "Aguardando um adulto"))
    T.bloco("corpo", "naoAceito", faixa("info", "O pedido “Escolher o filme de sexta” não foi aceito. As 10 estrelas voltaram para você.", icone="gift") + sal(15, "seu saldo") + ag(15, ""))
    form = lambda t, c, e1="", e2="": (f'<div class="tk-iconrow"><a class="tk-iconpick" href="@." aria-label="Escolher o ícone">{svg("film" if t else "gift")}</a>{campo("Título", t, erro=e1, idc="titulo", dica="Ex.: Escolher o filme")}</div>' + campo("Custo em estrelas", c, ajuda="De 1 a 1.000.", erro=e2, idc="custo") +
            grupo("Para quem vale", chips("Para quem vale", *[chip("Você" if m == "guilherme" else P[m][0], m in ("theo", "lia") or not t, "@.", m) for m in FAM])) + campo("Descrição", "", opcional=True, area=True, dica="Ex.: Vale para a noite de sexta-feira"))
    T.bloco("corpo", "nova", form("Escolher o filme de sexta", "10"))
    T.bloco("corpo", "novaErros", form("", "", "Escreva um título.", "Informe o custo, de 1 a 1.000."))
    T.bloco("sobre", "acoes", folha("Sorvete no parque", lista(item("Editar", "Os resgates já feitos não mudam", "@nova", "edit"), item("Excluir", "", "@excluir", "trash", perigo=True)), "@lista", idt="ra"))
    T.bloco("sobre", "excluir", dialogo("Excluir “Sorvete no parque”?", "Ela sai da lista de todos. Os resgates já feitos continuam no histórico, e pedidos sem resposta são cancelados, com as estrelas de volta.", botao("Cancelar", "@lista", "text") + botao("Excluir", "@lista", "danger"), idt="re"))
    T.bloco("sobre", "resgatar", dialogo("Resgatar para Lia?", "“Sorvete no parque” custa 10 estrelas. Lia tem 12 e fica com 2.", botao("Cancelar", "@lista", "text") + botao("Resgatar", "@resgatada"), idt="rr"))
    T.bloco("sobre", "saldoMudou", dialogo("As estrelas não dão mais", "Lia usou estrelas em outro aparelho e agora tem 2. Faltam 8 para “Sorvete no parque”. Nada foi descontado.", botao("Entendi", "@resgatada"), idt="rs"))
    T.bloco("sobre", "pedir", dialogo("Pedir “Escolher o filme de sexta”?", "Um adulto precisa aceitar. Até lá, 10 das suas 15 estrelas ficam reservadas.", botao("Cancelar", "@dependente", "text") + botao("Pedir", "@aguardando"), idt="rp"))


# ================================================================ 6. Hábito
def habito():
    T = Tela("Habito", "Histórico do hábito", "tasks", "TAR-P-23")
    TELAS.append(T)
    f = lambda i, r, t="Devocional", s="Rotina de Marina · todo dia, de manhã", **k: T.estado(i, r, titulo=t, sobre=s, volta="@QuadroTarefas.hoje", **k)
    f("mes", "Mês, sequência e recorde (RF-TAR-HABITO-001, -002)")
    f("hojePorFazer", "Hoje ainda por fazer: a sequência continua (RF-TAR-HABITO-002 C02)", "Treinar", "Sua rotina · todo dia, de manhã")
    f("naoPrevistos", "Só terças e quintas-feiras: os outros dias apagados (RF-TAR-HABITO-001 C03)", "Estudar inglês", "Rotina de Marina · terça e quinta-feira, à noite")
    f("recomeco", "Depois de dias em branco: recomeça em 1, sem cobrança (RF-TAR-HABITO-002 C03, C04)")
    f("mesAnterior", "Mês anterior")
    f("novo", "Rotina criada hoje (FL-TAR-HABITO-01, A1)", "Ler antes de dormir", "Sua rotina · todo dia, à noite")
    f("semConexao", "Sem conexão: último histórico carregado")
    f("dependente", "Theo vê o próprio hábito (RN-TAR-HABITO-006)", "Escovar os dentes", "Sua rotina · todo dia, manhã e noite")

    def mes(nome, feitos, pulados=(), previsto=lambda d: True, inicio=2, dias=31, hoje=HOJE, prox=False):
        h = f'<div class="tk-datenav">{ib("back", "Mês anterior", "@mesAnterior")}<p class="tk-datenav__label">{nome}</p>'
        h += ib("next", "Próximo mês", "@mes") if prox else f'<button type="button" class="mfp-icon-button" aria-label="Próximo mês" disabled>{svg("next")}</button>'
        h += '</div><div class="mfp-month-grid mfp-month-grid--habit" role="grid" aria-label="' + nome + '"><div class="mfp-month-grid__weekdays" role="row">' + "".join(f'<span role="columnheader">{s}</span>' for s in SEMANA) + "</div>"
        cel = [None] * inicio + list(range(1, dias + 1))
        cel += [None] * (-len(cel) % 7)
        for i in range(0, len(cel), 7):
            h += '<div class="mfp-month-grid__week" role="row">'
            for d in cel[i:i + 7]:
                if d is None:
                    h += '<span role="gridcell" class="mfp-month-grid__day mfp-month-grid__day--outside"></span>'
                    continue
                fut = hoje and d > hoje
                c, r = ("done", "feito") if d in feitos else (("skipped", "pulado") if d in pulados else (("off", "") if fut or not previsto(d) else ("", "não marcado")))
                at = ' aria-current="date"' if d == hoje else ""
                h += f'<span role="gridcell" class="mfp-month-grid__day{" mfp-month-grid__day--" + c if c else ""}"{at} aria-label="Dia {d}{", " + r if r else ""}"><span class="mfp-month-grid__number">{d}</span></span>'
            h += "</div>"
        return f'<section class="tk-block">{h}</div></section>'
    nums = lambda a, b, c: f'<dl class="mfp-stat-group" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="mfp-stat"><dt>Sequência</dt><dd>{a}</dd></div><div class="mfp-stat"><dt>Recorde</dt><dd>{b}</dd></div><div class="mfp-stat"><dt>No mês</dt><dd>{c}</dd></div></dl>'
    leg = '<p class="tk-note">Dias cheios foram feitos. Para corrigir um dos últimos 7 dias, abra o dia em Tarefas.</p>'
    T.bloco("corpo", "semConexao", faixa("info", "Você está sem conexão. Este é o histórico de ontem às 21h.", icone="offline"))
    T.bloco("corpo", "mes semConexao", nums("7 <small>seguidas</small>", "24", "7 <small>dias</small>") + mes("Dezembro de 2026", range(2, 9)) + leg)
    T.bloco("corpo", "hojePorFazer", nums("5 <small>seguidas</small>", "12", "6 <small>dias</small>") + mes("Dezembro de 2026", (1, 3, 4, 5, 6, 7)) + '<p class="tk-note">Hoje ainda dá para fazer.</p>')
    T.bloco("corpo", "naoPrevistos", nums("2 <small>seguidas</small>", "9", "2 <small>dias</small>") + mes("Dezembro de 2026", (1, 3), previsto=lambda d: dow(d) in (2, 4)) + '<p class="tk-note">Só as terças e quintas-feiras contam.</p>')
    T.bloco("corpo", "recomeco", nums("1 <small>seguida</small>", "24", "4 <small>dias</small>") + mes("Dezembro de 2026", (1, 2, 3, 8), (4,)) + leg)
    T.bloco("corpo", "mesAnterior", nums("7 <small>seguidas</small>", "24", "26 <small>dias</small>") + mes("Novembro de 2026", [d for d in range(1, 31) if d not in (8, 9, 22, 30)], inicio=0, dias=30, hoje=0, prox=True) + '<p class="tk-note">Dá para voltar até 12 meses.</p>')
    T.bloco("corpo", "novo", nums("0", "0", "0 dias") + mes("Dezembro de 2026", (), previsto=lambda d: d >= 8) + '<p class="tk-note">Começa hoje.</p>')
    T.bloco("corpo", "dependente", nums("4 <small>seguidas</small>", "10", "5 <small>dias</small>") + mes("Dezembro de 2026", (2, 4, 5, 6, 7)) + '<p class="tk-note">O dia conta quando você faz de manhã e à noite.</p>')


# ================================================================ 7. Cronômetro
def cronometro():
    T = Tela("Cronometro", "Cronômetro", "tasks", "TAR-P-24")
    TELAS.append(T)
    pronta = ("Marcar como feita", "@QuadroTarefas.hoje")
    f = lambda i, r, dock=pronta, t="Escovar os dentes", **k: T.estado(i, r, titulo=t, sobre="Theo · 2 min" if t == "Escovar os dentes" else "Guilherme", volta="@QuadroTarefas.hoje", dock=dock, **k)
    f("pronto", "Pronto para começar (RF-TAR-HABITO-004)", ("Começar", "@contando"))
    f("contando", "Contando até o fim (RF-TAR-HABITO-004 C01)")
    f("pausado", "Em pausa (RF-TAR-HABITO-004 C02)")
    f("fim", "O tempo acabou: oferece marcar, não marca sozinho (RF-TAR-HABITO-004 C01, C05)")
    f("semDuracao", "Tarefa sem duração: conta para a frente (RF-TAR-HABITO-003 C02)", t="Levar o lixo")
    f("semMovimento", "Movimento reduzido: só números (RF-TAR-HABITO-004 C06)")
    f("semConexao", "Marcar sem conexão: explica e não marca (FL-TAR-HABITO-02, E1)", aviso="Para marcar tarefas, é preciso estar online.")
    C = 2 * 3.14159 * 120
    def dial(tempo, txt, frac, simples=False):
        arco = f'<circle cx="130" cy="130" r="120" stroke-dasharray="{C * frac:.0f} {C:.0f}"></circle>' if frac else ""
        return f'<div class="tk-dial{" tk-dial--plain" if simples else ""}" role="timer" aria-live="off"><svg viewBox="0 0 260 260" aria-hidden="true"><circle cx="130" cy="130" r="120"></circle>{arco}</svg><div class="tk-dial__time"><strong>{tempo}</strong><span>{txt}</span></div></div>'
    par = botao("Parar", "@pronto", "outline", "stop")
    pau, ret = botao("Pausar", "@pausado", "outline", "pause"), botao("Retomar", "@contando", "outline", "play")
    w = lambda d, b, n="": f'<div class="tk-timer">{d}<div class="tk-row">{b}</div>{n}</div>'
    dica = '<p class="tk-note">Pode sair do app: o tempo continua certo.</p>'
    T.bloco("corpo", "pronto", w(dial("2:00", "2 minutos", 1), "", '<p class="tk-note">O cronômetro é opcional. A tarefa vale do mesmo jeito sem ele.</p>'))
    T.bloco("corpo", "contando semConexao", w(dial("1:10", "faltam", .58), pau + par, dica))
    T.bloco("corpo", "pausado", w(dial("1:10", "em pausa", .58), ret + par))
    T.bloco("corpo", "fim", w(dial("0:00", "tempo encerrado", 0), botao("Agora não", "@QuadroTarefas.hoje", "outline"), '<p class="tk-note" role="status">O tempo acabou. A tarefa só fica feita quando você marcar.</p>'))
    T.bloco("corpo", "semDuracao", w(dial("3:25", "contando", 0, True), pau + par, dica))
    T.bloco("corpo", "semMovimento", w(dial("1:10", "faltam", 0, True), pau + par, dica))


# ================================================================ 8. Calendário
def calendario():
    T = Tela("Calendario", "Calendário da família", "calendar", "TAR-P-04, -09, -10, -11, -15")
    TELAS.append(T)
    ac = ib("search", "Buscar", "@busca") + ib("filter", "Filtrar", "@filtro") + ib("more", "Mais opções", "@menu")
    base = dict(titulo="Calendário", sobre="Família de Guilherme", acoes=ac, dock=("Novo evento", "@FormularioEvento.novo"), abas=True, larga=True)
    f = lambda i, r, **k: T.estado(i, r, **{**base, **k})
    f("mes", "Mês, com hoje em destaque (RF-TAR-CALENDARIO-001)")
    f("mesDia", "Mês, com um dia cheio escolhido (RF-TAR-CALENDARIO-001)")
    f("semana", "Semana (RF-TAR-CALENDARIO-001 C02)")
    f("agenda", "Agenda; o que já passou fica esmaecido (RF-TAR-CALENDARIO-001 C03, C04)")
    f("vazio", "Sem eventos ainda")
    f("detalhe", "Detalhe de um evento da família")
    f("detalheRepete", "Detalhe de um evento que se repete")
    f("detalheConectada", "Evento de agenda conectada: sem editar (RF-TAR-CALENDARIO-003 C03)")
    f("ocupado", "“Só ocupado”: só o horário (RF-TAR-AGENDA-003 C02)")
    f("excluir", "Excluir um evento que se repete: alcance (RF-TAR-CALENDARIO-003)")
    f("excluirUnico", "Excluir um evento que não se repete")
    f("excluido", "Evento excluído", aviso="“Consulta da Lia” foi excluído.")
    f("filtro", "Filtro: membros, agendas e camadas (RF-TAR-CALENDARIO-004, -006)")
    f("filtrado", "Só a Lia ligada: os dela e os da família toda (RF-TAR-CALENDARIO-004 C01)")
    f("camadas", "Camadas ligadas, com aparência diferente (RF-TAR-CALENDARIO-006)")
    f("camadaFalhou", "Uma camada não carregou (RF-TAR-CALENDARIO-006 C04)")
    f("busca", "Busca, dos próximos para os passados (RF-TAR-CALENDARIO-005)", titulo="Buscar evento", sobre="", volta="@mes", acoes="", dock=None, abas=False, larga=False)
    f("buscaVazia", "Busca sem resultado (RF-TAR-CALENDARIO-005 C02)", titulo="Buscar evento", sobre="", volta="@mes", acoes="", dock=None, abas=False, larga=False)
    f("menu", "Mais opções: agendas, lembretes e atualizar")
    f("atualizado", "Atualizar agora: hora da última atualização (RF-TAR-AGENDA-004 C03)", aviso="Agendas atualizadas às 11h02.")
    f("conexaoComProblema", "Uma agenda precisa reconectar (RF-TAR-AGENDA-005)")
    f("naoExiste", "O lembrete era de um evento que não existe mais (RF-TAR-LEMBRETE-004)", aviso="Este evento não existe mais.")
    f("semConexao", "Sem conexão: período já carregado (RF-APP-DADOS-004)")
    f("carregando", "Carregando (RF-APP-DADOS-006)")
    f("dependente", "O calendário do Theo: os dele e os da família (RF-TAR-CALENDARIO-007)", sobre="", acoes=ib("search", "Buscar", "@.") + ib("filter", "Filtrar", "@."), dock=None)
    f("dependenteEvento", "Theo abre um evento: só leitura (RF-TAR-CALENDARIO-007 C02)", sobre="", acoes=ib("search", "Buscar", "@.") + ib("filter", "Filtrar", "@."), dock=None)

    TODOS = list(EV.values())
    def nav(modo, rot):
        return (f'<div class="tk-bar">{seg("Modo", [("Agenda", "@agenda", modo == "agenda"), ("Semana", "@semana", modo == "semana"), ("Mês", "@mes", modo == "mes")])}'
                f'<div class="tk-datenav">{ib("back", "Anterior", "@.")}<p class="tk-datenav__label">{rot}</p>{ib("next", "Próximo", "@.")}{botao("Hoje", "@mes", "outline", cls="mfp-button--sm")}</div></div>')
    passou = lambda e, d=HOJE: d < HOJE or (d == HOJE and e["t"] == "Dentista do Theo")
    def dia(d, evs, nota="", titulo=""):
        xs = do_dia(d, evs)
        corpo = "".join(evento(e, passado=passou(e, d)) for e in xs) or '<p class="tk-note">Sem eventos</p>'
        return f'<section class="tk-list" aria-label="{SEMANA_LONGA[dow(d)]}, {d} de dezembro"><h2 class="tk-dayhead">{titulo or SEMANA_LONGA[dow(d)]} <span>{d} de dez.</span></h2>{corpo}{nota}</section>'
    def mes(evs, sel=HOJE, nota=""):
        return f'<div class="tk-cal">{grade_mes(evs, sel)}{dia(sel, evs, nota, "Hoje" if sel == HOJE else "")}</div>'
    normais = ["mes", "detalhe", "detalheRepete", "detalheConectada", "ocupado", "excluir", "excluirUnico", "filtro", "menu", "atualizado", "naoExiste", "semConexao", "conexaoComProblema"]
    T.bloco("corpo", "semConexao", faixa("info", "Você está sem conexão. Este é o calendário das 9h40.", icone="offline"))
    T.bloco("corpo", "conexaoComProblema", faixa("warning", "A agenda “Trabalho” não atualiza desde ontem às 14h10.", "Precisa reconectar", botao("Ver agendas", "@AgendasConectadas.problema", "secondary", cls="mfp-button--sm"), "warn"))
    T.bloco("corpo", "camadaFalhou", faixa("info", "As refeições não carregaram. Os eventos estão completos.", acoes=botao("Tentar de novo", "@camadas", "secondary", cls="mfp-button--sm")))
    T.bloco("corpo", normais + ["mesDia", "excluido", "filtrado", "camadas", "camadaFalhou", "dependente", "dependenteEvento", "vazio", "carregando"], nav("mes", "Dezembro de 2026"))
    T.bloco("corpo", "filtrado", chips("Filtro ligado", chip("Filtro: só Lia", True, "@filtro", icone="filter"), botao("Limpar filtros", "@mes", "text", cls="mfp-button--sm")))
    T.bloco("corpo", normais, mes(TODOS))
    T.bloco("corpo", "mesDia", mes(TODOS, 10))
    T.bloco("corpo", "excluido", mes([e for e in TODOS if e["t"] != "Consulta da Lia"]))
    T.bloco("corpo", "filtrado", mes([e for e in TODOS if "lia" in e["w"]]))
    T.bloco("corpo", "camadas", mes(TODOS + list(CAMADAS.values())))
    T.bloco("corpo", "camadaFalhou", mes(TODOS + [v for k, v in CAMADAS.items() if k != "c_almoco"]))
    T.bloco("corpo", "dependente dependenteEvento", mes([{**e, "ir": "@dependenteEvento"} for e in TODOS if "theo" in e["w"]]))
    T.bloco("corpo", "vazio", vazio("calendar", "O calendário da família começa aqui", "Crie um evento ou conecte uma agenda que vocês já usam. O app só lê suas agendas.", botao("Conectar uma agenda", "@AgendasConectadas.vazia", "secondary")))
    T.bloco("corpo", "semana", nav("semana", "6 a 12 de dez."))
    cols = ""
    for d in range(6, 13):
        xs = do_dia(d, TODOS)
        larg = "".join(evento(e, True, passou(e, d)) for e in xs) or '<p class="tk-note" style="text-align:center">Sem eventos</p>'
        cel = "".join(evento(e, passado=passou(e, d)) for e in xs) or '<p class="tk-note">Sem eventos</p>'
        cols += (f'<section class="tk-list{" tk-list--today" if d == HOJE else ""}" aria-label="{SEMANA_LONGA[dow(d)]}, {d} de dezembro"><h2 class="tk-dayhead tk-only-narrow">{"Hoje, " + SEMANA_LONGA[dow(d)].lower() if d == HOJE else SEMANA_LONGA[dow(d)]} <span>{d} de dez.</span></h2><h2 class="tk-dayhead tk-only-wide" aria-hidden="true"><span>{SEMANA[dow(d)]}</span>{d}</h2>'
                 f'<div class="tk-list tk-only-narrow">{cel}</div><div class="tk-list tk-only-wide" style="padding:0;min-height:0">{larg}</div></section>')
    T.bloco("corpo", "semana", f'<div class="tk-cols">{cols}</div>')
    ag = "".join(dia(d, TODOS, titulo="Hoje" if d == 8 else "") for d in (8, 10, 12, 15, 18, 19, 20, 22, 24, 25))
    T.bloco("corpo", "agenda", nav("agenda", "A partir de hoje") + f'<div style="display:flex;flex-direction:column;gap:var(--mfp-space-5);max-width:720px">{ag}</div>')
    T.bloco("corpo", "carregando", '<p class="mfp-visually-hidden" role="status">Carregando o calendário</p><div class="mfp-skeleton" aria-hidden="true">' + '<span class="mfp-skeleton__shape mfp-skeleton__shape--block"></span>' * 4 + "</div>")

    cp = lambda v: campo("Buscar", v, dica="Título, local ou notas", idc="q", icone="search")
    consulta2 = dict(d=(12, 12), h="10h", f="11h", t="Consulta da Marina", w=("marina",), local="Clínica Girassol")
    T.bloco("corpo", "busca", cp("consulta") + '<h2 class="tk-dayhead">Próximos</h2><div class="tk-list"><p class="tk-dayhead"><span>Hoje, 8 de dez.</span></p>' + evento(EV["consulta"]) + '<p class="tk-dayhead"><span>ter., 12 de jan. de 2027</span></p>' + evento(consulta2, href="@detalhe") + '</div><h2 class="tk-dayhead">Passados</h2><div class="tk-list"><p class="tk-dayhead"><span>sex., 13 de nov.</span></p>' + evento({**consulta2, "t": "Consulta do Theo", "w": ("theo", "guilherme"), "h": "16h", "f": "17h"}, passado=True, href="@detalhe") + "</div>")
    T.bloco("corpo", "buscaVazia", cp("teatro") + vazio("search", "Nenhum evento com esse texto", "A busca olha 12 meses para trás e 12 para a frente. Eventos “Ocupado” não têm texto para achar."))

    fato = lambda ic, t, s="": f'<p class="tk-fact">{svg(ic)}<span>{t}{"<small>" + s + "</small>" if s else ""}</span></p>'
    quem = lambda ms: f'<p class="tk-fact">{svg("family")}<span>{" e ".join(P[m][0] for m in ms)}</span></p>'
    T.bloco("sobre", "detalhe", folha("Consulta da Lia", fato("clock", "Hoje, terça-feira, 8 de dez.", "14h às 15h") + quem(("lia", "marina")) + fato("pin", "Clínica Girassol") + fato("note", "Levar a carteira de vacinação.") + fato("bell", "Lembrete 1 hora antes", "Como Lia não tem conta, vai para Marina") + '<p class="tk-note">Criado por Marina.</p>', "@mes", botao("Editar", "@FormularioEvento.editar", "secondary") + botao("Excluir", "@excluirUnico", "text"), "de"))
    T.bloco("sobre", "detalheRepete", folha("Natação", fato("clock", "Hoje, terça-feira, 8 de dez.", "18h às 19h") + fato("repeat", "Toda terça-feira", "Até 29 de jun. de 2027") + quem(("theo",)) + fato("bell", "Lembrete 30 minutos antes") + '<p class="tk-note">Criado por Guilherme.</p>', "@mes", botao("Editar", "@FormularioEvento.alcance", "secondary") + botao("Excluir", "@excluir", "text"), "dr"))
    T.bloco("sobre", "detalheConectada", folha("Dia de uniforme livre", fato("calendar", "Quinta-feira, 10 de dez.", "Dia inteiro") + quem(("lia",)) + fato("link", "Vem da agenda “Escola da Lia”", "Só dá para mudar na agenda de origem"), "@mes", botao("Ver agendas conectadas", "@AgendasConectadas.lista", "secondary"), "dc"))
    T.bloco("sobre", "ocupado", folha("Ocupado", fato("clock", "Hoje, terça-feira, 8 de dez.", "15h às 16h30") + quem(("guilherme",)) + fato("lock", "Agenda “Trabalho”", "Guilherme mostra só o horário. O título não é guardado no app."), "@mes", "", "do"))
    T.bloco("sobre", "dependenteEvento", folha("Natação", fato("clock", "Hoje, terça-feira, 8 de dez.", "18h às 19h") + fato("repeat", "Toda terça-feira", "Até 29 de jun. de 2027") + quem(("theo",)) + '<p class="tk-note">Criado por Guilherme. Para mudar, fale com um adulto da família.</p>', "@dependente", "", "dd"))
    T.bloco("sobre", "excluir", dialogo("Excluir “Natação”?", "Este evento se repete toda terça-feira. O que você quer excluir?", botao("Só este, de hoje", "@mes", "secondary") + botao("Este e os próximos", "@mes", "secondary") + botao("Todos", "@mes", "danger") + botao("Cancelar", "@detalheRepete", "text"), idt="x1", empilhar=True))
    T.bloco("sobre", "excluirUnico", dialogo("Excluir “Consulta da Lia”?", "O evento some para todos, e o lembrete não é mais enviado.", botao("Cancelar", "@detalhe", "text") + botao("Excluir", "@excluido", "danger"), idt="x2"))
    m = lambda *xs: '<div class="mfp-stack" style="gap:4px">' + "".join(xs) + "</div>"
    T.bloco("sobre", "filtro", folha("O que mostrar", '<p class="tk-note">Vale só neste aparelho. Eventos da família toda aparecem com qualquer pessoa ligada.</p><p class="tk-dayhead">Membros</p>' + m(caixa("Guilherme (você)", True), caixa("Marina", True), caixa("Theo", True), caixa("Lia", True)) +
            '<p class="tk-dayhead">Agendas conectadas</p>' + m(caixa("Trabalho", True, "Guilherme · só ocupado"), caixa("Escola da Lia", True, "Lia"), caixa("Feriados", True, "Família toda")) + '<p class="tk-dayhead">Também mostrar</p>' + m(caixa("Tarefas domésticas", False, "As que têm data"), caixa("Refeições", False, "Do cardápio"), caixa("Treinos", False, "Do plano de cada um")),
            "@mes", botao("Mostrar calendário", "@mes") + botao("Limpar filtros", "@mes", "text"), "ff"))
    T.bloco("sobre", "menu", folha("Mais opções", lista(item("Agendas conectadas", "3 agendas · atualizadas às 10h48", "@AgendasConectadas.lista", "link", chevron=True), item("Lembretes", "Ligados neste aparelho", "@Lembretes.preferencias", "bell", chevron=True), item("Atualizar agora", "", "@atualizado", "refresh")), "@mes", idt="mm"))


# ================================================================ 9. Formulário de evento
def formulario_evento():
    T = Tela("FormularioEvento", "Formulário de evento", "calendar", "TAR-P-04, -09, -13")
    TELAS.append(T)
    f = lambda i, r, **k: T.estado(i, r, **{**dict(titulo="Novo evento", volta="@Calendario.mes", dock=("Salvar", "@Calendario.mes")), **k})
    ed = dict(titulo="Editar evento")
    f("novo", "Novo evento (RF-TAR-CALENDARIO-002)")
    f("preenchido", "Com participantes, local e lembrete (RF-TAR-CALENDARIO-002 C01)")
    f("diaInteiro", "Dia inteiro (RF-TAR-CALENDARIO-002 C02)")
    f("repetir", "Repete toda semana, até junho (RF-TAR-CALENDARIO-002 C03)")
    f("repetirMes", "Repete todo mês, pela semana (RF-TAR-CALENDARIO-002 C06)")
    f("fimAntes", "O fim antes do início (RF-TAR-CALENDARIO-002 C04)")
    f("conflito", "Conflito de horário: avisa e deixa salvar (RF-TAR-CALENDARIO-002 C05)")
    f("lembretes", "Escolher os lembretes (RF-TAR-LEMBRETE-003)")
    f("editar", "Editar evento (RF-TAR-CALENDARIO-003)", **ed)
    f("alcance", "Editar: só este, este e os próximos ou todos (RF-TAR-CALENDARIO-003)", **ed)
    f("descartar", "Sair sem salvar")
    f("salvarErro", "Salvar sem conexão: nada se perde")
    def corpo(t="", dia=("8 de dez. de 2026", "Hoje"), ini="12h", fim="13h", todo=False, ms=(), local="", notas="", rep="", lem="30 minutos antes", erro="", ate=""):
        q = f'<div class="mfp-field-row">{data("Início", *dia)}' + ("" if todo else data("Hora de início", ini, icone="clock")) + "</div>"
        q += f'<div class="mfp-field-row">{data("Fim", *dia)}' + ("" if todo else data("Hora de fim", fim, icone="clock", erro=erro)) + "</div>"
        r = caixa("Repetir", bool(rep)) + rep
        return (campo("Título", t, idc="titulo", dica="Ex.: Consulta do dentista") + grupo("Quando", caixa("Dia inteiro", todo), q, r) +
                grupo("Quem participa", chips("Participantes", *[chip("Você" if m == "guilherme" else P[m][0], m in ms, "@.", m) for m in FAM]), '<p class="tk-note">Sem ninguém escolhido, o evento é da família toda.</p>') +
                f'<ul class="mfp-list">{item("Lembrete", lem, "@lembretes", "bell", chevron=True)}</ul>' + grupo("Detalhes", campo("Local", local, opcional=True, dica="Ex.: Escola"), campo("Notas", notas, opcional=True, area=True)))
    consulta = dict(t="Consulta da Lia", ini="14h", fim="15h", ms=("lia", "marina"), local="Clínica Girassol", notas="Levar a carteira de vacinação.", lem="1 hora antes")
    T.bloco("corpo", "novo", corpo())
    T.bloco("corpo", "preenchido lembretes descartar salvarErro", corpo(**consulta))
    T.bloco("corpo", "editar", corpo(**consulta) + '<p class="tk-note">Criado por Marina.</p>')
    T.bloco("corpo", "diaInteiro", corpo("Aniversário da vovó", ("5 de dez. de 2027", "domingo"), todo=True, lem="Às 9h do dia anterior"))
    semanal = passo("A cada", "1", "Diminuir o intervalo", "Aumentar o intervalo") + seg("Unidade", [("dias", "@.", False), ("semanas", "@.", True), ("meses", "@.", False), ("anos", "@.", False)]) + '<div class="tk-weekdays" role="group" aria-label="Dias da semana">' + "".join(f'<a href="@." aria-pressed="{"true" if i == 2 else "false"}" aria-label="{SEMANA_LONGA[i]}">{SEMANA[i]}</a>' for i in range(7)) + "</div>" + data("Termina em", "29 de jun. de 2027", opcional=True)
    T.bloco("corpo", "repetir alcance", corpo("Natação", ini="18h", fim="19h", ms=("theo",), rep=semanal))
    mensal = passo("A cada", "1", "Diminuir o intervalo", "Aumentar o intervalo") + seg("Unidade", [(x, "@.", x == "meses") for x in ("dias", "semanas", "meses", "anos")]) + por_mes("semana", "Primeira", 1) + data("Termina em", "Sem fim", opcional=True, vazio=True) + '<p class="tk-note">Toda primeira segunda-feira do mês.</p>'
    T.bloco("corpo", "repetirMes", corpo("Reunião da escola", ("4 de jan. de 2027", "segunda-feira"), ini="19h", fim="20h", ms=("guilherme", "marina"), local="Escola", rep=mensal))
    T.bloco("corpo", "fimAntes", corpo("Consulta da Lia", ini="14h", fim="13h", ms=("lia", "marina"), erro="O fim precisa ser depois do início."))
    T.bloco("topo", "conflito", faixa("warning", "Marina já tem “Consulta da Lia”, das 14h às 15h. Você pode salvar mesmo assim.", "Horário ocupado", icone="warn"))
    T.bloco("corpo", "conflito", corpo("Reunião de condomínio", ini="14h30", fim="15h30", ms=("marina",), local="Salão de festas"))
    T.bloco("topo", "salvarErro", faixa("danger", "Você está sem conexão. O que você preencheu continua aqui: tente salvar de novo quando voltar.", icone="offline"))
    ok = "@Calendario.mes"
    T.bloco("sobre", "lembretes", folha("Lembretes", '<p class="tk-note">Escolha até 2. Eles chegam no celular e no tablet de quem participa.</p><div class="mfp-stack" style="gap:4px">' + caixa("Na hora") + caixa("10 minutos antes") + caixa("30 minutos antes") + caixa("1 hora antes", True) + caixa("1 dia antes") + "</div>", "@preenchido", botao("Pronto", "@preenchido"), "le"))
    T.bloco("sobre", "alcance", dialogo("Mudar quais eventos?", "“Natação” se repete toda terça-feira.", botao("Só este, de 8 de dez.", ok, "secondary") + botao("Este e os próximos", ok, "secondary") + botao("Todos", ok, "secondary") + botao("Cancelar", "@repetir", "text"), idt="e1", empilhar=True))
    T.bloco("sobre", "descartar", dialogo("Sair sem salvar?", "O que você preencheu neste evento será perdido.", botao("Continuar aqui", "@preenchido", "text") + botao("Sair sem salvar", ok, "danger"), idt="e2"))


# ================================================================ 10. Agendas conectadas
def agendas():
    T = Tela("AgendasConectadas", "Agendas conectadas", "calendar", "TAR-P-10, -11")
    TELAS.append(T)
    con = ("Conectar agenda", "@escolherOrigem")
    f = lambda i, r, **k: T.estado(i, r, **{**dict(titulo="Agendas conectadas", volta="@Calendario.menu", dock=con), **k})
    s = lambda t, v, d: dict(titulo=t, volta=v, dock=d)
    f("lista", "Contas e links, com a última atualização (RF-TAR-AGENDA-003, -004)")
    f("vazia", "Nenhuma agenda ainda")
    f("escolherOrigem", "De onde vem a agenda")
    f("google", "Antes de abrir o Google: o que será lido (RF-TAR-AGENDA-001)", **s("Conectar o Google", "@vazia", ("Continuar no Google", "@escolher")))
    f("googleCancelado", "A pessoa cancelou no Google (RF-TAR-AGENDA-001 C03)", aviso="Nenhuma conta foi conectada.")
    f("googleSemPermissao", "Faltou dar a permissão de leitura (FL-TAR-AGENDA-01, E2)", **s("Conectar o Google", "@vazia", ("Tentar de novo", "@escolher")))
    f("escolher", "Escolher as agendas: todas começam desligadas (RF-TAR-AGENDA-001 C01)", **s("Escolher agendas", "@lista", ("Pronto", "@lista")))
    f("agenda", "Uma agenda: dono, nome e detalhe (RF-TAR-AGENDA-003)", **s("Trabalho", "@lista", ("Salvar", "@lista")))
    f("agendaLink", "Uma agenda por link: dono, nome, detalhe, trocar o link ou tirar (RF-TAR-AGENDA-003, -006)", **s("Escola da Lia", "@lista", ("Salvar", "@lista")))
    f("link", "Assinar por link (RF-TAR-AGENDA-002)", **s("Agenda por link", "@lista", ("Salvar agenda", "@lista")))
    f("linkIcloud", "Como conseguir o link no iCloud (RF-TAR-AGENDA-002 C04)", **s("Agenda do iCloud", "@lista", ("Salvar agenda", "@lista")))
    f("linkOutlook", "Como conseguir o link no Outlook (RF-TAR-AGENDA-002 C04)", **s("Agenda do Outlook", "@lista", ("Salvar agenda", "@lista")))
    f("linkInvalido", "O link não é de uma agenda (RF-TAR-AGENDA-002 C02)", **s("Agenda por link", "@lista", ("Salvar agenda", "@lista")))
    f("linkRecusado", "Endereço não permitido (RF-TAR-AGENDA-002 C03)", **s("Agenda por link", "@lista", ("Salvar agenda", "@lista")))
    f("problema", "Precisa reconectar (RF-TAR-AGENDA-005 C01)")
    f("linkParado", "O link parou de funcionar (RF-TAR-AGENDA-005 C03)")
    f("desconectar", "Desconectar a conta: o que acontece (RF-TAR-AGENDA-006)")
    f("tirarLink", "Tirar uma agenda por link (RF-TAR-AGENDA-006 C03)", **s("Escola da Lia", "@lista", ("Salvar", "@lista")))
    f("desconectada", "Conta desconectada", aviso="Conta desconectada. Os eventos dela saíram do calendário.")
    f("outroAdulto", "Marina vê o que o Guilherme conectou, sem mudar (RF-TAR-AGENDA-003 C04)")
    f("limite", "Limite de 20 agendas (RN-TAR-AGENDA-001)", **s("Escolher agendas", "@lista", ("Pronto", "@lista")))
    so_le = '<p class="tk-note">O My Family Pal só lê suas agendas. Nada é mudado nelas.</p>'
    selo = lambda t, c: f'<span class="mfp-badge mfp-badge--{c}">{t}</span>'
    def conta(nome, sub, itens, acoes="", aviso_=""):
        return f'<section class="tk-block"><div><h2 class="tk-block__title">{nome}</h2><p class="tk-note">{sub}</p></div>{aviso_}{lista(*itens)}{acoes}</section>'
    trab = item("Trabalho", "Guilherme · só ocupado", "@agenda", "calendar", trail=selo("Ligada", "success"), chevron=True)
    fer = item("Feriados", "Família toda · tudo", "@agenda", "calendar", trail=selo("Ligada", "success"), chevron=True)
    pess = item("Pessoal", "Não aparece para a família", "@agenda", "calendar", trail=selo("Desligada", "info"), chevron=True)
    goog = conta("Google", "guilherme@exemplo.com · atualizada às 10h48", [trab, fer, pess], botao("Desconectar conta", "@desconectar", "text"))
    esc = item("Escola da Lia", "Lia · tudo · atualizada às 10h30", "@agendaLink", "link", trail=selo("Ligada", "success"), chevron=True)
    links = conta("Links", "Conectados por você", [esc])
    T.bloco("corpo", "lista escolherOrigem desconectar", so_le + goog + links)
    T.bloco("corpo", "desconectada", so_le + links)
    T.bloco("corpo", "problema", so_le + conta("Google", "guilherme@exemplo.com", [trab, fer], botao("Desconectar conta", "@desconectar", "text"), faixa("warning", "O acesso foi retirado na conta Google. Última atualização: ontem às 14h10. Suas escolhas continuam guardadas.", "Precisa reconectar", botao("Reconectar", "@lista", "secondary", cls="mfp-button--sm"), "warn")) + links)
    T.bloco("corpo", "linkParado", so_le + goog + conta("Links", "Conectados por você", [item("Escola da Lia", "Lia · tudo", "@agendaLink", "link", chevron=True)], "", faixa("warning", "O link não responde desde domingo às 10h30. Os eventos que já vieram continuam no calendário.", "“Escola da Lia” não está atualizando", botao("Trocar o link", "@link", "secondary", cls="mfp-button--sm"), "warn")))
    T.bloco("corpo", "outroAdulto", '<p class="tk-note">Só quem conectou muda o que a agenda mostra. Você pode esconder uma agenda neste aparelho, no filtro do Calendário.</p>' + conta("Google de Guilherme", "Atualizada às 10h48", [item("Trabalho", "Guilherme · só ocupado", "", "calendar"), item("Feriados", "Família toda · tudo", "", "calendar")]) + conta("Link de Guilherme", "Atualizado às 10h30", [item("Escola da Lia", "Lia · tudo", "", "link")]))
    T.bloco("corpo", "vazia googleCancelado", vazio("link", "Tragam as agendas que vocês já usam", "Conecte uma conta do Google ou cole o link de uma agenda publicada, como a da escola. Você escolhe o que a família vê."))
    T.bloco("sobre", "escolherOrigem", folha("De onde vem a agenda?", lista(item("Google", "Entrar e escolher as agendas da conta", "@google", "calendar", chevron=True), item("iCloud", "Link público da agenda", "@linkIcloud", "link", chevron=True), item("Outlook", "Link público da agenda", "@linkOutlook", "link", chevron=True), item("Outro link", "Escola, time, feriados", "@link", "link", chevron=True)), "@lista", idt="or"))
    T.bloco("corpo", "googleSemPermissao", faixa("warning", "Sem a permissão de ver eventos, não dá para trazer a agenda. Na tela do Google, deixe a caixa “ver eventos” marcada.", "Faltou uma permissão", icone="warn"))
    T.bloco("corpo", "google googleSemPermissao", grupo("O que o app pede ao Google", lista(item("Ver suas agendas e eventos", "Só leitura", "", "calendar"), item("Nada é criado, mudado ou apagado", "Nem agora, nem depois", "", "lock"), item("Você escolhe o que aparece", "As agendas começam todas desligadas", "", "check"))) + '<p class="tk-note">Pode ser uma conta diferente da que você usa para entrar no app. Seu login não muda.</p>')
    def op(n, on, sub="", off=False):
        return caixa(n, on, sub, True, off)
    T.bloco("corpo", "escolher", '<p class="tk-note">guilherme@exemplo.com. Ligue só as que a família pode ver.</p>' + op("Pessoal", False) + op("Trabalho", False) + op("Família", False) + op("Feriados", False))
    T.bloco("corpo", "limite", faixa("info", "A família já tem 20 agendas ligadas. Desligue uma para ligar outra.") + op("Pessoal", False, off=True) + op("Trabalho", True) + op("Feriados", True) + op("Aniversários", False, off=True))
    dono = lambda on: chips("De quem é", chip("Família toda", on == "", "@."), *[chip("Você" if m == "guilherme" else P[m][0], m == on, "@.", m) for m in FAM])
    det = lambda occ: seg("O que a família vê", [("Tudo", "@.", not occ), ("Só ocupado", "@.", occ)]) + ('<p class="tk-note">Aparece “Ocupado” com seu nome. Título, local e notas não são guardados.</p>' if occ else '<p class="tk-note">Título, horário, local e notas. Convidados e anexos nunca são guardados.</p>')
    T.bloco("corpo", "agenda", caixa("Mostrar no calendário da família", True, "", True) + campo("Nome", "Trabalho") + grupo("De quem é", dono("guilherme")) + grupo("O que a família vê", det(True)))
    T.bloco("corpo", "agendaLink tirarLink", caixa("Mostrar no calendário da família", True, "", True) + campo("Nome", "Escola da Lia") + grupo("De quem é", dono("lia")) + grupo("O que a família vê", det(False)) +
            lista(item("Trocar o link", "O link atual fica guardado e não aparece aqui", "@link", "link", chevron=True)) + botao("Tirar agenda", "@tirarLink", "text"))
    def link_(v, erro="", como=""):
        return como + campo("Link da agenda", v, "" if erro else "Começa com https:// ou webcal://", erro, idc="link") + campo("Nome", "Escola da Lia") + grupo("De quem é", dono("lia")) + grupo("O que a família vê", det(False)) + faixa("info", "Quem tem este link consegue ver a agenda. Guardamos com segurança.", icone="lock")
    v = "https://agenda.escola.example/publica.ics"
    T.bloco("corpo", "link", link_(v))
    T.bloco("corpo", "linkInvalido", link_("https://www.escola.example", "Este endereço não é de uma agenda. Procure por um link que termina em .ics."))
    T.bloco("corpo", "linkRecusado", link_("http://192.168.0.10/agenda.ics", "Só aceitamos links públicos que começam com https:// ou webcal://."))
    passos = lambda *xs: grupo("Como conseguir o link", '<ol class="tk-steps">' + "".join(f"<li>{x}</li>" for x in xs) + "</ol>")
    T.bloco("corpo", "linkIcloud", link_("", como=passos("No app Calendário do iPhone, toque em Calendários.", "Toque no botão de informações da agenda.", "Ligue “Calendário Público” e toque em “Compartilhar Link”.", "Copie o link e cole aqui.")).replace("Escola da Lia", ""))
    T.bloco("corpo", "linkOutlook", link_("", como=passos("No Outlook da web, abra as configurações do Calendário.", "Entre em “Calendários compartilhados” e publique a agenda.", "Copie o link ICS e cole aqui.")).replace("Escola da Lia", ""))
    T.bloco("sobre", "desconectar", dialogo("Desconectar guilherme@exemplo.com?", "Os eventos de “Trabalho” e “Feriados” saem do calendário da família, e o app perde o acesso à conta. Nada é apagado no Google.", botao("Cancelar", "@lista", "text") + botao("Desconectar", "@desconectada", "danger"), idt="d1"))
    T.bloco("sobre", "tirarLink", dialogo("Tirar “Escola da Lia”?", "Os eventos dela saem do calendário da família. A agenda de origem não muda.", botao("Cancelar", "@agendaLink", "text") + botao("Tirar agenda", "@lista", "danger"), idt="d2"))


# ================================================================ 11. Lembretes
def lembretes():
    T = Tela("Lembretes", "Lembretes", "tasks", "TAR-P-13, -14, -19")
    TELAS.append(T)
    f = lambda i, r, **k: T.estado(i, r, **{**dict(titulo="Lembretes", volta="@QuadroTarefas.menu"), **k})
    f("oferta", "Oferta no momento certo, antes do pedido do sistema (RF-TAR-LEMBRETE-001)", titulo="Nova tarefa doméstica", volta="@QuadroTarefas.hoje", dock=("Salvar", "@QuadroTarefas.hoje"))
    f("ligados", "Lembretes ligados", aviso="Lembretes ligados neste aparelho.")
    f("negado", "Permissão negada: como ligar nos ajustes (RF-TAR-LEMBRETE-001 C02)")
    f("preferencias", "Escolher quais receber (RF-TAR-LEMBRETE-005)")
    f("semTarefas", "Sem lembretes de tarefas (RF-TAR-LEMBRETE-005 C01)")
    f("esconder", "Esconder detalhes (RF-TAR-LEMBRETE-004 C03)")
    f("web", "No navegador não há notificação (RN-TAR-LEMBRETE-002)")
    f("notificacaoTarefa", "Notificação de tarefa na tela de bloqueio (RF-TAR-LEMBRETE-002)")
    f("notificacaoEvento", "Notificação de evento (RF-TAR-LEMBRETE-003)")
    f("notificacaoEscondida", "Notificação com os detalhes escondidos (RF-TAR-LEMBRETE-004 C03)")
    def pref(t=True, e=True, h=False):
        return grupo("O que lembrar", caixa("Tarefas domésticas com hora", t, "Na hora marcada"), caixa("Eventos", e, "No tempo escolhido em cada evento")) + grupo("Privacidade", caixa("Esconder detalhes nos lembretes", h, "A notificação diz só “Você tem um lembrete”")) + '<p class="tk-note">Estas escolhas valem em todos os seus aparelhos. Rotinas não têm lembrete, e eventos de agendas conectadas já são avisados pelo app de origem.</p>'
    T.bloco("corpo", "ligados preferencias semTarefas esconder", lista(item("Ligados neste aparelho", "", "", "bell")))
    T.bloco("corpo", "ligados preferencias", pref())
    T.bloco("corpo", "semTarefas", pref(t=False))
    T.bloco("corpo", "esconder", pref(h=True))
    T.bloco("corpo", "negado", faixa("warning", "As notificações do My Family Pal estão desligadas nos ajustes do sistema. Suas tarefas e eventos continuam salvos.", "Lembretes desligados neste aparelho", botao("Abrir ajustes", "@ligados", "secondary", cls="mfp-button--sm"), "belloff") + pref())
    T.bloco("corpo", "web", faixa("info", "No navegador não há notificações. Os lembretes chegam no celular e no tablet com o app.", icone="phone") + pref())
    T.bloco("corpo", "oferta", f'<div class="tk-iconrow"><span class="tk-iconpick">{svg("bin")}</span>{campo("Título", "Levar o lixo", idc="titulo")}</div>' + grupo("Quando", f'<div class="mfp-field-row">{data("Data", "8 de dez. de 2026", "Hoje", opcional=True)}{data("Hora", "18h30", opcional=True, icone="clock")}</div>'))
    T.bloco("sobre", "oferta", dialogo("Quer receber um lembrete na hora marcada?", "Avisamos no celular às 18h30, só para quem é responsável. Dá para mudar depois em Lembretes.", botao("Agora não", "@QuadroTarefas.hoje", "text") + botao("Ligar lembretes", "@ligados"), idt="lo"))
    def sis(hora, t, s, alvo):
        return f'<div class="tk-system"><p class="tk-system__clock">{hora}<span>terça-feira, 8 de dezembro</span></p><a class="tk-notif" href="{alvo}"><img src="../../../../marca/logotipo/simbolo.svg" alt=""><span><p>{t}</p><p>{s}</p></span></a></div>'.replace("<span><p>", "<div><p>").replace("</p></span></a>", "</p></div></a>")
    T.bloco("sobre", "notificacaoTarefa", sis("18:30", "Levar o lixo", "Hoje às 18h30", "@QuadroTarefas.acoes"))
    T.bloco("sobre", "notificacaoEvento", sis("13:00", "Consulta da Lia", "Às 14h", "@Calendario.detalhe"))
    T.bloco("sobre", "notificacaoEscondida", sis("18:30", "Você tem um lembrete", "My Family Pal", "@QuadroTarefas.acoes"))


# ================================================================ montagem
def etapa(tela: str) -> str:
    return next((e for e in reversed(ETAPAS) if os.path.isdir(os.path.join(R, "05-design/telas", e, MODULO, tela))), "2-em-revisao")


def aprovadas(tela: str) -> str:
    """Caminho da tela até as telas aprovadas dos outros módulos, como o design_status.py o escreve ao mover."""
    return "../../" if etapa(tela) == "3-aprovado" else "../../../3-aprovado/"


def montar(T: Tela) -> str:
    ids = [i for i, _ in T.estados]
    links: dict[str, str] = {}

    def resolver(html: str) -> str:
        def troca(m):
            ref = m[1]
            if ref == ".":
                return 'href="{{aqui}}"'
            if ref.startswith("."):
                links["fora_" + ref[1:]] = aprovadas(T.nome) + FORA[ref[1:]]
                return 'href="{{h.fora_' + ref[1:] + '}}"'
            tela, _, est = ref.rpartition(".")
            alvo = next((t for t in TELAS if t.nome == tela), None) if tela else T
            if alvo is None or est not in [i for i, _ in alvo.estados]:
                raise SystemExit(f"{T.nome}: link para estado que não existe: @{ref}")
            if tela and tela != T.nome:
                pre = "../" if etapa(tela) == etapa(T.nome) else f"../../../{etapa(tela)}/{MODULO}/"
                links[f"{tela}_{est}"] = f"{pre}{tela}/{tela}.dc.html?state={est}"
                return 'href="{{h.' + f"{tela}_{est}" + '}}"'
            links[est] = f"{T.nome}.dc.html?state={est}"
            return 'href="{{h.' + est + '}}"'
        return re.sub(r'href="@([\w.]+)"', troca, html)

    vis: dict[str, list[str]] = {}

    def regiao(nome):
        out = []
        for k, (ests, html) in enumerate(T.blocos.get(nome, [])):
            for e in ests:
                if e not in ids:
                    raise SystemExit(f"{T.nome}: bloco com estado que não existe: {e}")
            chave = f"{nome}{k + 1}"
            vis[chave] = ests
            for n, (dentro, _) in enumerate(re.findall(r"\[\[se ([^\]]+)\]\](.*?)\[\[fim\]\]", html, re.S)):
                vis[f"{chave}_{n + 1}"] = dentro.split()
                html = html.replace(f"[[se {dentro}]]", f'<sc-if value="{{{{b.{chave}_{n + 1}}}}}">', 1).replace("[[fim]]", "</sc-if>", 1)
            out.append(f'<sc-if value="{{{{b.{chave}}}}}">{resolver(html)}</sc-if>')
        return "\n        ".join(out)

    por_acoes: dict[str, list[str]] = {}
    for i in ids:
        por_acoes.setdefault(T.meta[i].get("acoes") or "", []).append(i)
    acoes = ""
    for k, (html, ests) in enumerate((h, e) for h, e in por_acoes.items() if h):
        vis[f"acoes{k + 1}"] = ests
        acoes += f'<sc-if value="{{{{b.acoes{k + 1}}}}}"><div class="mfp-top-bar__actions">{resolver(html)}</div></sc-if>'

    def ref(r):
        return "" if not r else re.search(r"\{\{(.+?)\}\}", resolver(f'href="{r}"'))[1]
    meta = {}
    for i in ids:
        m = T.meta[i]
        d, d2, av = m.get("dock"), m.get("dock2"), (m.get("aviso") or "").split("|")
        meta[i] = {"titulo": m.get("titulo", T.titulo), "sobre": m.get("sobre", ""), "volta": ref(m.get("volta")), "dock": d[0] if d else "", "dockHref": ref(d[1]) if d else "",
                   "dock2": d2[0] if d2 else "", "dock2Href": ref(d2[1]) if d2 else "", "abas": bool(m.get("abas")), "larga": bool(m.get("larga")), "aviso": av[0], "avisoAcao": av[1] if len(av) > 1 else "", "avisoHref": ref(av[2]) if len(av) > 1 else ""}
    corpo, topo, sobre = regiao("corpo"), regiao("topo"), regiao("sobre")
    if topo:
        corpo = topo + "\n        " + corpo
    j = lambda x: json.dumps(x, ensure_ascii=False)
    nav = []
    for i, r, m in NAV:
        alvo = (aprovadas(T.nome) + FORA[i]) if i in FORA else ("../" + ("QuadroTarefas/QuadroTarefas.dc.html?state=hoje" if i == "tasks" else "Calendario/Calendario.dc.html?state=mes"))
        nav.append({"id": i, "label": r, "module": m, "icon": I[i], "alvo": alvo})
    mais = {"id": "more", "label": "Mais", "module": "", "icon": I["more"], "alvo": aprovadas(T.nome) + "compartilhado/NavegacaoPrincipal/NavegacaoPrincipal.dc.html?state=maisAberto"}
    S = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"'
    it = lambda c, lst: f'<sc-for list="{{{{{lst}}}}}" as="t"><a class="{c}__item" href="{{{{t.href}}}}" aria-current="{{{{t.current}}}}" data-module="{{{{t.module}}}}"><span class="{c}__icon"><svg {S}><path d="{{{{t.icon}}}}"></path></svg></span><span>{{{{t.label}}}}</span></a></sc-for>'
    return f'''<!doctype html>
<html lang="pt-BR">
<!-- Gerado por 05-design/_ferramentas/gerar_prototipos_tarefas.py: mude lá e rode de novo. -->
<head>
<meta charset="utf-8">
<title>{T.titulo}</title>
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
<style>{CSS}</style>
</helmet>
<div class="proto proto--adaptive" data-theme="{{{{theme}}}}" data-size="{{{{size}}}}">
  <div class="mfp-app proto-screen">
   <div class="proto-shell">
    <nav class="mfp-nav-rail proto-rail-compact" aria-label="Navegação principal">{it("mfp-nav-rail", "tabs")}</nav>
    <nav class="mfp-nav-rail mfp-nav-rail--expanded proto-rail-expanded" aria-label="Navegação principal">
      <div class="mfp-nav-rail__header"><span class="proto-logo"><span class="proto-logo__symbol"><img src="../../../../marca/logotipo/simbolo.svg" alt=""></span>My Family Pal</span></div>
      {it("mfp-nav-rail", "allTabs")}
    </nav>
    <div class="proto-shell__main">
      <header class="{{{{topClass}}}}">
        <sc-if value="{{{{backHref}}}}"><a class="mfp-icon-button mfp-icon-button--outline" href="{{{{backHref}}}}" aria-label="Voltar">{svg("back")}</a></sc-if>
        <div class="mfp-top-bar__titles"><sc-if value="{{{{overline}}}}"><p class="mfp-top-bar__overline">{{{{overline}}}}</p></sc-if><h1 class="mfp-top-bar__title">{{{{title}}}}</h1></div>
        {acoes}
      </header>
      <main class="{{{{bodyClass}}}}">
        {corpo}
      </main>
      <sc-if value="{{{{dockLabel}}}}"><div class="mfp-action-dock mfp-action-dock--with-tabbar"><sc-if value="{{{{dock2Label}}}}"><a class="mfp-button mfp-button--outline mfp-button--lg" href="{{{{dock2Href}}}}">{{{{dock2Label}}}}</a></sc-if><a class="mfp-button mfp-button--primary mfp-button--lg" href="{{{{dockHref}}}}">{{{{dockLabel}}}}</a></div></sc-if>
      <sc-if value="{{{{showTabs}}}}"><nav class="mfp-tab-bar" aria-label="Navegação principal">{it("mfp-tab-bar", "tabs")}</nav></sc-if>
    </div>
   </div>
   {sobre}
   <sc-if value="{{{{snack}}}}"><div class="{{{{snackClass}}}}"><div class="mfp-snackbar" role="status"><p class="mfp-snackbar__text">{{{{snack}}}}</p><sc-if value="{{{{snackAction}}}}"><a class="mfp-snackbar__action" style="display:inline-flex;align-items:center;text-decoration:none" href="{{{{snackHref}}}}">{{{{snackAction}}}}</a></sc-if></div></div></sc-if>
  </div>
  <div class="proto-dock" aria-label="Controles do protótipo (não fazem parte da tela)">
    <div class="proto-dock__row" style="justify-content:space-between"><p class="proto-dock__title">Protótipo{"" if etapa(T.nome) == "3-aprovado" else " · em revisão"}</p><span class="proto-tbc">Decidido: {T.tbc}</span></div>
    <div class="proto-dock__row"><label class="proto-dock__label" for="proto-state">Estado</label>
      <select id="proto-state" class="proto-dock__select" value="{{{{state}}}}" onChange="{{{{onState}}}}"><sc-for list="{{{{states}}}}" as="s"><option value="{{{{s.id}}}}">{{{{s.label}}}}</option></sc-for></select></div>
    <div class="proto-dock__row"><span class="proto-dock__label">Tema</span><div class="mfp-segmented" role="group" aria-label="Tema"><sc-for list="{{{{themes}}}}" as="t"><button type="button" class="mfp-segmented__item" aria-pressed="{{{{t.pressed}}}}" onClick="{{{{t.pick}}}}">{{{{t.label}}}}</button></sc-for></div></div>
    <div class="proto-dock__row"><span class="proto-dock__label">Tamanho</span><div class="mfp-segmented" role="group" aria-label="Tamanho de tela"><sc-for list="{{{{sizes}}}}" as="z"><button type="button" class="mfp-segmented__item" aria-pressed="{{{{z.pressed}}}}" onClick="{{{{z.pick}}}}">{{{{z.label}}}}</button></sc-for></div></div>
  </div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":390,"height":1020}}}}'>
class Component extends DCLogic {{
  renderVals() {{
    const q = new URLSearchParams(window.location.search);
    const st = this.state || {{}};
    const theme = st.theme || q.get('theme') || 'system';
    const size = st.size || q.get('size') || 'compact';
    const defs = {j(T.estados)};
    const asked = st.state || q.get('state') || defs[0][0];
    const state = defs.some((d) => d[0] === asked) ? asked : defs[0][0];
    const keep = (href) => href + '&size=' + size + '&theme=' + theme;
    const links = {j(links)};
    const h = Object.fromEntries(Object.entries(links).map(([k, v]) => [k, keep(v)]));
    const aqui = keep('{T.nome}.dc.html?state=' + state);
    const to = (r) => (r === 'aqui' ? aqui : (r ? h[r.slice(2)] : ''));
    const meta = {j(meta)}[state];
    // Em quais estados cada bloco da tela aparece
    const where = {j(vis)};
    const b = Object.fromEntries(Object.entries(where).map(([k, v]) => [k, v.indexOf(state) >= 0]));
    const nav = {j(nav)}.map((t) => ({{ ...t, href: keep(t.alvo), current: t.id === '{T.nav}' ? 'page' : 'false' }}));
    const more = {j(mais)};
    // RF-APP-NAV-010: sete destinos; na barra e no rail cabem quatro e "Mais", que fica atual quando o destino aberto está nele
    const tabs = nav.slice(0, 4).concat([{{ ...more, href: keep(more.alvo), current: 'page' }}]);
    return {{
      theme, size, state, h, b, aqui, tabs, allTabs: nav,
      themes: [['system', 'Sistema'], ['light', 'Claro'], ['dark', 'Escuro']].map(([id, label]) => ({{ id, label, pressed: String(id === theme), pick: () => this.setState({{ theme: id }}) }})),
      sizes: [['compact', 'Celular'], ['medium', 'Foldable'], ['expanded', 'Tablet'], ['large', 'Web']].map(([id, label]) => ({{ id, label, pressed: String(id === size), pick: () => this.setState({{ size: id }}) }})),
      states: defs.map(([id, label]) => ({{ id, label }})), onState: (e) => this.setState({{ state: e.target.value }}),
      title: meta.titulo, overline: meta.sobre, backHref: to(meta.volta),
      topClass: 'mfp-top-bar' + (meta.abas ? ' mfp-top-bar--large' : '') + (meta.larga ? ' tk-wide' : ' proto-center'),
      bodyClass: 'mfp-screen__body proto-shell__body' + (meta.larga ? ' tk-wide' : ' proto-center'),
      dockLabel: meta.dock, dockHref: to(meta.dockHref), dock2Label: meta.dock2, dock2Href: to(meta.dock2Href),
      showTabs: meta.abas, snack: meta.aviso, snackAction: meta.avisoAcao, snackHref: to(meta.avisoHref),
      snackClass: 'proto-snackbar' + (meta.abas ? ' tk-snack-tabs' : meta.dock ? '' : ' proto-snackbar--no-tabbar')
    }};
  }}
}}
</script>
</body>
</html>
'''


for monta in (quadro, formulario_tarefa, caixa_tarefas, estrelas, recompensas, habito, cronometro, calendario, formulario_evento, agendas, lembretes):
    monta()


def main() -> int:
    verificar, velhas = "--verificar" in sys.argv, []
    for T in TELAS:
        rel = f"05-design/telas/{etapa(T.nome)}/{MODULO}/{T.nome}/{T.nome}.dc.html"
        arq, novo = os.path.join(R, rel), montar(T)
        atual = open(arq, encoding="utf-8").read() if os.path.exists(arq) else ""
        if atual == novo:
            continue
        velhas.append(rel)
        if not verificar:
            os.makedirs(os.path.dirname(arq), exist_ok=True)
            with open(arq, "w", encoding="utf-8") as f:
                f.write(novo)
    print("\n".join(("desatualizado: " if verificar else "gerado: ") + r for r in velhas) or "Protótipos do módulo 08 em dia.")
    return 1 if verificar and velhas else 0


if __name__ == "__main__":
    sys.exit(main())
