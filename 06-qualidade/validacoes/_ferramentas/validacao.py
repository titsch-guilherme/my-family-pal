#!/usr/bin/env python3
"""Registros de validação: requisito -> critério de aceite -> teste -> execução -> evidência.

Cada RF implementado ganha um registro em
`06-qualidade/validacoes/<modulo>/<capacidade>/<RF-ID>.md` (RNF em
`06-qualidade/validacoes/rnf/<RNF-ID>.md`). O registro é a casa da prova de que o
código atende o requisito: lista cada cenário Gherkin (critério), o teste que o
cobre, as execuções (SHA, onde rodou, resultado) e onde está a evidência (run da
CI ou PR com os anexos, ADR-0036 §7).

O registro guarda também a **base validada**: o hash de cada artefato que a
validação cobriu (texto da história, cada cenário, regras de negócio, telas,
componentes do design system, fluxos e schemas de contrato). Quando um deles muda,
o registro fica "a revalidar"; `revalidar` registra o que mudou, o que foi
reexecutado e o que não teve impacto, e fecha a nova base. Nada é apagado.

Uso (a partir da raiz do repositório; só biblioteca padrão, Python 3.9+):

    python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-CONVITE-001 [--componentes and,ios]
    python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RNF-DESEMP-001
    python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py revalidar RF-IDF-CONVITE-001 --execucao E3 \\
        [--reexecutados C01,C05|todos] [--sem-impacto "C02: só muda a cor do botão; C03: ..."]
    python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py impacto [<modulo>|todos]
    python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py verificar [<modulo>|todos] [--estrito]
    python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py indice [<modulo>|todos]

`verificar` sai com código 1 se houver erro (pode virar passo do `ci-docs`); com
`--estrito` (portão G3, release), registro a revalidar também é erro.
`--estrito-no-pr <base>` (CI e `gate` do PR, DEC-933), só é erro o registro a revalidar dos RFs que o PR muda:
seção da história, linha de regra de negócio que cita o RF ou o próprio registro. Os outros continuam aviso.
`indice` gera o README de cada módulo em `validacoes/`, que fica fora do git (DEC-1360): com `gerar_indices.py`,
de `07-devops/ci-cd/_ferramentas`, todos os índices do repositório saem de uma vez.

Os RFs, histórias, cenários, telas, componentes e fluxos são lidos pelo mesmo
coletor das revisões (`10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py`),
com o mesmo hash (sem front matter e sem o nome da pasta de etapa: mover um design
de `2-em-revisao` para `3-aprovado` não invalida a validação; mudar o conteúdo sim).
"""
from __future__ import annotations

import argparse
import datetime as dt
import importlib.util
import os
import re
import subprocess
import sys

PASTA_VAL = "06-qualidade/validacoes"
MATRIZ = "06-qualidade/rastreabilidade/README.md"
RNF_DIR = "02-requisitos-nao-funcionais"
CONTRATOS_DIR = "codigo/contratos"
REVISAO_PY = "10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py"

# Status de teste (mesma escala da matriz; 06-qualidade/README.md, regra 2)
STATUS = ["não iniciado", "em andamento", "automatizado", "verificado em dev", "verificado em prod", "regrediu"]
STATUS_PROVADOS = ("automatizado", "verificado em dev", "verificado em prod")
RESULTADOS_OK = ("passou",)
ONDE_VALIDOS = ("CI", "Local", "dev", "prod")
# Abreviações da matriz de rastreabilidade ("Como ler e manter") -> nome do componente
COMPONENTES = {"and": "app-android", "ios": "app-ios", "web": "web-app", "admin": "web-admin-app",
               "land": "landing-page", "agente": "api-agente", "mcp-mem": "mcp-membros", "mcp": "mcp-backoffice", "id-fam": "servico-identidade-familia",
               "ali": "servico-alimentacao", "sau": "servico-saude", "bko": "servico-backoffice",
               "tar": "servico-tarefas-e-calendario", "notif": "servico-notificacoes"}
# Pacotes só do web; mudar outro pacote (serviços, tokens) alcança componentes que o caminho não diz
PACOTES_WEB = {"ui-web": {"web", "admin", "land"}, **{f"web-{n}": {"web", "admin", "land"} for n in (
    "auth", "config", "consent", "navigation", "networking", "onboarding", "runtime", "telemetry")}}
COMPONENTES_UI = {"and", "ios", "web", "admin", "land", "apps"}
# Ordem dos tipos na base validada e alcance de uma mudança em cada um
TIPOS_BASE = ["RF", "Cenário", "RN", "Contrato", "Tela", "Componente", "Fluxo", "RNF"]
ALCANCE = {
    "RF": "todos", "RN": "todos", "Contrato": "todos", "RNF": "todos",
    "Cenário": "o critério do cenário",
    "Tela": "critérios de interface", "Componente": "critérios de interface", "Fluxo": "critérios de interface",
}
SEM_VALIDACAO = "—"

_spec = importlib.util.spec_from_file_location(
    "codigo_do_pr", os.path.join(os.path.dirname(os.path.abspath(__file__)), "codigo_do_pr.py"))
codigo_do_pr = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(codigo_do_pr)

R = ""
rr = None  # módulo revisao_requisitos


def raiz() -> str:
    out = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True, check=True)
    return out.stdout.strip()


def carregar_revisao():
    spec = importlib.util.spec_from_file_location("revisao_requisitos", os.path.join(R, REVISAO_PY))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.R = R
    return mod


def hoje() -> str:
    return dt.date.today().isoformat()


def escrever(p: str, txt: str) -> None:
    caminho = os.path.join(R, p)
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    with open(caminho, "w", encoding="utf-8") as f:
        f.write(txt)


def num_exec(eid: str) -> int:
    m = re.match(r"^E(\d+)$", (eid or "").strip())
    return int(m.group(1)) if m else -1


# ------------------------------------------------------------------ requisitos

CENARIO = re.compile(r"^\s*(?:Cen[áa]rio|Esquema do [Cc]en[áa]rio|Scenario(?: Outline)?):\s*(.+?)\s*$", re.M)


def blocos_gherkin(historia: str) -> list[str]:
    return re.findall(r"```gherkin\n(.*?)```", historia, re.S)


def cenarios_texto(historia: str) -> list[tuple[str, str]]:
    """[(título, texto do cenário)] na ordem da história."""
    out: list[tuple[str, str]] = []
    for b in blocos_gherkin(historia) or [historia]:
        ms = list(CENARIO.finditer(b))
        for i, m in enumerate(ms):
            fim = ms[i + 1].start() if i + 1 < len(ms) else len(b)
            out.append((m.group(1), b[m.start():fim]))
    return out


def cenarios(historia: str) -> list[str]:
    return [t for t, _ in cenarios_texto(historia)]


def normalizar_titulo(t: str) -> str:
    t = re.sub(r"^C\d{2,}\s+", "", t.strip())
    return re.sub(r"\s+", " ", t).strip().lower()


_INV: dict = {}


def inventario(mod: str) -> dict:
    if mod not in _INV:
        _INV[mod] = rr.coletar(mod)
    return _INV[mod]


def localizar_rf(rid: str) -> tuple[str, dict]:
    sigla = rid.split("-")[1]
    mod = rr.resolver_modulo(sigla)
    inv = inventario(mod)
    rf = inv["itens"].get(f"RF:{rid}")
    if not rf:
        sys.exit(f"{rid} não está na tabela de RFs de nenhuma capacidade de {mod}.")
    return mod, rf


def ancora_github(historia: str) -> str:
    m = re.match(r"###\s+(.+)", historia)
    if not m:
        return ""
    t = m.group(1).strip().lower()
    t = re.sub(r"[^\w\- ]", "", t)
    return t.replace(" ", "-")


def localizar_rnf(rid: str) -> tuple[str, list[str]]:
    for base, _, arqs in os.walk(os.path.join(R, RNF_DIR)):
        for a in arqs:
            if not a.endswith(".md"):
                continue
            p = os.path.relpath(os.path.join(base, a), R)
            for cab, linhas, _ in rr.tabelas(rr.ler(p)):
                for c in linhas:
                    if c and c[0] == rid:
                        return p, c
    sys.exit(f"{rid} não encontrado em {RNF_DIR}.")


_SCHEMAS: dict = {}


def schemas() -> dict[str, list[str]]:
    """Nome do contrato (sem prefixo) -> caminhos dos JSON Schema em codigo/contratos."""
    if not _SCHEMAS:
        _SCHEMAS["_"] = {}
        for d, dirs, arqs in os.walk(os.path.join(R, CONTRATOS_DIR)):
            dirs[:] = [x for x in dirs if x not in ("node_modules", "src", "dist")]
            for a in arqs:
                m = re.match(r"^(\w+)\.v\d+\.json$", a)
                if m:
                    _SCHEMAS["_"].setdefault(m.group(1), []).append(os.path.relpath(os.path.join(d, a), R))
    return _SCHEMAS["_"]


def base_atual(rid: str) -> dict[tuple[str, str], str]:
    """Artefatos que a validação de um requisito cobre -> hash do conteúdo atual."""
    base: dict[tuple[str, str], str] = {}
    if rid.startswith("RNF-"):
        _, c = localizar_rnf(rid)
        base[("RNF", rid)] = rr.hash_de(" | ".join(c))
        return base
    mod, rf = localizar_rf(rid)
    inv = inventario(mod)
    itens = inv["itens"]
    sem_cenarios = re.sub(r"```gherkin\n.*?```", "", rf["historia"], flags=re.S)
    base[("RF", rid)] = rr.hash_de(f"{rid}|{rf['titulo']}", sem_cenarios)
    for titulo, texto in cenarios_texto(rf["historia"]):
        base[("Cenário", titulo)] = rr.hash_de(texto)
    for rn in rf.get("regras", []):
        base[("RN", rn["id"])] = rr.hash_de(rn["texto"])
    linha = (inv.get("matriz") or {}).get(rid) or {}
    for nome in sorted(set(re.findall(r"\b(?:CMD|QRY|EVT)-(\w+)", linha.get("contratos", "")))):
        for p in schemas().get(nome, []):
            base[("Contrato", p)] = rr.hash_de(rr.ler(p))
    comps = set()
    for k, it in itens.items():
        if it.get("tipo") == "TELA" and rid in it.get("rfs", []):
            base[("Tela", it["id"])] = it["hash"]
            comps.update(it.get("componentes", []))
        elif it.get("tipo") == "FLUXO" and rid in it.get("rfs", []):
            base[("Fluxo", it["id"])] = it["hash"]
    for c in sorted(comps):
        it = itens.get(f"COMP:{c}")
        if it:
            base[("Componente", c)] = it["hash"]
    return base


def ordenar_base(chaves):
    """Agrupa por tipo e mantém a ordem de chegada dentro do tipo (cenários na ordem da história)."""
    lista = list(dict.fromkeys(chaves))
    return sorted(lista, key=lambda k: TIPOS_BASE.index(k[0]) if k[0] in TIPOS_BASE else 99)


# ------------------------------------------------------------------ registros

def caminho_registro_rf(mod: str, cap: str, rid: str) -> str:
    return f"{PASTA_VAL}/{mod}/{cap}/{rid}.md"


# Camada do teste (estratégia de testes §2.9, DEC-261): a coluna "Nível" do registro começa pelo nome da camada
# (`unitário`, `mockado`, `screenshot`, `E2E`), com o detalhe entre parênteses. Registros antigos usam outros nomes;
# eles são lidos pelas palavras que descrevem o teste.
_NIVEL_E2E = re.compile(r"\be2e\b|maestro|playwright|ponta a ponta", re.I)
_NIVEL_SCREENSHOT = re.compile(r"screenshot|captura|snapshot|roborazzi", re.I)
_NIVEL_MOCKADO = re.compile(r"mockad|\bui\b|jsdom|robolectric|compose ui|testing library|\bcomponente\b|integra[çc][ãa]o|\bhttp\b|inject|"
                            r"instrumentad|viewinspector|xcuitest|espresso", re.I)
_NIVEL_UNITARIO = re.compile(r"unit[áa]rio|unidade|\bmodelo\b|s[íi]ntese", re.I)


def camada_do_nivel(nivel: str) -> str:
    """`unitário`, `mockado`, `screenshot`, `e2e` ou "" (não dá para dizer: `manual`, vazio)."""
    n = (nivel or "").strip().lower()
    for c in ("unitário", "mockado", "screenshot", "e2e"):
        if n.startswith(c) or (c == "unitário" and n.startswith("unitario")):
            return c
    for c, rx in (("e2e", _NIVEL_E2E), ("screenshot", _NIVEL_SCREENSHOT), ("mockado", _NIVEL_MOCKADO), ("unitário", _NIVEL_UNITARIO)):
        if rx.search(n):
            return c
    return ""


def ler_registro(p: str) -> dict:
    txt = rr.ler(p)
    fm, corpo = rr.separar_fm(txt)
    crit, execs, base, revs = [], {}, {}, []
    for cab, linhas, _ in rr.tabelas(corpo):
        h = [x.strip().lower() for x in cab]
        if not h:
            continue
        idx = {k: i for i, k in enumerate(h)}

        def g(c, k):
            return c[idx[k]].strip() if k in idx and idx[k] < len(c) else ""

        if h[0] == "critério":
            for c in linhas:
                if c and c[0]:
                    crit.append({"criterio": c[0], "componente": g(c, "componente"), "nivel": g(c, "nível"),
                                 "teste": g(c, "teste"), "onde": g(c, "onde roda"), "execucao": g(c, "execução"),
                                 "resultado": g(c, "resultado")})
        elif h[0] == "execução":
            for c in linhas:
                if c and re.match(r"^E\d+$", c[0]):
                    execs[c[0]] = {"id": c[0], "data": g(c, "data"), "sha": g(c, "sha").strip("`"),
                                   "onde": g(c, "onde"), "resultado": g(c, "resultado"),
                                   "evidencia": g(c, "registro e evidência")}
        elif h[0] == "tipo" and "hash" in idx:
            for c in linhas:
                if c and c[0]:
                    base[(c[0], g(c, "artefato").strip("`"))] = {"hash": g(c, "hash").strip("`"),
                                                                  "validado": g(c, "validado por"),
                                                                  "falta": separar_componentes(g(c, "falta revalidar"))}
        elif h[0] == "rodada":
            for c in linhas:
                if c and re.match(r"^V\d+$", c[0]):
                    revs.append(c[0])
    return {"caminho": p, "txt": txt, "fm": fm, "criterios": crit, "execucoes": execs, "base": base,
            "revalidacoes": revs}


def nao_se_aplica(linha: dict) -> bool:
    """`N/A — motivo` dispensa o teste, menos quando o resultado é `pendente`: aí o teste ainda falta."""
    return linha["teste"].strip("` ").upper().startswith("N/A") and not linha["resultado"].strip().lower().startswith("pendente")


def criterio_coberto(linha: dict) -> bool:
    return bool(linha["teste"].strip("` ")) and (linha["resultado"].lower().startswith(RESULTADOS_OK) or nao_se_aplica(linha))


def separar_componentes(txt: str) -> set[str]:
    """`and, ios` → {"and", "ios"}; `apps` é web, Android e iOS."""
    out = {x for x in re.split(r"[,\s]+", (txt or "").lower()) if x and x != SEM_VALIDACAO}
    return (out - {"apps"}) | ({"and", "ios", "web"} if "apps" in out else set())


def componentes_do_artefato(reg: dict, tipo: str) -> set[str]:
    """Componentes do registro que uma mudança nesse artefato alcança: tela, componente e fluxo só valem para interface."""
    todos = {x for c in reg["criterios"] for x in separar_componentes(c["componente"])}
    return (todos & COMPONENTES_UI or todos) if ALCANCE.get(tipo) == "critérios de interface" else todos


def registros_do_modulo(mod: str) -> list[str]:
    base = os.path.join(R, PASTA_VAL, mod)
    out = []
    for d, _, arqs in os.walk(base):
        for a in arqs:
            if re.match(r"^RN?F-.+\.md$", a):
                out.append(os.path.relpath(os.path.join(d, a), R))
    return sorted(out)


def modulos() -> list[str]:
    return rr.listar_dirs(rr.PASTA_RF)


def base_fechada(reg: dict) -> bool:
    return bool(reg["base"]) and all(v["validado"] not in ("", SEM_VALIDACAO) for v in reg["base"].values())


def diferencas(reg: dict, atual: dict) -> list[dict]:
    """Artefatos alterados, novos ou retirados desde a base validada, com os componentes que faltam revalidar (ADR-0081).

    `mudanca` é `pendente` quando o hash já é o atual, mas só parte dos componentes revalidou.
    """
    out = []
    for k in ordenar_base(list(atual) + [k for k in reg["base"] if k not in atual]):
        antes = reg["base"].get(k, {}).get("hash")
        depois = atual.get(k)
        if antes == depois:
            falta = reg["base"].get(k, {}).get("falta") or set()
            if falta:
                out.append({"tipo": k[0], "artefato": k[1], "antes": antes, "depois": depois, "mudanca": "pendente",
                            "componentes": sorted(falta)})
            continue
        mudanca = "novo" if antes is None else ("retirado" if depois is None else "alterado")
        out.append({"tipo": k[0], "artefato": k[1], "antes": antes or "", "depois": depois or "", "mudanca": mudanca,
                    "componentes": sorted(componentes_do_artefato(reg, k[0]))})
    return out


def criterios_impactados(reg: dict, difs: list[dict]) -> tuple[set[str], list[str]]:
    """(códigos dos critérios a reexecutar ou justificar, títulos de cenários retirados)."""
    crit = reg["criterios"]
    codigo = {normalizar_titulo(c["criterio"]): c["criterio"].split()[0] for c in crit}
    todos = {c["criterio"].split()[0] for c in crit}
    ui = {c["criterio"].split()[0] for c in crit
          if set(re.split(r"[,\s]+", c["componente"].lower())) & COMPONENTES_UI}
    alvo: set[str] = set()
    retirados: list[str] = []
    for d in difs:
        if d["tipo"] == "Cenário":
            if d["mudanca"] == "retirado":
                retirados.append(d["artefato"])
            elif normalizar_titulo(d["artefato"]) in codigo:
                alvo.add(codigo[normalizar_titulo(d["artefato"])])
        elif ALCANCE.get(d["tipo"]) == "critérios de interface":
            alvo |= ui or todos
        else:
            alvo |= todos
    ret_cod = {codigo[normalizar_titulo(t)] for t in retirados if normalizar_titulo(t) in codigo}
    return alvo - ret_cod, retirados


def tabela_base(atual: dict, antiga: dict, validado_por: str | None, mudou: set, falta: dict | None = None) -> str:
    """`falta`: componentes que ainda não revalidaram cada artefato; a coluna só aparece quando há algum."""
    falta = {k: v for k, v in (falta or {}).items() if v}
    linhas = ["| Tipo | Artefato | Hash | Validado por |" + (" Falta revalidar |" if falta else ""),
              "|---|---|---|---|" + ("---|" if falta else "")]
    for k in ordenar_base(atual):
        if validado_por and (k in mudou or k not in antiga):
            v = validado_por
        else:
            v = antiga.get(k, {}).get("validado") or validado_por or SEM_VALIDACAO
        linhas.append(f"| {k[0]} | `{k[1]}` | `{atual[k]}` | {v} |"
                      + (f" {', '.join(sorted(falta.get(k, ()))) or SEM_VALIDACAO} |" if falta else ""))
    return "\n".join(linhas)


def substituir_tabela_da_secao(txt: str, titulo_regex: str, nova: str) -> str:
    m = re.search(r"^##\s+" + titulo_regex + r".*$", txt, re.M)
    if not m:
        sys.exit(f"Seção '{titulo_regex}' não encontrada no registro.")
    fim_sec = re.search(r"^##\s", txt[m.end():], re.M)
    fim = m.end() + (fim_sec.start() if fim_sec else len(txt) - m.end())
    sec = txt[m.end():fim]
    t = re.search(r"(^\|.*\|[ \t]*\n)+", sec, re.M)
    if not t:
        sys.exit(f"Tabela da seção '{titulo_regex}' não encontrada.")
    nova_sec = sec[:t.start()] + nova + "\n" + sec[t.end():]
    return txt[:m.end()] + nova_sec + txt[fim:]


def acrescentar_linhas(txt: str, titulo_regex: str, linhas: list[str]) -> str:
    m = re.search(r"^##\s+" + titulo_regex + r".*$", txt, re.M)
    if not m:
        sys.exit(f"Seção '{titulo_regex}' não encontrada no registro.")
    fim_sec = re.search(r"^##\s", txt[m.end():], re.M)
    fim = m.end() + (fim_sec.start() if fim_sec else len(txt) - m.end())
    sec = txt[m.end():fim]
    tabs = list(re.finditer(r"(^\|.*\|[ \t]*\n)+", sec, re.M))
    if not tabs:
        sys.exit(f"Tabela da seção '{titulo_regex}' não encontrada.")
    t = tabs[0]
    nova_sec = sec[:t.end()] + "".join(l + "\n" for l in linhas) + sec[t.end():]
    return txt[:m.end()] + nova_sec + txt[fim:]


# ------------------------------------------------------------------ modelos

MODELO_RF = """---
id: VAL-{rid}
status: rascunho
deriva_de: [{hist}]
afeta: [{afeta}]
rf: {rid}
status_teste: em andamento   # {status_lista}
atualizado: {hoje}
---

# Validação — {rid} {titulo}

Requisito: [{rid}]({link_hist}) · capacidade `{cap}` · matriz: [{rid}]({link_matriz}).
Formato e regras: [`06-qualidade/validacoes`]({link_readme}).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança]({link_readme}#revisitar-a-validação-quando-algo-muda)).

{tabela_base}

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `{rid}` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
{linhas}

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
"""

MODELO_RNF = """---
id: VAL-{rid}
status: rascunho
deriva_de: [{fonte}]
afeta: []
rnf: {rid}
status_teste: em andamento   # {status_lista}
atualizado: {hoje}
---

# Validação — {rid} {titulo}

Requisito: [{rid}]({link_fonte}). Formato e regras: [`06-qualidade/validacoes`](../README.md).

## 0. Base validada

{tabela_base}

## 1. Critérios de aceite → testes

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Meta: {meta} |  |  |  |  |  |  |

## 2. Execuções

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|

## 4. Revalidações

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
"""


# ------------------------------------------------------------------ comandos

def cmd_novo(a) -> None:
    rid = a.requisito.strip().upper()
    status_lista = " | ".join(STATUS)
    atual = base_atual(rid)
    tb = tabela_base(atual, {}, None, set())
    if rid.startswith("RNF-"):
        fonte, c = localizar_rnf(rid)
        p = f"{PASTA_VAL}/rnf/{rid}.md"
        meta = c[3] if len(c) > 3 else ""
        txt = MODELO_RNF.format(rid=rid, fonte=fonte, status_lista=status_lista, hoje=hoje(), tabela_base=tb,
                                titulo=c[1] if len(c) > 1 else "", meta=meta.replace("|", "/"),
                                link_fonte=rr.rel_link(fonte, f"{PASTA_VAL}/rnf"))
    else:
        mod, rf = localizar_rf(rid)
        cap = rf["capacidade"]
        p = caminho_registro_rf(mod, cap, rid)
        saida = os.path.dirname(p)
        hist_dir = f"{rr.PASTA_RF}/{mod}/capacidades/{cap}/historias-de-usuario"
        hist = f"{hist_dir}/README.md"
        cens = cenarios(rf["historia"])
        if not cens:
            print(f"Aviso: {rid} não tem cenário Gherkin; o critério fica a preencher.", file=sys.stderr)
            cens = ["(sem cenário Gherkin na história)"]
        comps = [x.strip() for x in (a.componentes or "").split(",") if x.strip()]
        comp = ", ".join(comps)
        linhas = "\n".join(f"| C{i:02d} {t} | {comp} |  |  |  |  |  |" for i, t in enumerate(cens, 1))
        afeta = ", ".join(COMPONENTES.get(x, x) for x in comps)
        ancora = ancora_github(rf["historia"]) or rid.lower()
        txt = MODELO_RF.format(rid=rid, titulo=rf["titulo"], cap=cap, hist=hist_dir, afeta=afeta, hoje=hoje(),
                               status_lista=status_lista, tabela_base=tb, linhas=linhas,
                               link_hist=rr.rel_link(hist, saida) + "#" + ancora,
                               link_matriz=rr.rel_link(MATRIZ, saida),
                               link_readme=rr.rel_link(f"{PASTA_VAL}/README.md", saida))
    if os.path.exists(os.path.join(R, p)) and not a.forcar:
        sys.exit(f"Já existe: {p} (use --forcar para sobrescrever).")
    escrever(p, txt)
    print(p)


def caminho_por_id(rid: str) -> str:
    if rid.startswith("RNF-"):
        return f"{PASTA_VAL}/rnf/{rid}.md"
    mod, rf = localizar_rf(rid)
    return caminho_registro_rf(mod, rf["capacidade"], rid)


def descrever_dif(d: dict) -> str:
    if d["mudanca"] == "pendente":
        return f"{d['tipo']} `{d['artefato']}` falta em {', '.join(d['componentes'])}"
    if d["mudanca"] == "alterado":
        return f"{d['tipo']} `{d['artefato']}` {d['antes'][:8]}→{d['depois'][:8]}"
    return f"{d['tipo']} `{d['artefato']}` {d['mudanca']}"


def descrever_falta(d: dict) -> str:
    """Como `descrever_dif`, sempre com os componentes que faltam: é o que o aviso da DEC-2661 precisa dizer."""
    txt = descrever_dif(d)
    return txt if d["mudanca"] == "pendente" else f"{txt} falta em {', '.join(d['componentes'])}"


def cmd_revalidar(a) -> None:
    rid = a.requisito.strip().upper()
    p = caminho_por_id(rid)
    reg = ler_registro(p)
    if not reg["txt"]:
        sys.exit(f"Sem registro: {p} (crie com `novo`).")
    ex = a.execucao.strip()
    if ex not in reg["execucoes"]:
        sys.exit(f"{ex} não está na tabela de execuções de {p}.")
    atual = base_atual(rid)
    inicial = not base_fechada(reg)
    difs = diferencas(reg, atual)
    if not inicial and not difs:
        sys.exit("Nada mudou desde a base validada: não há o que revalidar.")
    crit = reg["criterios"]
    so = separar_componentes(a.componentes)
    if so:
        if inicial:
            sys.exit("A validação inicial fecha a base de todos os componentes: rode sem --componentes.")
        fora = sorted(so - {x for c in crit for x in separar_componentes(c["componente"])})
        if fora:
            sys.exit(f"Componente sem linha na tabela 1 do registro: {', '.join(fora)}.")
        if not any(so & set(d["componentes"]) for d in difs):
            sys.exit(f"Nada a revalidar em {', '.join(sorted(so))}.")
    por_codigo = {c["criterio"].split()[0]: c for c in crit}
    reexec = set(por_codigo) if a.reexecutados.strip().lower() == "todos" else \
        {x.strip().upper() for x in a.reexecutados.split(",") if x.strip()}
    sem = {}
    for parte in [x for x in re.split(r";\s*", a.sem_impacto) if x.strip()]:
        m = re.match(r"^\s*(C\d{2,})\s*:\s*(.+)$", parte)
        if not m:
            sys.exit(f"--sem-impacto: use 'C02: motivo; C03: motivo' (recebido: {parte!r}).")
        sem[m.group(1).upper()] = m.group(2).strip()
    problemas = []
    if inicial:
        alvo = set(por_codigo)
        retirados: list[str] = []
        reexec = reexec or alvo
    else:
        alvo, retirados = criterios_impactados(reg, difs)
    if so:   # só os critérios com linha nos componentes pedidos, afetados por um artefato que falta neles
        alvo, _ = criterios_impactados(reg, [d for d in difs if so & set(d["componentes"])])
        alvo &= {c["criterio"].split()[0] for c in crit if so & separar_componentes(c["componente"])}
    for cod in sorted(alvo):
        if cod in sem:
            continue
        if cod not in reexec:
            problemas.append(f"{cod} foi afetado: inclua em --reexecutados ou em --sem-impacto com motivo")
            continue
        if cod not in por_codigo:
            problemas.append(f"{cod} não existe na tabela de critérios")
            continue
        linhas_cod = [c for c in crit if c["criterio"].split()[0] == cod and so & separar_componentes(c["componente"])] if so \
            else [por_codigo[cod]]
        for c in linhas_cod:
            if c["teste"].strip("` ").upper().startswith("N/A"):
                continue
            minimo = 0 if inicial else num_exec(ex)
            if c["execucao"] not in reg["execucoes"] or num_exec(c["execucao"]) < minimo \
                    or not c["resultado"].lower().startswith(RESULTADOS_OK):
                alvo_txt = "uma execução registrada" if inicial else f"Execução {ex} (ou posterior)"
                problemas.append(f"{cod}{' em ' + c['componente'] if so else ''} precisa de {alvo_txt} com resultado 'passou' na tabela 1")
    tit_reg = {normalizar_titulo(c["criterio"]) for c in crit}
    for d in difs:
        if d["tipo"] == "Cenário" and d["mudanca"] == "novo" and normalizar_titulo(d["artefato"]) not in tit_reg:
            problemas.append(f"cenário novo sem critério na tabela 1: '{d['artefato']}'")
    if problemas:
        sys.exit("Revalidação recusada:\n  - " + "\n  - ".join(problemas))

    rodada = f"V{len(reg['revalidacoes']) + 1}"
    txt = reg["txt"]
    # critérios retirados: saem da tabela 1 e vão para a 5
    linhas_ret = []
    for t in retirados:
        c = next((c for c in crit if normalizar_titulo(c["criterio"]) == normalizar_titulo(t)), None)
        if not c:
            continue
        linhas_ret.append(f"| {c['criterio']} | {hoje()} | {rodada} | {c['execucao'] or '—'} | {c['resultado'] or '—'} |")
        # every component's row of the criterion leaves table 1 (one per platform), never rows of other sections
        ini = re.search(r"^## 1\.", txt, re.M)
        fim = re.search(r"^## 2\.", txt, re.M)
        if ini and fim:
            sec = re.sub(r"^\|\s*" + re.escape(c["criterio"]) + r"\s*\|.*\n", "", txt[ini.start():fim.start()], flags=re.M)
            txt = txt[:ini.start()] + sec + txt[fim.start():]
    if linhas_ret:
        txt = acrescentar_linhas(txt, r"5\.", linhas_ret)
    mudou = {(d["tipo"], d["artefato"]) for d in difs if not so or so & set(d["componentes"])}
    falta: dict[tuple, set] = {}
    for d in difs if so else []:
        if d["mudanca"] == "retirado" and d["tipo"] == "Cenário":
            continue   # o critério sai do registro: ninguém mais o deve
        # O artefato retirado não tem mais linha na base: o que falta nos outros componentes fica na linha do requisito.
        k = (rid.split("-")[0], rid) if d["mudanca"] == "retirado" else (d["tipo"], d["artefato"])
        falta[k] = falta.get(k, set()) | (set(d["componentes"]) - so)
    txt = substituir_tabela_da_secao(txt, r"0\.", tabela_base(atual, reg["base"], ex, mudou if not inicial else set(atual), falta))
    alterados = "validação inicial" if inicial else "; ".join(descrever_dif(d) for d in difs)
    if so:
        alterados = f"só {', '.join(sorted(so))}: {alterados}"
    reex_txt = ", ".join(sorted(x for x in alvo if x not in sem)) or "—"
    sem_txt = "; ".join(f"{k}: {v}" for k, v in sorted(sem.items())) or "—"
    txt = acrescentar_linhas(txt, r"4\.", [f"| {rodada} | {hoje()} | {alterados} | {reex_txt} | {sem_txt} | {ex} |"])
    txt = re.sub(r"^atualizado:.*$", f"atualizado: {hoje()}", txt, count=1, flags=re.M)
    escrever(p, txt)
    print(f"{p}: rodada {rodada} registrada; base validada por {ex}."
          + (f" Ainda a revalidar em {', '.join(sorted(set().union(*falta.values())))}." if any(falta.values()) else ""))


def checar_registro(p: str, estrito: bool = False, do_pr: set[str] | None = None) -> tuple[list[str], list[str], dict]:
    """Devolve (erros, avisos, resumo). Com `do_pr`, o estrito só cobra esses componentes (DEC-2661)."""
    erros: list[str] = []
    avisos: list[str] = []
    reg = ler_registro(p)
    fm = reg["fm"]
    st = fm.get("status_teste", "").strip()
    if st not in STATUS:
        erros.append(f"status_teste inválido: '{st}' (use: {', '.join(STATUS)})")
    rid = fm.get("rf") or fm.get("rnf") or os.path.basename(p)[:-3]
    if os.path.basename(p)[:-3] != rid:
        erros.append(f"nome do arquivo não bate com o requisito ({rid})")
    crit = reg["criterios"]
    execs = reg["execucoes"]

    if fm.get("rf"):
        mod, rf = localizar_rf(rid)
        esperado = caminho_registro_rf(mod, rf["capacidade"], rid)
        if p != esperado:
            erros.append(f"lugar errado; deveria estar em {esperado}")
        cens = cenarios(rf["historia"])
        tit_reg = {normalizar_titulo(c["criterio"]) for c in crit}
        tit_hist = {normalizar_titulo(t) for t in cens}
        for t in cens:
            if normalizar_titulo(t) not in tit_reg:
                erros.append(f"cenário sem critério no registro: '{t}'")
        for c in crit:
            if normalizar_titulo(c["criterio"]) not in tit_hist:
                avisos.append(f"critério que não existe mais na história: '{c['criterio']}' (revalidar o retira)")

    # base validada
    difs: list[dict] = []
    if not reg["base"]:
        erros.append("sem a seção '0. Base validada' (recrie com `novo --forcar` e copie as tabelas)")
    else:
        fechada = base_fechada(reg)
        if st in STATUS_PROVADOS and not fechada:
            erros.append(f"status_teste '{st}' com base não fechada: rode `revalidar {rid} --execucao E<n>`")
        if fechada:
            difs = diferencas(reg, base_atual(rid))
            dele, outros = separar_do_pr(reg, difs, do_pr)
            for ds, destino, descrever, nota in ((dele, erros if estrito else avisos, descrever_dif, ""),
                                                 (outros, avisos, descrever_falta, " (falta só em componentes que este PR não muda, DEC-2661)")):
                if ds:
                    alvo, ret = criterios_impactados(reg, ds)
                    destino.append("a revalidar: " + "; ".join(map(descrever, ds))
                                   + f" → critérios {', '.join(sorted(alvo)) or '—'}" + (f"; retirar {len(ret)}" if ret else "") + nota)

    cobertos = 0
    for c in crit:
        rot = c["criterio"][:50]
        t = c["teste"].strip("` ")
        if not t:
            if st in STATUS_PROVADOS:
                erros.append(f"{rot}: sem teste com status_teste '{st}'")
            continue
        if t.upper().startswith("N/A"):
            if re.match(r"^N/A\s*(?:[—-]\s*)?$", t, re.I):
                erros.append(f"{rot}: N/A sem motivo (use 'N/A — motivo')")
            elif nao_se_aplica(c):
                cobertos += 1
            continue
        if not camada_do_nivel(c["nivel"]):
            avisos.append(f"{rot}: nível '{c['nivel'] or 'vazio'}' não diz a camada (comece por unitário, mockado, screenshot ou E2E)")
        caminho = t.split("::")[0].split("#")[0].strip()
        if not os.path.isfile(os.path.join(R, caminho)):
            erros.append(f"{rot}: teste não encontrado: {caminho}")
        elif rid not in rr.ler(caminho):
            avisos.append(f"{rot}: o teste {caminho} não cita {rid}")
        if c["onde"] and c["onde"].split()[0] not in ONDE_VALIDOS:
            erros.append(f"{rot}: 'Onde roda' deve começar por {', '.join(ONDE_VALIDOS)}")
        ex = c["execucao"].strip()
        if ex and ex not in execs:
            erros.append(f"{rot}: execução {ex} não está na tabela de execuções")
        if c["resultado"].lower().startswith(RESULTADOS_OK) and ex in execs:
            cobertos += 1
    for e in execs.values():
        if not re.match(r"^[0-9a-f]{7,40}$", e["sha"]):
            erros.append(f"{e['id']}: SHA ausente ou inválido")
        if not e["evidencia"]:
            erros.append(f"{e['id']}: sem registro/evidência (run da CI ou PR)")
        if e["onde"].startswith("Local") and "PR" not in e["evidencia"] and "/pull/" not in e["evidencia"]:
            erros.append(f"{e['id']}: execução local precisa apontar o PR com os anexos (ADR-0036 §7)")
    total = len(crit)
    if st in STATUS_PROVADOS and cobertos < total:
        erros.append(f"status_teste '{st}' exige todos os critérios cobertos e passando ({cobertos}/{total})")
    ultima = max(execs.values(), key=lambda e: num_exec(e["id"]), default=None)
    resumo = {"rid": rid, "status": st, "cobertos": cobertos, "total": total, "revalidar": difs,
              "ultima": ultima, "caminho": p, "capacidade": os.path.basename(os.path.dirname(p))}
    return erros, avisos, resumo


def alvo_modulos(arg: str) -> list[str]:
    if not arg or arg == "todos":
        return modulos()
    return [rr.resolver_modulo(arg)]


def todos_registros(arg: str) -> list[str]:
    regs = []
    for mod in alvo_modulos(arg):
        regs += registros_do_modulo(mod)
    if not arg or arg == "todos":
        regs += registros_do_modulo("rnf")
    return regs


RF_ID_RE = re.compile(r"RF-[A-Z]+-[A-Z0-9]+-\d{3}")
HEADING_RF = re.compile(r"^#{1,4} .*?(RF-[A-Z]+-[A-Z0-9]+-\d{3})")


def rf_da_linha(linhas: list[str], n: int) -> str | None:
    """RF da seção da história em que a linha `n` (1-based) está: o último título até ela, se for de RF."""
    for i in range(min(n, len(linhas)) - 1, -1, -1):
        if re.match(r"^#{1,4} ", linhas[i]):
            m = HEADING_RF.match(linhas[i])
            return m.group(1) if m else None
    return None


def rfs_mudados(base: str) -> set[str]:
    """RFs que o PR muda desde o merge-base com `base` (DEC-933): linhas da seção do RF na história,
    linhas das regras de negócio que citam o RF e o registro de validação do RF."""
    git = lambda *a: subprocess.run(["git", "-C", R, *a], capture_output=True, text=True, check=True).stdout
    mb = git("merge-base", base, "HEAD").strip() or base
    diff = git("diff", "-U0", "--no-renames", mb, "--", rr.PASTA_RF, "06-qualidade/validacoes")
    out: set[str] = set()
    arq, linhas = "", []
    for l in diff.splitlines():
        if l.startswith("+++ "):
            arq = l[4:].removeprefix("b/").strip()
            linhas = []
            if "/historias-de-usuario/" in arq and os.path.exists(os.path.join(R, arq)):
                linhas = open(os.path.join(R, arq), encoding="utf-8").read().splitlines()
            m = re.fullmatch(r"06-qualidade/validacoes/.+/(RF-[A-Z]+-[A-Z0-9]+-\d{3})\.md", arq)
            if m:
                out.add(m.group(1))
        elif l.startswith("@@") and linhas:
            m = re.match(r"@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@", l)
            ini, qtd = int(m.group(1)), int(m.group(2) if m.group(2) is not None else 1)
            for n in range(max(ini, 1), max(ini, 1) + max(qtd, 1)):
                rid = rf_da_linha(linhas, n)
                if rid:
                    out.add(rid)
        elif l[:1] in "+-" and not l.startswith(("+++", "---")) and "/regras-de-negocio/" in arq:
            out |= set(RF_ID_RE.findall(l))
    return out


def componentes_do_pr(base: str) -> set[str] | None:
    """Componentes cujo código o PR muda desde o merge-base com `base` (DEC-2661); None quando não dá para saber
    (pacote usado por vários componentes). Só conta código escrito à mão: README e arquivo gerado não dizem em que
    componente o PR trabalha. Contrato também não: ele alcança todos, e o PR que só o muda deve tudo."""
    git = lambda *a: subprocess.run(["git", "-C", R, *a], capture_output=True, text=True, check=True).stdout
    mb = git("merge-base", base, "HEAD").strip() or base
    sigla = {nome: s for s, nome in COMPONENTES.items()}
    out: set[str] = set()
    for arq in git("diff", "--name-only", "--no-renames", mb).splitlines():
        if not codigo_do_pr.conta_no_portao(arq, set()) or codigo_do_pr.arquivo_gerado(R, arq, mb):
            continue
        if m := re.match(r"codigo/pacotes/([^/]+)/", arq):
            if m.group(1) not in PACOTES_WEB:
                return None
            out |= PACOTES_WEB[m.group(1)]
        elif m := re.match(r"codigo/(?:apps|servicos(?:/servicos-cqrs)?)/([^/]+)/", arq):
            out.add(sigla.get(m.group(1), m.group(1)))
        elif arq.startswith("codigo/infra/"):
            out.add("infra")
    return out


def separar_do_pr(reg: dict, difs: list[dict], do_pr: set[str] | None) -> tuple[list[dict], list[dict]]:
    """(o que o PR deve revalidar, o que fica para o PR dos outros componentes) (DEC-2661).

    Sem código de nenhum componente do registro no PR, tudo é dele: o PR só de documentos continua devendo tudo.
    """
    meus = (do_pr or set()) & {x for c in reg["criterios"] for x in separar_componentes(c["componente"])}
    if not meus:
        return difs, []
    return [d for d in difs if meus & set(d["componentes"])], [d for d in difs if not meus & set(d["componentes"])]


def a_revalidar(rid: str, do_pr: set[str] | None = None) -> tuple[str | None, str | None]:
    """O que mudou desde a base validada do RF, em (o que o PR deve, o que fica para os outros componentes).

    None sem registro, com a base aberta ou sem mudança.
    """
    try:
        mod, rf = localizar_rf(rid)
    except SystemExit:
        return None, None
    p = caminho_registro_rf(mod, rf["capacidade"], rid)
    if not os.path.exists(os.path.join(R, p)):
        return None, None
    reg = ler_registro(p)
    if not reg["base"] or not base_fechada(reg):
        return None, None
    difs = diferencas(reg, base_atual(rid))
    dele, outros = separar_do_pr(reg, difs, do_pr)
    return "; ".join(map(descrever_dif, dele)) or None, "; ".join(map(descrever_falta, outros)) or None


def cmd_verificar(a) -> None:
    n_err = 0
    regs = todos_registros(a.modulo)
    mudados = rfs_mudados(a.estrito_no_pr) if a.estrito_no_pr else set()
    do_pr = componentes_do_pr(a.estrito_no_pr) if a.estrito_no_pr and not a.estrito else None
    if a.estrito_no_pr:
        print(f"RFs que o PR muda (estrito, DEC-933): {', '.join(sorted(mudados)) or 'nenhum'}")
        if do_pr:
            print(f"Componentes que o PR muda (DEC-2661): {', '.join(sorted(do_pr))}")
    for p in regs:
        mudado = os.path.basename(p)[:-3] in mudados
        erros, avisos, r = checar_registro(p, a.estrito or mudado, do_pr if mudado else None)
        marca = "ERRO" if erros else ("aviso" if avisos else "ok")
        print(f"[{marca}] {p} — {r['status']} — {r['cobertos']}/{r['total']} critérios")
        for e in erros:
            print(f"    erro: {e}")
        for w in avisos:
            print(f"    aviso: {w}")
        n_err += len(erros)
    # RF marcado como implementado sem registro
    for mod in alvo_modulos(a.modulo):
        inv = inventario(mod)
        tem = {os.path.basename(p)[:-3] for p in registros_do_modulo(mod)}
        for rid in inv["rfs"]:
            st_doc = inv["itens"][f"RF:{rid}"]["status_doc"]
            if st_doc == "implementado" and rid not in tem:
                print(f"[ERRO] {rid}: status '{st_doc}' sem registro de validação")
                n_err += 1
    print(f"\n{len(regs)} registro(s), {n_err} erro(s).")
    sys.exit(1 if n_err else 0)


def cmd_impacto(a) -> None:
    """Lista, em Markdown, os registros cuja base validada mudou (para a descrição do PR)."""
    achou = 0
    for p in todos_registros(a.modulo):
        reg = ler_registro(p)
        if not base_fechada(reg):
            continue
        rid = reg["fm"].get("rf") or reg["fm"].get("rnf")
        difs = diferencas(reg, base_atual(rid))
        if not difs:
            continue
        achou += 1
        alvo, ret = criterios_impactados(reg, difs)
        print(f"- **{rid}** (`{reg['fm'].get('status_teste', '?')}`) — [{p}]({p})")
        for d in difs:
            print(f"  - {descrever_dif(d)} → {ALCANCE.get(d['tipo'], 'todos')}")
        print(f"  - Reexecutar ou justificar: {', '.join(sorted(alvo)) or '—'}" + (f"; retirar: {'; '.join(ret)}" if ret else ""))
    if not achou:
        print("Nenhum registro de validação afetado.")


def cmd_indice(a) -> None:
    for mod in alvo_modulos(a.modulo):
        inv = inventario(mod)
        resumos = {}
        for p in registros_do_modulo(mod):
            _, _, r = checar_registro(p)
            resumos[r["rid"]] = r
        linhas = []
        for cap in inv["caps"]:
            linhas.append(f"\n### `{cap}`\n")
            linhas.append("| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |")
            linhas.append("|---|---|---|---|---|---|")
            for rid in inv["itens"][f"CAP:{cap}"]["rfs"]:
                rf = inv["itens"][f"RF:{rid}"]
                r = resumos.get(rid)
                if not r:
                    linhas.append(f"| {rid} | {rf['titulo']} | não iniciado | — | — | — |")
                    continue
                u = r["ultima"]
                ult = f"{u['id']} {u['data']} `{u['sha'][:7]}` {u['onde']}: {u['resultado']}" if u else "—"
                st = r["status"] + (f" ⚠ revalidar ({len(r['revalidar'])} artefato(s))" if r["revalidar"] else "")
                rel = os.path.relpath(r["caminho"], f"{PASTA_VAL}/{mod}")
                linhas.append(f"| {rid} | {rf['titulo']} | {st} | {r['cobertos']}/{r['total']} | {ult} | [{rid}.md]({rel}) |")
        n = len(resumos)
        n_rev = sum(1 for r in resumos.values() if r["revalidar"])
        cabec = (
            "---\n"
            f"id: VAL-MOD-{inv['sigla']}\n"
            "status: rascunho\n"
            f"deriva_de: [{rr.PASTA_RF}/{mod}, {PASTA_VAL}/README.md]\n"
            f"afeta: [{MATRIZ}]\n"
            "---\n\n"
            f"# Validações — {inv['titulo']}\n\n"
            "Índice **gerado** por `validacao.py indice`, fora do git (DEC-1360). Um registro por RF, "
            f"na pasta da capacidade. Formato e processo: [`06-qualidade/validacoes`](../README.md).\n\n"
            f"Registros: {n} de {len(inv['rfs'])} RFs; a revalidar: {n_rev}.\n"
        )
        escrever(f"{PASTA_VAL}/{mod}/README.md", cabec + "\n".join(linhas) + "\n")
        print(f"{PASTA_VAL}/{mod}/README.md")


def main() -> None:
    global R, rr
    R = raiz()
    rr = carregar_revisao()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("novo", help="cria o registro de validação de um RF (cenários e base já listados) ou RNF")
    s.add_argument("requisito")
    s.add_argument("--componentes", default="", help="ex.: and,ios,id-fam")
    s.add_argument("--forcar", action="store_true")
    s.set_defaults(f=cmd_novo)
    s = sub.add_parser("revalidar", help="fecha a base validada (validação inicial ou após mudança) e registra a rodada")
    s.add_argument("requisito")
    s.add_argument("--execucao", required=True, help="execução (E<n>) que prova a rodada")
    s.add_argument("--reexecutados", default="", help="C01,C05 ou 'todos'")
    s.add_argument("--componentes", default="", help="revalida só estes (ex.: sau ou web); os outros continuam a revalidar (ADR-0081)")
    s.add_argument("--sem-impacto", dest="sem_impacto", default="", help="'C02: motivo; C03: motivo'")
    s.set_defaults(f=cmd_revalidar)
    s = sub.add_parser("impacto", help="lista os registros cuja base validada mudou (Markdown para o PR)")
    s.add_argument("modulo", nargs="?", default="todos")
    s.set_defaults(f=cmd_impacto)
    s = sub.add_parser("verificar", help="confere registros contra histórias, base validada, testes e execuções")
    s.add_argument("modulo", nargs="?", default="todos")
    s.add_argument("--estrito", action="store_true", help="registro a revalidar também é erro (G3, release)")
    s.add_argument("--estrito-no-pr", dest="estrito_no_pr", metavar="BASE",
                   help="só os RFs que o PR muda desde BASE: a revalidar é erro (CI e gate, DEC-933)")
    s.set_defaults(f=cmd_verificar)
    s = sub.add_parser("indice", help="gera o índice de cada módulo (fora do git)")
    s.add_argument("modulo", nargs="?", default="todos")
    s.add_argument("--matriz", action="store_true", help=argparse.SUPPRESS)   # specs written before DEC-1360 still cite it; no effect
    s.set_defaults(f=cmd_indice)
    a = ap.parse_args()
    a.f(a)


if __name__ == "__main__":
    main()
