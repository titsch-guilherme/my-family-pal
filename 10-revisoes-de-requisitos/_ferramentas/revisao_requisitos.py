#!/usr/bin/env python3
"""Auditoria e revisão holística de um módulo de requisitos funcionais.

Lê o que já existe no repositório (nada é duplicado à mão) e liga, para um
módulo de `01-requisitos-funcionais/`:

    RF (histórias, Gherkin, regras, uso via assistente, perguntas em aberto)
      -> matriz de rastreabilidade (06-qualidade/rastreabilidade)
      -> ADRs, contratos CQRS (catálogo + codigo/contratos), RNF
      -> telas, componentes do design system e fluxos (05-design, por etapa)
      -> decisões adiadas (09-memoria-multi-sessao/decisoes-adiadas.md)
      -> artefatos anexos aos requisitos (01-requisitos-funcionais/_artefatos/<artefato>/: README + dados)
    -> decisões das rodadas de revisão (10-revisoes-de-requisitos/<modulo>/estado.json, de todos os módulos)

Itens compartilhados entre módulos (ADRs, componentes, artefatos) usam a decisão mais
recente registrada em qualquer módulo. Itens já aprovados ou decididos (numa rodada
anterior ou no próprio documento) não voltam como pendentes: a página de revisão os
lista à parte, com o status, e só voltam a pedir decisão se o conteúdo mudar.

Uso (a partir da raiz do repositório; só biblioteca padrão):

    python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py auditar 01-identidade-e-familia
    python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py revisar 01-identidade-e-familia [--revisor "Nome"]
    python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py registrar 01-identidade-e-familia <decisoes.json> [--propagar --confirmado-por "<quem, onde, quando>"]
    python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py reabrir 01-identidade-e-familia [--propagar --confirmado-por "<quem, onde, quando>"]
    python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py recarimbar 02-alimentacao --itens TELA:Diario --regra "DEC-003: vale o RF" --divergencias DIV-080 [--aplicar]
    python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py coletar 01-identidade-e-familia   # JSON do inventário
    python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py consolidar 06-landing-page [--saida <arquivo.html>]

`consolidar` gera, no mesmo modelo da página de revisão, um relatório só de leitura com todos os
itens do módulo (inclusive os já aprovados) e o histórico de decisões de cada um. Para levar a
outra máquina, empacote-o com `empacotar_standalone.py` (tudo embutido num só HTML).

Um item aprovado numa rodada e alterado depois (hash diferente do aprovado) perde a
aprovação: a auditoria deixa de contá-lo como aprovado, mesmo que o documento ainda
diga `aprovado` ou que o design esteja em `3-aprovado/`. `reabrir --propagar` registra
a invalidação no `estado.json` e volta o status na casa do artefato.

O módulo pode ser informado como `01-identidade-e-familia`, `identidade-e-familia`,
a sigla (`IDF`) ou o caminho da pasta.
"""
from __future__ import annotations

import argparse
import datetime as dt
import fnmatch
import glob
import hashlib
import html
import json
import os
import posixpath
import re
import shutil
import subprocess
import sys

PASTA_REV = "10-revisoes-de-requisitos"
PASTA_RF = "01-requisitos-funcionais"
ETAPAS = ["1-rascunho", "2-em-revisao", "3-aprovado"]
ROTULO_ETAPA = {"1-rascunho": "rascunho", "2-em-revisao": "em revisão", "3-aprovado": "aprovado"}
MATRIZ = "06-qualidade/rastreabilidade/README.md"
ADR_DIR = "03-arquitetura/01-sistema/02-decisoes-adr"
CATALOGOS = "03-arquitetura/01-sistema/03-cqrs-e-eventos"
CONTRATOS_DIR = "codigo/contratos"
RNF_DIR = "02-requisitos-nao-funcionais"
ADIADAS = "09-memoria-multi-sessao/decisoes-adiadas.md"
DESIGN_STATUS = "05-design/_ferramentas/design_status.py"
PASTA_VAL = "06-qualidade/validacoes"
COMP_DIR = "05-design/design-system/componentes"
TELA_DIR = "05-design/telas"
FLUXO_DIR = "05-design/fluxos"
ART_DIR = "01-requisitos-funcionais/_artefatos"
UI_COMPONENTES = {"and", "ios", "web", "apps", "admin", "land"}
TIPO_ROTULO = {
    "MOD": "Módulo", "CAP": "Capacidade", "RF": "Requisito", "CT": "Casos de teste", "PQ": "Pergunta em aberto",
    "ADR": "ADR", "COMP": "Componente", "TELA": "Tela", "FLUXO": "Fluxo", "ART": "Artefato",
}
ROTULO_KPI = {"RF": "Requisitos aprovados", "CT": "Casos de teste aprovados", "PQ": "Perguntas decididas", "ADR": "ADRs aprovados",
              "COMP": "Componentes aprovados", "TELA": "Telas aprovadas", "FLUXO": "Fluxos aprovados",
              "ART": "Artefatos aprovados"}
ORDEM_TIPOS = ["MOD", "CAP", "RF", "CT", "ART", "PQ", "ADR", "COMP", "TELA", "FLUXO"]

R = ""  # raiz do repositório


# ------------------------------------------------------------------ utilidades

def raiz() -> str:
    out = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True, check=True)
    return out.stdout.strip()


def ler(p: str) -> str:
    try:
        with open(os.path.join(R, p), encoding="utf-8") as f:
            return f.read()
    except (FileNotFoundError, IsADirectoryError, UnicodeDecodeError):
        return ""


def registros(pasta: str) -> dict[str, str]:
    """Registros de uma pasta com um arquivo por ID (DEC, DIV; DEC-1360), na ordem dos números: ID → texto."""
    nomes = [n[:-3] for n in (os.listdir(os.path.join(R, pasta)) if os.path.isdir(os.path.join(R, pasta)) else []) if n.endswith(".md")]
    return {n: ler(f"{pasta}/{n}.md") for n in sorted(nomes, key=lambda n: (len(n), n))}


def existe(p: str) -> bool:
    return os.path.exists(os.path.join(R, p))


def listar_dirs(p: str) -> list[str]:
    d = os.path.join(R, p)
    if not os.path.isdir(d):
        return []
    return sorted(x for x in os.listdir(d) if os.path.isdir(os.path.join(d, x)) and not x.startswith((".", "_")))


def hoje() -> str:
    return dt.date.today().isoformat()


def agora() -> str:
    return dt.datetime.now().replace(microsecond=0).isoformat()


def separar_fm(txt: str) -> tuple[dict, str]:
    m = re.match(r"---\n(.*?)\n---\n?", txt, re.S)
    if not m:
        return {}, txt
    fm: dict = {}
    for linha in m.group(1).splitlines():
        if ":" in linha and not linha.startswith(" "):
            k, v = linha.split(":", 1)
            v = v.split("#", 1)[0].strip()
            if v.startswith("[") and v.endswith("]"):
                fm[k.strip()] = [x.strip() for x in v[1:-1].split(",") if x.strip()]
            else:
                fm[k.strip()] = v
    return fm, txt[m.end():]


def titulo_h1(corpo: str, padrao: str = "") -> str:
    m = re.search(r"^#\s+(.+)$", corpo, re.M)
    return m.group(1).strip() if m else padrao


NORMALIZACAO = 5  # 1 = original; 2 = ignora profundidade de `../` e o aviso de revisão do módulo; 3 = também o aviso "Em revisão (rodada ...)"; 4 = também a pasta do módulo em links entre telas irmãs; 5 = também a troca da marca `[sugestão X-P-NN]` por `(decidido em ..., X-P-NN)`


def normalizar_para_hash(txt: str) -> str:
    _, corpo = separar_fm(txt)
    corpo = re.sub(r"(1-rascunho|2-em-revisao|3-aprovado)/", "", corpo)
    if NORMALIZACAO >= 2:
        # mover entre etapas muda a profundidade dos links (../X <-> ../../etapa/X); não é mudança de conteúdo
        corpo = re.sub(r"(?:\.\./)+", "../", corpo)
        # aviso de andamento da revisão no README do módulo é escrito pelo processo de revisão
        corpo = re.sub(r"^> \*\*(?:Revisão do módulo em andamento|Módulo aprovado)\*\*.*$", "", corpo, flags=re.M)
    if NORMALIZACAO >= 3:
        corpo = re.sub(r"^> \*\*Em revisão[^*]*\*\*.*$", "", corpo, flags=re.M)
    if NORMALIZACAO >= 4:
        # telas irmãs em etapas diferentes se ligam por `../../../<etapa>/<modulo>/<Tela>/`; na mesma etapa, por `../<Tela>/`
        corpo = re.sub(r"\.\./[a-z0-9-]+/(?=[A-Z][A-Za-z0-9]*/)", "../", corpo)
        # e o link de uma tela para ela mesma pode vir como `../<Tela>/<Tela>.dc.html` ou só `<Tela>.dc.html`
        corpo = re.sub(r"(?:\.\./)?([A-Z][A-Za-z0-9]*)/\1\.dc\.html", r"\1.dc.html", corpo)
    if NORMALIZACAO >= 5:
        # registrar uma sugestão aprovada como decidida (pedido da própria revisão) não muda o conteúdo do item
        corpo = re.sub(r"\s*\[sugest[ãa]o [A-Z]+-P-\d+\]", "", corpo)
        corpo = re.sub(r"\s*\(decidido em \d{4}-\d{2}-\d{2}, [A-Z]+-P-\d+\)", "", corpo)
    return re.sub(r"\s+", " ", corpo).strip()


def hash_de(*partes: str) -> str:
    h = hashlib.sha256()
    for p in partes:
        h.update(normalizar_para_hash(p).encode("utf-8"))
        h.update(b"\x00")
    return h.hexdigest()[:16]


def celulas(linha: str) -> list[str]:
    """Divide uma linha de tabela Markdown, ignorando `|` dentro de crases."""
    s = linha.strip()
    if s.startswith("|"):
        s = s[1:]
    if s.endswith("|"):
        s = s[:-1]
    out, atual, em_codigo = [], [], False
    i = 0
    while i < len(s):
        c = s[i]
        if c == "\\" and i + 1 < len(s) and s[i + 1] == "|":
            atual.append("|")
            i += 2
            continue
        if c == "`":
            em_codigo = not em_codigo
        if c == "|" and not em_codigo:
            out.append("".join(atual).strip())
            atual = []
        else:
            atual.append(c)
        i += 1
    out.append("".join(atual).strip())
    return out


def tabelas(md: str) -> list[tuple[list[str], list[list[str]], int]]:
    """Lista de (cabeçalho, linhas, número da linha inicial) das tabelas Markdown."""
    linhas = md.splitlines()
    res = []
    i = 0
    while i < len(linhas) - 1:
        if linhas[i].lstrip().startswith("|") and re.match(r"^\s*\|?\s*:?-{2,}", linhas[i + 1]):
            cab = celulas(linhas[i])
            corpo = []
            j = i + 2
            while j < len(linhas) and linhas[j].lstrip().startswith("|"):
                corpo.append(celulas(linhas[j]))
                j += 1
            res.append((cab, corpo, i))
            i = j
        else:
            i += 1
    return res


def secao(md: str, titulo_regex: str) -> str:
    """Texto de uma seção `## Título` até o próximo `## `."""
    m = re.search(r"^(#{2,3})\s+" + titulo_regex + r".*$", md, re.M | re.I)
    if not m:
        return ""
    nivel = len(m.group(1))
    resto = md[m.end():]
    fim = re.search(r"^#{1,%d}\s" % nivel, resto, re.M)
    return resto[: fim.start()] if fim else resto


ID_COMPLETO = re.compile(r"\b((?:RF|RN|FL)-[A-Z]+-[A-Z]+-)(\d{2,3})\b")
CONTINUA = re.compile(r"\s*(,|;|\ba\b|\baté\b|\be\b|–|—)\s*-?(\d{2,3})\b(?![\d-])")
# Faixa com o ID completo dos dois lados: `RF-APP-NAV-001 a RF-APP-NAV-010`.
FAIXA_COMPLETA = re.compile(r"\b((?:RF|RN|FL)-[A-Z]+-[A-Z]+-)(\d{2,3})\s*(?:\ba\b|\baté\b|–|—)\s*\1(\d{2,3})\b")


def expandir_ids(texto: str) -> set[str]:
    """Expande `RF-IDF-AUTH-002 a -007, -009` (e `RF-IDF-AUTH-002 a RF-IDF-AUTH-007`) em todos os IDs citados."""
    out: set[str] = set()
    for m in ID_COMPLETO.finditer(texto):
        prefixo, num = m.group(1), m.group(2)
        largura = len(num)
        atual = int(num)
        out.add(prefixo + num)
        pos = m.end()
        while True:
            c = CONTINUA.match(texto, pos)
            if not c:
                break
            sep, n = c.group(1), int(c.group(2))
            if sep in ("a", "até", "–", "—") and n >= atual:
                for k in range(atual + 1, n + 1):
                    out.add(f"{prefixo}{k:0{largura}d}")
            else:
                out.add(f"{prefixo}{n:0{largura}d}")
            atual = n
            pos = c.end()
    for m in FAIXA_COMPLETA.finditer(texto):
        prefixo, ini, fim = m.group(1), m.group(2), m.group(3)
        for k in range(int(ini), int(fim) + 1):
            out.add(f"{prefixo}{k:0{len(ini)}d}")
    return out


# ------------------------------------------------------- casos de teste do RF
# Cada RF termina com a tabela **Casos de teste** (template em `_template-modulo/.../historias-de-usuario`,
# regras em `06-qualidade/estrategia-de-testes` §2.9, DEC-260 a DEC-262): uma linha por cenário Gherkin (`C01`…)
# e, se preciso, casos a mais (`T01`…), com os componentes que testam o caso em cada camada. A tabela não entra no
# hash do RF nem na base da validação: tem aprovação própria (item `CT:<RF>`), então incluir ou mudar casos de teste
# não invalida a aprovação da história.

CAMADAS = ["unitário", "mockado", "screenshot", "e2e"]
ROTULO_CAMADA = {"unitário": "Unitário", "mockado": "Mockado", "screenshot": "Screenshot", "e2e": "E2E"}
COMPONENTES_ABREV = {"and", "ios", "web", "admin", "land", "agente", "mcp", "mcp-mem", "id-fam", "ali", "sau", "bko", "tar", "notif", "espera", "infra"}
UI_ABREV = {"and", "ios", "web", "admin", "land"}
E2E_SEM_TELA = {"mcp-mem"}   # E2E por um cliente do protocolo, sem app (ADR-0085)
MARCA_CASOS = re.compile(r"^\*\*Casos de teste\*\*.*$", re.M)
CENARIO_RE = re.compile(r"^\s*(?:Cen[áa]rio|Esquema do [Cc]en[áa]rio|Scenario(?: Outline)?):\s*(.+?)\s*$", re.M)


def separar_casos(historia: str) -> tuple[str, str]:
    """(história sem o bloco de casos de teste, bloco). O bloco vai da marca até o fim da seção do RF."""
    m = MARCA_CASOS.search(historia)
    if not m:
        return historia, ""
    return historia[: m.start()].rstrip() + "\n", historia[m.start():]


def titulos_cenarios(historia: str) -> list[str]:
    blocos = re.findall(r"```gherkin\n(.*?)```", historia, re.S) or [historia]
    return [m.group(1) for b in blocos for m in CENARIO_RE.finditer(b)]


def _norm_titulo(t: str) -> str:
    return re.sub(r"\s+", " ", t.strip().strip("*`\"“”")).strip().lower()


def expandir_comps(cel: str) -> list[str]:
    out: list[str] = []
    for x in re.split(r"[,;]", cel.replace("`", "")):
        x = x.strip().lower()
        if not x or x in ("—", "-", "–"):
            continue
        for y in (["and", "ios", "web"] if x == "apps" else [x]):
            if y not in out:
                out.append(y)
    return out


def ler_casos(bloco: str) -> dict:
    """{'linhas': [{'id','titulo','camadas': {camada: [abrev]}}], 'erros': [...]} do bloco **Casos de teste**."""
    res: dict = {"linhas": [], "erros": []}
    tabs = tabelas(bloco)
    if not tabs:
        res["erros"].append("bloco **Casos de teste** sem tabela")
        return res
    cab, linhas, _ = tabs[0]
    nomes = [_norm_titulo(h) for h in cab]
    idx = {}
    for camada in CAMADAS:
        alvo = _norm_titulo(ROTULO_CAMADA[camada])
        if alvo in nomes:
            idx[camada] = nomes.index(alvo)
    i_obs = nomes.index(_norm_titulo("Observação")) if _norm_titulo("Observação") in nomes else None
    faltam = [ROTULO_CAMADA[c] for c in CAMADAS if c not in idx]
    if faltam:
        res["erros"].append("tabela de casos de teste sem a(s) coluna(s) " + ", ".join(faltam)
                            + " (cabeçalho: Caso de teste | Unitário | Mockado | Screenshot | E2E)")
    for c in linhas:
        if not c or not c[0].strip():
            continue
        m = re.match(r"^\**`?([CT]\d{2})`?\**\s*[—–:-]?\s*(.*)$", c[0].strip())
        if not m:
            res["erros"].append(f"linha sem ID de caso (`C01 …` ou `T01 …`): {c[0][:60]}")
            continue
        camadas = {k: expandir_comps(c[i]) for k, i in idx.items() if i < len(c)}
        obs = c[i_obs].strip() if i_obs is not None and i_obs < len(c) else ""
        res["linhas"].append({"id": m.group(1), "titulo": m.group(2).strip(), "camadas": {k: v for k, v in camadas.items() if v},
                              "observacao": obs})
    return res


# Cenário que o ambiente de dev não produz e que o responsável decidiu não automatizar (DEC-266): fica sem camada,
# com a observação "não automatizado" e a decisão. É aviso, não falha.
NAO_AUTOMATIZADO = re.compile(r"n[ãa]o automatizad", re.I)


def checar_casos(rid: str, historia: str, bloco: str, comps_rf: set[str], sem_teste: set[str] | None = None) -> dict:
    """Presença e coerência dos casos de teste de um RF.

    `comps_rf`: abreviações da matriz (`and`, `ios`, `web`, `id-fam`…; `apps` já expandido). `sem_teste`: cenários
    (`C01`…) observados por telemetria (módulo 04, ADR-0053), que não precisam de camada.
    Devolve {'erros', 'avisos', 'linhas', 'cobertura': {camada: n de cenários}, 'cenarios': n}.
    """
    sem_teste = sem_teste or set()
    cens = titulos_cenarios(historia)
    out = {"erros": [], "avisos": [], "linhas": [], "cobertura": {c: 0 for c in CAMADAS}, "cenarios": len(cens)}
    if not bloco:
        return out
    lidos = ler_casos(bloco)
    out["erros"] += lidos["erros"]
    out["linhas"] = lidos["linhas"]
    vistos: dict[str, dict] = {}
    usados: set[str] = set()
    for ln in lidos["linhas"]:
        cid = ln["id"]
        if cid in vistos:
            out["erros"].append(f"{cid} repetido")
            continue
        vistos[cid] = ln
        if cid.startswith("C"):
            n = int(cid[1:])
            if n < 1 or n > len(cens):
                out["erros"].append(f"{cid}: o RF tem {len(cens)} cenário(s)")
                continue
            if ln["titulo"] and _norm_titulo(ln["titulo"]) != _norm_titulo(cens[n - 1]):
                out["erros"].append(f"{cid}: título diferente do cenário (“{cens[n - 1][:60]}”)")
        elif not ln["titulo"]:
            out["erros"].append(f"{cid}: caso a mais sem descrição")
        if not ln["camadas"] and cid not in sem_teste:
            if NAO_AUTOMATIZADO.search(ln.get("observacao", "")):
                out["avisos"].append(f"{cid}: não automatizado, por decisão registrada na observação")
            else:
                out["erros"].append(f"{cid}: nenhuma camada marcada")
        for camada, comps in ln["camadas"].items():
            for ab in comps:
                usados.add(ab)
                if ab not in COMPONENTES_ABREV:
                    out["erros"].append(f"{cid} ({ROTULO_CAMADA[camada]}): componente desconhecido `{ab}`")
                elif comps_rf and ab not in comps_rf:
                    out["erros"].append(f"{cid} ({ROTULO_CAMADA[camada]}): `{ab}` não é componente do RF na matriz")
                if camada in ("screenshot", "e2e") and ab in COMPONENTES_ABREV and ab not in UI_ABREV \
                        and not (camada == "e2e" and ab in E2E_SEM_TELA):
                    out["erros"].append(f"{cid} ({ROTULO_CAMADA[camada]}): `{ab}` não tem interface; "
                                        + ("captura é de tela" if camada == "screenshot" else "E2E entra por um cliente (Maestro ou Playwright)"))
            if comps and cid.startswith("C"):
                out["cobertura"][camada] += 1
    for i, t in enumerate(cens, 1):
        cid = f"C{i:02d}"
        if cid not in vistos and cid not in sem_teste:
            out["erros"].append(f"{cid} sem caso de teste (“{t[:60]}”)")
    sem_caso = sorted(c for c in comps_rf if c not in usados and c in COMPONENTES_ABREV)
    if sem_caso and lidos["linhas"]:
        out["avisos"].append("componente(s) do RF sem nenhum caso: " + ", ".join(sem_caso))
    return out


# RF sem a tabela de casos de teste ou com casos ainda não aprovados numa rodada é falha: bloqueia a prontidão
# (DEC-265, fim da transição de DEC-262, depois que os casos dos módulos 00 a 07 foram aprovados em 2026-12-14).
CT_SEM_TABELA = "falha"
CT_NAO_APROVADO = "falha"
SINAIS_IA = "06-qualidade/avaliacao-do-assistente/sinais.json"


def cenarios_por_telemetria() -> dict[str, set[str]]:
    """RF → {C01…}: cenários do módulo 04 observados em uso por um sinal (ADR-0053), sem teste determinístico."""
    out: dict[str, set[str]] = {}
    try:
        sinais = json.loads(ler(SINAIS_IA) or "{}").get("sinais", [])
    except ValueError:
        return out
    for s_ in sinais:
        for ref in s_.get("rf", []):
            rid, _, cid = ref.partition(":")
            if cid:
                out.setdefault(rid, set()).add(cid)
    return out


def hash_casos(rid: str, historia: str, bloco: str) -> str:
    """Hash da aprovação dos casos de teste: a tabela e os títulos dos cenários a que ela se refere."""
    return hash_de(f"{rid}|casos", bloco, "\n".join(titulos_cenarios(historia)))


def rel_link(destino_repo: str, pasta_saida_repo: str) -> str:
    return posixpath.relpath(destino_repo, pasta_saida_repo)


# --------------------------------------------------------- resolução do módulo

def resolver_modulo(arg: str) -> str:
    arg = arg.strip().rstrip("/")
    arg = arg.split(PASTA_RF + "/")[-1].split("/")[0]
    mods = listar_dirs(PASTA_RF)
    for m in mods:
        if arg == m or (arg.isdigit() and m.startswith(arg.zfill(2) + "-")) or arg == re.sub(r"^\d+-", "", m):
            return m
    for m in mods:
        fm, _ = separar_fm(ler(f"{PASTA_RF}/{m}/README.md"))
        if fm.get("id", "").upper() == f"MOD-{arg.upper()}":
            return m
    sys.exit(f"Módulo não encontrado: {arg}. Disponíveis: {', '.join(mods)}")


# --------------------------------------------------------------------- coleta

PADRAO_RF = re.compile(r"\bRF-[A-Z]+-[A-Z]+-(?:\d{2,3}|\*)")


def lista_fm(txt: str, chave: str) -> str:
    """Valor de uma chave do front matter como texto, aceitando lista em linha ([a, b]) ou em bloco (- a)."""
    m = re.match(r"---\n(.*?)\n---", txt, re.S)
    if not m:
        return ""
    bloco = re.search(rf"^{chave}:(.*?)(?=^\S|\Z)", m.group(1) + "\n", re.M | re.S)
    if not bloco:
        return ""
    return " ".join(re.sub(r"#.*$", "", l).strip(" -[]") for l in bloco.group(1).splitlines())


def coletar_artefatos() -> dict:
    """Artefatos anexos aos requisitos: 01-requisitos-funcionais/_artefatos/<nome>/README.md + arquivos de dados."""
    arts = {}
    for nome in sorted(os.listdir(os.path.join(R, ART_DIR))) if os.path.isdir(os.path.join(R, ART_DIR)) else []:
        p = f"{ART_DIR}/{nome}"
        if nome.startswith((".", "_")) or not os.path.isdir(os.path.join(R, p)):
            continue
        txt = ler(f"{p}/README.md")
        fm, corpo = separar_fm(txt)
        req = lista_fm(txt, "requisitos")
        padroes = sorted(set(PADRAO_RF.findall(req)) | {x for x in expandir_ids(req) if x.startswith("RF-")})
        dados, erros, conteudo = [], [], []
        for raiz_a, dirs, arqs in os.walk(os.path.join(R, p)):
            dirs[:] = sorted(d for d in dirs if not d.startswith("."))
            for a in sorted(arqs):
                rel = os.path.relpath(os.path.join(raiz_a, a), R)
                if rel == f"{p}/README.md" or a.startswith("."):
                    continue
                bruto = ler(rel)
                info = {"arquivo": rel, "bytes": os.path.getsize(os.path.join(R, rel)), "resumo": ""}
                if a.endswith(".json"):
                    try:
                        j = json.loads(bruto)
                        info["resumo"] = resumo_json(j)
                    except ValueError as e:
                        erros.append(f"{rel}: JSON inválido ({e})")
                dados.append(info)
                conteudo.append(f"{rel}\n{bruto}")
        if not txt:
            erros.append(f"{p}/README.md ausente")
        if not dados:
            erros.append("sem arquivo de dados")
        arts[nome] = {
            "tipo": "ART", "id": fm.get("id") or f"ART-{nome}", "nome": nome, "titulo": fm.get("titulo") or titulo_h1(corpo, nome),
            "status_doc": fm.get("status", "?"), "pasta": p, "padroes": padroes,
            "modulos": [x for x in re.split(r"[\s,]+", lista_fm(txt, "modulos")) if x],
            "dados": dados, "erros": erros, "fontes": [f"{p}/README.md"], "hash": hash_de(txt, *conteudo),
        }
    return arts


def _git(*args: str) -> str:
    r = subprocess.run(["git", *args], cwd=R, capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ""


def versao_aprovada_artefato(pasta: str, hash_aprovado: str) -> tuple[str, dict[str, str]] | None:
    """Commit em que o artefato tinha o hash aprovado (mesma conta de `coletar_artefatos`) e os arquivos de então."""
    for commit in _git("log", "--format=%H", "--", pasta).split():
        nomes = sorted(x for x in _git("ls-tree", "-r", "--name-only", commit, "--", pasta).splitlines() if x)
        arquivos = {n: _git("show", f"{commit}:{n}") for n in nomes}
        txt = arquivos.get(f"{pasta}/README.md", "")
        # mesma ordem de os.walk com pastas e arquivos ordenados: arquivos da pasta antes das subpastas
        def ordem(n: str) -> tuple:
            partes = os.path.relpath(n, pasta).split("/")
            return tuple((1, x) for x in partes[:-1]) + ((0, partes[-1]),)
        conteudo = [f"{n}\n{arquivos[n]}" for n in sorted(arquivos, key=ordem)
                    if n != f"{pasta}/README.md" and not os.path.basename(n).startswith(".")]
        if hash_de(txt, *conteudo) == hash_aprovado:
            return commit, arquivos
    return None


def diff_json_html(antigo, novo, max_linhas: int = 200) -> str:
    """Diferença de um JSON por chave (até o segundo nível: `textos.<chave>`), em tabela: nova, removida, alterada."""
    def achatar(j, pre: str = "", nivel: int = 0) -> dict:
        if isinstance(j, dict) and nivel < 2:
            out = {}
            for k, v in j.items():
                out.update(achatar(v, f"{pre}{k}.", nivel + 1) if isinstance(v, dict) and nivel < 1 else {f"{pre}{k}": v})
            return out
        return {pre.rstrip("."): j}
    a, b = achatar(antigo), achatar(novo)
    linhas = []
    for k in sorted(set(a) | set(b)):
        if a.get(k) == b.get(k):
            continue
        if k not in a:
            tipo, de, para = "nova", "—", json.dumps(b[k], ensure_ascii=False)
        elif k not in b:
            tipo, de, para = "removida", json.dumps(a[k], ensure_ascii=False), "—"
        else:
            tipo = "alterada"
            if isinstance(a[k], dict) and isinstance(b[k], dict):
                campos = sorted(c for c in set(a[k]) | set(b[k]) if a[k].get(c) != b[k].get(c))
                de = "; ".join(f"{c}: {json.dumps(a[k].get(c), ensure_ascii=False)}" for c in campos)
                para = "; ".join(f"{c}: {json.dumps(b[k].get(c), ensure_ascii=False)}" for c in campos)
            else:
                de, para = json.dumps(a[k], ensure_ascii=False), json.dumps(b[k], ensure_ascii=False)
        cls = {"nova": "ok", "removida": "falha", "alterada": "aviso"}[tipo]
        linhas.append(f'<tr><td><code>{esc(k)}</code></td><td><span class="pill {cls}">{tipo}</span></td>'
                      f'<td class="small">{esc(de)}</td><td class="small">{esc(para)}</td></tr>')
    if not linhas:
        return '<p class="small muted">Sem diferença nos dados.</p>'
    mais = f'<p class="small muted">… e mais {len(linhas) - max_linhas} diferença(s).</p>' if len(linhas) > max_linhas else ""
    return (f'<div class="tw"><table><thead><tr><th>Chave</th><th>Mudança</th><th>Aprovado</th><th>Agora</th></tr></thead>'
            f'<tbody>{"".join(linhas[:max_linhas])}</tbody></table></div>{mais}')


def resumo_json(j) -> str:
    if isinstance(j, list):
        return f"lista com {len(j)} item(ns)"
    if isinstance(j, dict):
        partes = [f"`{k}`: {len(v)}" if isinstance(v, (list, dict)) else f"`{k}`" for k, v in list(j.items())[:8]]
        return "objeto com " + ", ".join(partes) + (" …" if len(j) > 8 else "")
    return type(j).__name__


def coletar(mod: str) -> dict:
    mod_dir = f"{PASTA_RF}/{mod}"
    slug = re.sub(r"^\d+-", "", mod)
    readme_mod = ler(f"{mod_dir}/README.md")
    fm_mod, corpo_mod = separar_fm(readme_mod)
    sigla = fm_mod.get("id", "MOD-?").split("-")[-1]
    inv: dict = {
        "modulo": mod, "slug": slug, "sigla": sigla, "gerado_em": agora(),
        "titulo": titulo_h1(corpo_mod, mod), "status_doc": fm_mod.get("status", "?"),
        "itens": {}, "rfs": [], "caps": [], "avisos": [],
    }
    itens = inv["itens"]
    revisao_adiada = bool(re.search(r"revis[ãa]o do m[óo]dulo adiada", corpo_mod, re.I))
    itens[f"MOD:{mod}"] = {
        "tipo": "MOD", "id": f"MOD-{sigla}", "titulo": inv["titulo"], "status_doc": fm_mod.get("status", "?"),
        "fontes": [f"{mod_dir}/README.md"], "hash": hash_de(re.sub(r"##\s+Perguntas em aberto.*", "", corpo_mod, flags=re.S)),
        "revisao_adiada": revisao_adiada,
    }

    # Perguntas em aberto do módulo
    pqs = {}
    sec = secao(corpo_mod, r"Perguntas em aberto")
    for cab, linhas, _ in tabelas(sec):
        for c in linhas:
            if c and re.match(r"^[A-Z]+-P-\d+$", c[0]):
                decidido = bool(re.search(r"decidido em", " ".join(c[1:]), re.I))
                pqs[c[0]] = {
                    "tipo": "PQ", "id": c[0], "titulo": c[1] if len(c) > 1 else "",
                    "sugestao": c[2] if len(c) > 2 else "", "afeta": c[3] if len(c) > 3 else "",
                    "decidido_doc": decidido, "status_doc": "decidido" if decidido else "a confirmar",
                    "fontes": [f"{mod_dir}/README.md"], "hash": hash_de(" | ".join(c[:2]), c[2] if len(c) > 2 else ""),
                    "rfs": sorted(expandir_ids(c[3] if len(c) > 3 else "")),
                }
    for k, v in pqs.items():
        itens[f"PQ:{k}"] = v

    # Capacidades e RFs
    todos_textos_mod = readme_mod
    for cap in listar_dirs(f"{mod_dir}/capacidades"):
        cdir = f"{mod_dir}/capacidades/{cap}"
        fm_c, corpo_c = separar_fm(ler(f"{cdir}/README.md"))
        hist = ler(f"{cdir}/historias-de-usuario/README.md")
        regras = ler(f"{cdir}/regras-de-negocio/README.md")
        fluxos = ler(f"{cdir}/fluxos/README.md")
        ua = ler(f"{cdir}/uso-via-assistente/README.md")
        todos_textos_mod += corpo_c + hist + regras + fluxos + ua
        ua_ids = expandir_ids(ua)
        ua_ferramentas = sum(1 for _, ls, _ in tabelas(ua) for c in ls if c and c[0].startswith("`"))
        ua_preenchido = len(re.sub(r"\s+", " ", separar_fm(ua)[1]).strip()) > 200
        # regras -> RF
        rn_por_rf: dict[str, list[dict]] = {}
        for cab, linhas, _ in tabelas(regras):
            for c in linhas:
                if c and c[0].startswith("RN-"):
                    alvo = expandir_ids(c[-1])
                    for rf in alvo:
                        if rf.startswith("RF-"):
                            rn_por_rf.setdefault(rf, []).append({"id": c[0], "texto": c[1] if len(c) > 1 else ""})
        # histórias por RF
        hist_por_rf: dict[str, str] = {}
        partes = re.split(r"^(?=###\s+RF-)", separar_fm(hist)[1], flags=re.M)
        for p in partes:
            m = re.match(r"###\s+(RF-[A-Z]+-[A-Z]+-\d{3})", p)
            if m:
                corte = re.search(r"^#{1,2}\s", p[3:], re.M)
                hist_por_rf[m.group(1)] = p if not corte else p[: corte.start() + 3]
        cap_rfs = []
        for cab, linhas, _ in tabelas(corpo_c):
            if not cab or cab[0].strip().upper() != "ID":
                continue
            idx = {h.strip().lower(): i for i, h in enumerate(cab)}
            for c in linhas:
                if not c or not c[0].startswith("RF-"):
                    continue
                rid = c[0]
                tit = c[idx.get("título", 1)] if len(c) > 1 else ""
                origem = c[idx["origem"]] if "origem" in idx and idx["origem"] < len(c) else ""
                status = c[idx["status"]].strip("` ") if "status" in idx and idx["status"] < len(c) else "?"
                historia, casos_bloco = separar_casos(hist_por_rf.get(rid, ""))
                sugestoes = sorted(set(re.findall(r"sugest[ãa]o\s+([A-Z]+-P-\d+)", origem + historia, re.I)))
                rf = {
                    "tipo": "RF", "id": rid, "titulo": tit, "origem": origem, "status_doc": status,
                    "capacidade": cap, "historia": historia,
                    "tem_historia": bool(historia), "tem_gherkin": "```gherkin" in historia or "Cenário:" in historia,
                    "regras": rn_por_rf.get(rid, []), "sugestoes": sugestoes, "casos_bloco": casos_bloco,
                    "ua_cita": rid in ua_ids, "ua_ferramentas": ua_ferramentas, "ua_preenchido": ua_preenchido,
                    "fontes": [f"{cdir}/README.md", f"{cdir}/historias-de-usuario/README.md"],
                    "hash": hash_de(f"{rid}|{tit}|{origem}", historia),
                }
                itens[f"RF:{rid}"] = rf
                inv["rfs"].append(rid)
                cap_rfs.append(rid)
        itens[f"CAP:{cap}"] = {
            "tipo": "CAP", "id": fm_c.get("id", cap), "titulo": titulo_h1(corpo_c, cap), "status_doc": fm_c.get("status", "?"),
            "capacidade": cap, "rfs": cap_rfs, "ua_ferramentas": ua_ferramentas,
            "fontes": [f"{cdir}/README.md", f"{cdir}/regras-de-negocio/README.md", f"{cdir}/fluxos/README.md", f"{cdir}/uso-via-assistente/README.md"],
            "hash": hash_de(re.sub(r"^\|\s*RF-.*$", "", corpo_c, flags=re.M), regras, fluxos, ua),
        }
        inv["caps"].append(cap)

    # Artefatos anexos aos requisitos (_artefatos/<nome>)
    for nome, a in coletar_artefatos().items():
        rfs_a = [r for r in inv["rfs"] if any(fnmatch.fnmatchcase(r, pt) for pt in a["padroes"])]
        citado = f"_artefatos/{nome}" in todos_textos_mod or bool(re.search(rf"\b{re.escape(a['id'])}\b", todos_textos_mod))
        por_mod = any(x in (mod, slug, sigla, "todos", "*") for x in a["modulos"])
        if rfs_a or citado or por_mod:
            a["rfs"] = rfs_a
            itens[f"ART:{nome}"] = a
    for rid in inv["rfs"]:
        rf = itens[f"RF:{rid}"]
        citados = set(re.findall(r"_artefatos/([a-z0-9][a-z0-9-]*)", rf["origem"] + rf["historia"]))
        rf["artefatos"] = sorted({k[4:] for k, v in itens.items() if v["tipo"] == "ART" and rid in v["rfs"]} | (citados & {k[4:] for k in itens if k.startswith("ART:")}))
        rf["artefatos_ausentes"] = sorted(c for c in citados if f"ART:{c}" not in itens)

    # Matriz de rastreabilidade
    matriz = {}
    for cab, linhas, _ in tabelas(ler(MATRIZ)):
        if not cab or cab[0].strip() != "RF":
            continue
        nomes = [h.strip().lower() for h in cab]
        for c in linhas:
            if c and c[0].startswith("RF-"):
                matriz[c[0]] = {nomes[i]: (c[i] if i < len(c) else "") for i in range(len(nomes))}

    # Casos de teste de cada RF: item próprio de aprovação (`CT:<RF>`), separado da história
    for rid in inv["rfs"]:
        rf = itens[f"RF:{rid}"]
        comps_rf = set(expandir_comps((matriz.get(rid) or {}).get("componentes", "")))
        rf["comps_abrev"] = sorted(comps_rf)
        if not rf["casos_bloco"]:
            continue
        itens[f"CT:{rid}"] = {
            "tipo": "CT", "id": f"{rid} · casos de teste", "rf": rid, "titulo": rf["titulo"],
            "capacidade": rf["capacidade"], "bloco": rf["casos_bloco"], "status_doc": "proposto",
            "fontes": [f"{mod_dir}/capacidades/{rf['capacidade']}/historias-de-usuario/README.md"],
            "hash": hash_casos(rid, rf["historia"], rf["casos_bloco"]),
        }

    # ADRs
    adrs_todos = {}
    indice_adr = ler(f"{ADR_DIR}/README.md")
    for caminho in sorted(glob.glob(os.path.join(R, ADR_DIR, "[0-9][0-9][0-9][0-9]-*.md"))):
        rel = os.path.relpath(caminho, R)
        txt = ler(rel)
        fm, corpo = separar_fm(txt)
        num = os.path.basename(caminho)[:4]
        aid = f"ADR-{num}"
        tit = titulo_h1(corpo, aid)
        tit = re.sub(r"^ADR-\d{4}\s*[—-]\s*", "", tit)
        linha_idx = next((l for l in indice_adr.splitlines() if l.startswith(f"| [{aid}]")), "")
        status = fm.get("status", "?")
        adiado = bool(re.search(r"adiad", linha_idx, re.I)) and status != "aprovado"
        adrs_todos[aid] = {
            "tipo": "ADR", "id": aid, "titulo": tit, "status_doc": "adiado" if adiado else status,
            "status_fm": status, "fontes": [rel], "hash": hash_de(txt), "deriva_de": fm.get("deriva_de", []),
            "afeta": fm.get("afeta", []), "_texto": corpo,
        }
    adr_motivos: dict[str, list[str]] = {}

    def motivo(aid: str, txt: str) -> None:
        if aid in adrs_todos:
            lst = adr_motivos.setdefault(aid, [])
            if txt not in lst:
                lst.append(txt)

    for rid in inv["rfs"]:
        for aid in re.findall(r"ADR-\d{4}", matriz.get(rid, {}).get("adr", "")):
            motivo(aid, f"matriz: {rid}")
    for aid in sorted(set(re.findall(r"ADR-\d{4}", todos_textos_mod))):
        motivo(aid, "citado nos documentos do módulo")
    for aid, a in adrs_todos.items():
        if any(mod_dir in d for d in a["deriva_de"]):
            motivo(aid, "deriva do módulo")

    # Design: componentes, telas, fluxos
    comps_todos = {}
    for etapa in ETAPAS:
        for nome in listar_dirs(f"{COMP_DIR}/{etapa}"):
            p = f"{COMP_DIR}/{etapa}/{nome}"
            txt = ler(f"{p}/README.md")
            fm, corpo = separar_fm(txt)
            prev = ler(f"{p}/preview.html")
            comps_todos[nome] = {
                "tipo": "COMP", "id": nome, "titulo": titulo_h1(corpo, nome), "etapa": etapa,
                "status_doc": ROTULO_ETAPA[etapa], "pasta": p, "fontes": [f"{p}/README.md"],
                "preview": f"{p}/preview.html" if prev else "", "hash": hash_de(txt, prev), "telas": [],
            }
    telas = {}
    for etapa in ETAPAS:
        for nome in listar_dirs(f"{TELA_DIR}/{etapa}/{slug}"):
            p = f"{TELA_DIR}/{etapa}/{slug}/{nome}"
            txt = ler(f"{p}/README.md")
            fm, corpo = separar_fm(txt)
            req, estados, tamanhos = "", [], []
            for cab, linhas, _ in tabelas(corpo):
                for c in linhas:
                    if len(c) > 1 and c[0].lower().startswith("requisitos"):
                        req = c[1]
                    if len(c) > 1 and c[0].lower().startswith("estados"):
                        estados = re.findall(r"`([\w-]+)`", c[1])
                    if len(c) > 1 and c[0].lower().startswith("tamanhos de tela"):
                        tamanhos = [z for z in TAMANHOS if re.search(rf"`{z}`", c[1])]
            protos = sorted(glob.glob(os.path.join(R, p, "*.dc.html")))
            proto_txt = "".join(ler(os.path.relpath(x, R)) for x in protos)
            chave = f"{slug}/{nome}"
            telas[chave] = {
                "tipo": "TELA", "id": chave, "nome": nome, "titulo": titulo_h1(corpo, nome), "etapa": etapa,
                "status_doc": ROTULO_ETAPA[etapa], "pasta": p, "componentes": fm.get("componentes", []),
                "rfs": sorted(x for x in expandir_ids(req) if x.startswith("RF-")), "requisitos_txt": req,
                "pqs": sorted(set(re.findall(r"\b(?:PQ-\d{3}|[A-Z]+-P-\d+)\b", req))),
                "estados": estados, "tamanhos": tamanhos, "prototipo": os.path.relpath(protos[0], R) if protos else "",
                "fontes": [f"{p}/README.md"], "hash": hash_de(txt, proto_txt),
            }
            todos_textos_mod += corpo
    # Telas aprovadas de outros módulos que citam um RF deste (DEC-314): a tela é revisada e aprovada no módulo
    # dono (ex.: "Personalizar navegação", do 00, onde se escolhem os atalhos do Início) e não é duplicada aqui.
    telas_externas: dict[str, list[dict]] = {}
    for outro in listar_dirs(f"{TELA_DIR}/3-aprovado"):
        if outro == slug:
            continue
        for nome in listar_dirs(f"{TELA_DIR}/3-aprovado/{outro}"):
            p = f"{TELA_DIR}/3-aprovado/{outro}/{nome}"
            _, corpo = separar_fm(ler(f"{p}/README.md"))
            req, tamanhos = "", []
            for cab, linhas, _ in tabelas(corpo):
                for c in linhas:
                    if len(c) > 1 and c[0].lower().startswith("requisitos"):
                        req = c[1]
                    if len(c) > 1 and c[0].lower().startswith("tamanhos de tela"):
                        tamanhos = [z for z in TAMANHOS if re.search(rf"`{z}`", c[1])]
            for rid in sorted(x for x in expandir_ids(req) if x.startswith(f"RF-{sigla}-")):
                telas_externas.setdefault(rid, []).append({"id": f"{outro}/{nome}", "nome": nome, "modulo": outro, "tamanhos": tamanhos})
    inv["telas_externas"] = telas_externas
    fluxos = {}
    for etapa in ETAPAS:
        for nome in listar_dirs(f"{FLUXO_DIR}/{etapa}/{slug}"):
            p = f"{FLUXO_DIR}/{etapa}/{slug}/{nome}"
            txt = ler(f"{p}/README.md")
            fm, corpo = separar_fm(txt)
            req = ""
            for cab, linhas, _ in tabelas(corpo):
                for c in linhas:
                    if len(c) > 1 and c[0].lower().startswith("requisitos"):
                        req = c[1]
            chave = f"{slug}/{nome}"
            fluxos[chave] = {
                "tipo": "FLUXO", "id": chave, "nome": nome, "titulo": titulo_h1(corpo, nome), "etapa": etapa,
                "status_doc": ROTULO_ETAPA[etapa], "pasta": p, "telas": fm.get("telas", []),
                "rfs": sorted(x for x in expandir_ids(req) if x.startswith("RF-")),
                "fontes": [f"{p}/README.md"], "hash": hash_de(txt),
            }
    comps_mod = set()
    for t in telas.values():
        for c in t["componentes"]:
            comps_mod.add(c)
            if c in comps_todos:
                comps_todos[c]["telas"].append(t["id"])
    for chave, t in telas.items():
        itens[f"TELA:{chave}"] = t
    for chave, f in fluxos.items():
        itens[f"FLUXO:{chave}"] = f
    for c in sorted(comps_mod):
        if c in comps_todos:
            itens[f"COMP:{c}"] = comps_todos[c]
        else:
            inv["avisos"].append(f"Componente `{c}` citado por tela, mas sem pasta em {COMP_DIR}/<etapa>/.")
    # ADRs citados por telas e fluxos do módulo
    for t in list(telas.values()) + list(fluxos.values()):
        for aid in re.findall(r"ADR-\d{4}", ler(t["fontes"][0])):
            motivo(aid, f"citado em {t['tipo'].lower()} {t['id']}")
    for aid in sorted(adr_motivos):
        a = dict(adrs_todos[aid])
        a["motivos"] = adr_motivos[aid]
        itens[f"ADR:{aid}"] = a

    # Contratos e RNF
    contratos_cat: dict[str, str] = {}
    for caminho in sorted(glob.glob(os.path.join(R, CATALOGOS, "*.md"))):
        rel = os.path.relpath(caminho, R)
        for m in re.finditer(r"^\|\s*`((?:CMD|QRY|EVT)-\w+)`", ler(rel), re.M):
            contratos_cat.setdefault(m.group(1), rel)
    schemas = set()
    for raiz_c, dirs, arqs in os.walk(os.path.join(R, CONTRATOS_DIR)):
        dirs[:] = [d for d in dirs if d not in ("node_modules", "src", "dist")]
        for a in arqs:
            m = re.match(r"^(\w+)\.v\d+\.json$", a)
            if m:
                schemas.add(m.group(1))
    rnf_definidos = set()
    for raiz_r, _, arqs in os.walk(os.path.join(R, RNF_DIR)):
        for a in arqs:
            if a.endswith(".md"):
                t = ler(os.path.relpath(os.path.join(raiz_r, a), R))
                rnf_definidos.update(re.findall(r"^\|\s*\**`?(RNF-[A-Z0-9-]+-\d{3})", t, re.M))
                rnf_definidos.update(re.findall(r"^#+\s.*?(RNF-[A-Z0-9-]+-\d{3})", t, re.M))

    # Decisões adiadas relacionadas
    adiadas = []
    txt_adi = ler(ADIADAS)
    chaves_busca = [mod_dir, f"{sigla}-P-", f"RF-{sigla}-", f"módulo {mod[:2]}:"] + list(adr_motivos)
    for cab, linhas, _ in tabelas(txt_adi):
        for c in linhas:
            if not c or not re.match(r"^[A-Z]+-\d+", c[0]):
                continue
            linha = " | ".join(c)
            estado = c[-1]
            if estado.lower().startswith("decidido"):
                continue
            if any(k in linha for k in chaves_busca):
                adiadas.append({"id": c[0], "item": re.sub(r"\*\*", "", c[1]) if len(c) > 1 else "",
                                "falta": c[2] if len(c) > 2 else "", "estado": estado,
                                "retomar": next((x for x in c if re.search(r"`[A-Z]+[:-]", x)), "")})
    inv["adiadas"] = adiadas
    inv["matriz"] = {rid: matriz.get(rid) for rid in inv["rfs"]}
    inv["contratos_catalogo"] = contratos_cat
    inv["_schemas"] = sorted(schemas)
    inv["_rnf_definidos"] = sorted(rnf_definidos)
    inv["comps_todos"] = {k: {"etapa": v["etapa"]} for k, v in comps_todos.items()}
    inv["telas"] = sorted(telas)
    inv["fluxos"] = sorted(fluxos)
    return inv


# ---------------------------------------------------------------- registro

def caminho_estado(mod: str) -> str:
    return f"{PASTA_REV}/{mod}/estado.json"


def carregar_estado(mod: str) -> dict:
    t = ler(caminho_estado(mod))
    if t:
        return json.loads(t)
    return {"modulo": mod, "itens": {}, "rodadas": [], "auditorias": []}


def _ordem_decisao(reg: dict) -> tuple:
    # invalidação no mesmo dia vem depois da aprovação que ela invalida
    return (reg.get("data") or "", 1 if reg.get("decisao") == "invalidado" else 0, reg.get("rodada") or "")


def carregar_estado_global(mod: str) -> dict:
    """Decisões vigentes de todos os módulos, para leitura.

    ADRs, componentes e artefatos são compartilhados: aprovados na revisão de um módulo,
    valem nos outros. Para cada chave vale a decisão mais recente em qualquer módulo
    (empate: a do próprio módulo). Cada registro ganha `modulo` (onde foi decidido).
    Só leitura: `registrar` e `reabrir` gravam no estado.json do módulo certo.
    """
    itens: dict[str, dict] = {}
    outros = [m for m in listar_dirs(PASTA_REV) if m != mod and existe(caminho_estado(m))]
    for m in outros + [mod]:
        for k, reg in carregar_estado(m).get("itens", {}).items():
            if not reg.get("decisao"):
                continue
            atual = itens.get(k)
            if not atual or _ordem_decisao(reg) > _ordem_decisao(atual) or (m == mod and _ordem_decisao(reg) == _ordem_decisao(atual)):
                itens[k] = dict(reg, modulo=m)
    return {"modulo": mod, "itens": itens}


def salvar_estado(mod: str, est: dict) -> None:
    est.pop("atualizado", None)   # a branch from before DEC-1360 may still carry the date
    escrever(caminho_estado(mod), json.dumps(est, ensure_ascii=False, indent=2) + "\n")


def escrever(p: str, txt: str) -> None:
    full = os.path.join(R, p)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(txt)


def situacao_revisao(item: dict, est: dict, chave: str) -> dict:
    """Última decisão registrada e se o item mudou depois dela."""
    reg = est.get("itens", {}).get(chave)
    if not reg or not reg.get("decisao"):
        return {"decisao": "", "alterado": False, "rodada": "", "feedback": "", "data": ""}
    return {
        "decisao": reg["decisao"], "alterado": reg.get("hash") != item.get("hash"),
        "rodada": reg.get("rodada", ""), "feedback": reg.get("feedback", ""), "data": reg.get("data", ""),
        "revisor": reg.get("revisor", ""), "modulo": reg.get("modulo", ""),
    }


# ---------------------------------------------------------------- auditoria

OK, AVISO, FALHA, NA = "ok", "aviso", "falha", "na"


# Tamanhos de referência das telas (05-design/design-system/adaptatividade.md §3.6): id → (rótulo, largura, altura)
TAMANHOS = {"compact": ("Celular", 390, 844), "medium": ("Foldable", 673, 841),
            "expanded": ("Tablet", 1024, 768), "large": ("Web", 1440, 900)}


def auditar_inv(inv: dict, est: dict) -> dict:
    itens = inv["itens"]
    sit = {k: situacao_revisao(v, est, k) for k, v in itens.items()}
    for k, v in itens.items():
        v["revisao"] = sit[k]

    def aprovado_rev(chave: str) -> bool:
        s = sit.get(chave, {})
        return s.get("decisao") == "aprovado" and not s.get("alterado")

    def rejeitado_rev(chave: str) -> bool:
        s = sit.get(chave, {})
        return s.get("decisao") == "rejeitado" and not s.get("alterado")

    def invalidada(chave: str) -> bool:
        """Aprovado numa rodada e alterado depois (ou já reaberto): a aprovação não vale."""
        s = sit.get(chave, {})
        return (s.get("decisao") == "aprovado" and s.get("alterado")) or s.get("decisao") == "invalidado"

    def motivo_inv(chave: str) -> str:
        s = sit.get(chave, {})
        if s.get("decisao") == "invalidado":
            return f"aprovação invalidada em {s.get('data') or '?'} (alterado depois de aprovado); aguarda nova rodada de revisão"
        return (f"aprovado em {s.get('rodada') or '?'} e alterado depois: aprovação invalidada; "
                "`reabrir --propagar` volta o status")

    def onde(chave: str) -> str:
        s = sit.get(chave, {})
        m = s.get("modulo") or ""
        return f"rodada {s.get('rodada') or '?'}" + (f" de {m}" if m and m != inv["modulo"] else "")

    def pq_decidida_feedback(chave: str) -> bool:
        """Pergunta rejeitada com a resposta no feedback: está decidida, falta registrar no módulo."""
        s = sit.get(chave, {})
        return s.get("decisao") == "rejeitado" and bool((s.get("feedback") or "").strip()) and not s.get("alterado")

    def aprovado_doc(v: dict) -> bool:
        t = v["tipo"]
        if t in ("COMP", "TELA", "FLUXO"):
            return v["etapa"] == "3-aprovado"
        if t == "ADR":
            return v["status_fm"] == "aprovado"
        if t == "PQ":
            return v["decidido_doc"]
        if t == "CT":
            # casos de teste não têm status no documento: a aprovação vive só no estado.json da revisão
            return aprovado_rev(f"CT:{v['rf']}")
        return v.get("status_doc") in ("aprovado", "implementado")

    def resolucao(chave: str) -> str:
        """Por que o item não precisa de nova decisão ("" = precisa)."""
        v = itens[chave]
        if v["tipo"] == "PQ":
            if v["decidido_doc"]:
                return "decidida (registrada no módulo)"
            if invalidada(chave):
                return ""
            if aprovado_rev(chave):
                return f"sugestão aprovada na {onde(chave)}; falta registrar como decidida no módulo"
            if pq_decidida_feedback(chave):
                return f"decidida na {onde(chave)} com outra resposta (no feedback); falta registrar no módulo"
            return ""
        # rejeitado e refeito continua pedindo decisão, mesmo que o documento ainda esteja na casa dos aprovados
        if invalidada(chave) or sit.get(chave, {}).get("decisao") == "rejeitado":
            return ""
        if v["tipo"] == "ART" and v.get("erros"):
            return ""
        if aprovado_rev(chave):
            return f"aprovado na {onde(chave)}" + ("" if aprovado_doc(v) else "; falta propagar o status")
        if aprovado_doc(v):
            return "aprovado (" + ("em 3-aprovado/" if v["tipo"] in ("COMP", "TELA", "FLUXO") else f"status `{v.get('status_fm') or v.get('status_doc')}` no documento") + ")"
        return ""

    resolvidos = {k: r for k in itens if (r := resolucao(k))}
    for k, v in itens.items():
        v["resolvido"] = resolvidos.get(k, "")

    # bloqueios por artefato: chave -> {rotulo, tipo, situacao, rfs}
    bloqueios: dict[str, dict] = {}

    def bloqueio(chave: str, tipo: str, rotulo: str, situacao: str, rid: str, ausente: bool = False, detalhe: str = "") -> None:
        b = bloqueios.setdefault(chave, {"chave": chave, "tipo": tipo, "rotulo": rotulo, "situacao": situacao, "rfs": [], "ausente": ausente, "detalhes": []})
        if rid not in b["rfs"]:
            b["rfs"].append(rid)
        if detalhe and detalhe not in b["detalhes"]:
            b["detalhes"].append(detalhe)

    telas_por_rf: dict[str, list[str]] = {}
    for tk in inv["telas"]:
        for rid in itens[f"TELA:{tk}"]["rfs"]:
            telas_por_rf.setdefault(rid, []).append(tk)
    fluxos_por_rf: dict[str, list[str]] = {}
    for fk in inv["fluxos"]:
        for rid in itens[f"FLUXO:{fk}"]["rfs"]:
            fluxos_por_rf.setdefault(rid, []).append(fk)
    pq_mod = {v["id"]: v for v in itens.values() if v["tipo"] == "PQ"}

    sem_teste_ia = cenarios_por_telemetria()
    resultado_rf = []
    for rid in inv["rfs"]:
        rf = itens[f"RF:{rid}"]
        mtz = inv["matriz"].get(rid) or {}
        cks = []

        def ck(grupo, chave, rotulo, st, detalhe=""):
            cks.append({"grupo": grupo, "chave": chave, "rotulo": rotulo, "status": st, "detalhe": detalhe})

        # Requisito
        if not rf["tem_historia"]:
            ck("Requisito", "historia", "História de usuário", FALHA, "Sem seção `### " + rid + "` em historias-de-usuario.")
            bloqueio(f"RF:{rid}#historia", "RF", f"{rid}: história e critérios de aceite", "ausente", rid, True)
        elif not rf["tem_gherkin"]:
            ck("Requisito", "historia", "Critérios de aceite (Gherkin)", FALHA, "História sem cenários Gherkin.")
            bloqueio(f"RF:{rid}#gherkin", "RF", f"{rid}: critérios de aceite", "ausente", rid, True)
        else:
            ck("Requisito", "historia", "História com critérios de aceite", OK)
        if rejeitado_rev(f"RF:{rid}"):
            ck("Requisito", "aprovado", "Requisito aprovado", FALHA, f"Rejeitado na rodada {sit[f'RF:{rid}']['rodada']}: {sit[f'RF:{rid}']['feedback']}")
            bloqueio(f"RF:{rid}", "RF", f"{rid} — {rf['titulo']}", "rejeitado (retrabalho)", rid)
        elif invalidada(f"RF:{rid}"):
            ck("Requisito", "aprovado", "Requisito aprovado", FALHA,
               f"{motivo_inv(f'RF:{rid}')} (doc: `{rf['status_doc']}`).")
            bloqueio(f"RF:{rid}", "RF", f"{rid} — {rf['titulo']}", "alterado depois da aprovação", rid)
        elif rf["status_doc"] in ("aprovado", "implementado"):
            ck("Requisito", "aprovado", "Requisito aprovado", OK, f"status `{rf['status_doc']}`")
        elif aprovado_rev(f"RF:{rid}"):
            ck("Requisito", "aprovado", "Requisito aprovado", AVISO, f"Aprovado na rodada {sit[f'RF:{rid}']['rodada']}; falta propagar o status na capacidade (`registrar --propagar`).")
        else:
            extra = " (alterado depois da última aprovação)" if sit[f"RF:{rid}"]["alterado"] and sit[f"RF:{rid}"]["decisao"] == "aprovado" else ""
            ck("Requisito", "aprovado", "Requisito aprovado", FALHA, f"status `{rf['status_doc']}`{extra}")
            bloqueio(f"RFCAP:{rf['capacidade']}", "RF", f"Aprovação dos RFs da capacidade {rf['capacidade']}", "não aprovados", rid,
                     detalhe=f"{rid.split('-', 2)[-1]} `{rf['status_doc']}`{extra}")
        pend = []
        for p in rf["sugestoes"]:
            pq = pq_mod.get(p)
            if pq and (pq["decidido_doc"] or aprovado_rev(f"PQ:{p}")):
                continue
            if pq and pq_decidida_feedback(f"PQ:{p}"):
                pend.append(f"{p} (decidida na {onde(f'PQ:{p}')} com outra resposta; ajustar o RF e registrar no módulo)")
                bloqueio(f"PQ:{p}", "PQ", f"{p} — {pq['titulo'][:90]}", f"decidida na {onde(f'PQ:{p}')}; falta registrar no módulo e ajustar os RFs", rid)
                continue
            pend.append(p)
            bloqueio(f"PQ:{p}", "PQ", f"{p} — {(pq or {}).get('titulo', 'pergunta')[:90]}", "a confirmar", rid)
        ck("Requisito", "sugestoes", "Sem sugestão a confirmar", FALHA if pend else OK, ", ".join(pend))
        if not rf["ua_preenchido"]:
            ck("Requisito", "assistente", "Uso via assistente", FALHA, "uso-via-assistente da capacidade vazio (invariante 5 do AGENTS.md).")
            bloqueio(f"CAP:{rf['capacidade']}#ua", "CAP", f"{rf['capacidade']}: uso via assistente", "ausente", rid, True)
        elif rf["ua_ferramentas"] == 0:
            ck("Requisito", "assistente", "Uso via assistente", OK, "Capacidade sem ferramentas do assistente (justificado no documento).")
        else:
            ck("Requisito", "assistente", "Uso via assistente", OK if rf["ua_cita"] else AVISO,
               "" if rf["ua_cita"] else "O RF não é citado no uso-via-assistente da capacidade (pode ser só de interface).")
        # Casos de teste e camada (estratégia de testes §2.9, DEC-260 a DEC-262)
        ct_k = f"CT:{rid}"
        ct = checar_casos(rid, rf["historia"], rf["casos_bloco"], set(rf.get("comps_abrev", [])), sem_teste_ia.get(rid, set()))
        rf["casos"] = ct
        rf["casos_aprovados"] = aprovado_rev(ct_k)
        if not rf["casos_bloco"]:
            ck("Requisito", "casos", "Casos de teste com camada", CT_SEM_TABELA,
               "Sem a tabela **Casos de teste** (um caso por cenário, com unitário, mockado, screenshot ou E2E).")
            if CT_SEM_TABELA == FALHA:
                bloqueio(f"{ct_k}#ausente", "CT", f"{rid}: casos de teste", "ausentes", rid, True)
        elif ct["erros"]:
            ck("Requisito", "casos", "Casos de teste com camada", FALHA, "; ".join(ct["erros"][:6]) + ("…" if len(ct["erros"]) > 6 else ""))
            bloqueio(ct_k, "CT", f"Casos de teste de {rid}", "incoerentes com os cenários", rid)
        else:
            cob = ", ".join(f"{ROTULO_CAMADA[c]} {n}" for c, n in ct["cobertura"].items() if n)
            if rejeitado_rev(ct_k):
                ck("Requisito", "casos", "Casos de teste com camada", FALHA, f"Rejeitados na rodada {sit[ct_k]['rodada']}: {sit[ct_k]['feedback']}")
                bloqueio(ct_k, "CT", f"Casos de teste de {rid}", "rejeitados (retrabalho)", rid)
            elif invalidada(ct_k):
                ck("Requisito", "casos", "Casos de teste com camada", CT_NAO_APROVADO, f"{motivo_inv(ct_k)} ({cob})")
                if CT_NAO_APROVADO == FALHA:
                    bloqueio(ct_k, "CT", f"Casos de teste de {rid}", "alterados depois da aprovação", rid)
            elif aprovado_rev(ct_k):
                ck("Requisito", "casos", "Casos de teste com camada", AVISO if ct["avisos"] else OK,
                   f"aprovados na rodada {sit[ct_k]['rodada']}; cenários por camada: {cob}" + ("; " + "; ".join(ct["avisos"]) if ct["avisos"] else ""))
            else:
                ck("Requisito", "casos", "Casos de teste com camada", CT_NAO_APROVADO,
                   f"a aprovar; cenários por camada: {cob}" + ("; " + "; ".join(ct["avisos"]) if ct["avisos"] else ""))
                if CT_NAO_APROVADO == FALHA:
                    bloqueio(f"CTCAP:{rf['capacidade']}", "CT", f"Aprovação dos casos de teste da capacidade {rf['capacidade']}", "não aprovados", rid)
        ck("Requisito", "regras", "Regras de negócio", OK if rf["regras"] else AVISO,
           ", ".join(r["id"] for r in rf["regras"]) if rf["regras"] else "Nenhuma RN aponta para este RF.")
        arts, nao_a = rf.get("artefatos", []), []
        for nome in rf.get("artefatos_ausentes", []):
            nao_a.append(f"{nome} (pasta não encontrada)")
            bloqueio(f"ART:{nome}", "ART", f"Artefato {nome} (`{ART_DIR}/{nome}/` não existe)", "ausente", rid, True)
        for nome in arts:
            ak = f"ART:{nome}"
            a = itens[ak]
            if a.get("erros"):
                s_ = "; ".join(a["erros"])
            elif invalidada(ak):
                s_ = "alterado depois da aprovação"
            elif rejeitado_rev(ak):
                s_ = "rejeitado (retrabalho)"
            elif a["status_doc"] != "aprovado":
                s_ = f"`{a['status_doc']}`" + ("; aprovado na revisão, falta propagar" if aprovado_rev(ak) else "")
            else:
                continue
            nao_a.append(f"{nome} ({s_})")
            bloqueio(ak, "ART", f"Artefato {a['id']} — {a['titulo']}", s_, rid)
        if arts or nao_a:
            ck("Requisito", "artefatos", "Artefatos anexos aprovados", FALHA if nao_a else OK, ", ".join(nao_a) if nao_a else ", ".join(arts))
        else:
            ck("Requisito", "artefatos", "Artefatos anexos aprovados", NA, "O RF não tem artefato anexo.")

        # Arquitetura
        if not mtz:
            ck("Arquitetura", "matriz", "Linha na matriz de rastreabilidade", FALHA, MATRIZ)
            bloqueio(f"MATRIZ:{rid}", "MATRIZ", f"{rid}: linha na matriz de rastreabilidade", "ausente", rid, True)
        else:
            ck("Arquitetura", "matriz", "Linha na matriz de rastreabilidade", OK)
        adrs = re.findall(r"ADR-\d{4}", mtz.get("adr", ""))
        rf["adrs"] = adrs
        if not mtz:
            ck("Arquitetura", "adr", "ADRs aprovados", NA)
        elif not adrs and mtz.get("adr", "").strip().lower().startswith("n/a ("):
            # "n/a (decidido em …)": decisão registrada de que nenhum ADR se aplica ao RF
            ck("Arquitetura", "adr", "ADRs aprovados", NA, mtz["adr"].strip())
        elif not adrs:
            ck("Arquitetura", "adr", "ADRs aprovados", AVISO, "Nenhum ADR na matriz.")
        else:
            nao = []
            for aid in adrs:
                a = itens.get(f"ADR:{aid}")
                if not a:
                    nao.append(f"{aid} (não encontrado)")
                    bloqueio(f"ADR:{aid}", "ADR", f"{aid} (arquivo não encontrado)", "ausente", rid, True)
                elif invalidada(f"ADR:{aid}"):
                    nao.append(f"{aid} (alterado depois da aprovação)")
                    bloqueio(f"ADR:{aid}", "ADR", f"{aid} — {a['titulo']}", "alterado depois da aprovação", rid)
                elif a["status_fm"] != "aprovado":
                    s = a["status_doc"]
                    if aprovado_rev(f"ADR:{aid}"):
                        s += "; aprovado na revisão, falta propagar"
                    nao.append(f"{aid} ({s})")
                    bloqueio(f"ADR:{aid}", "ADR", f"{aid} — {a['titulo']}", s, rid)
            ck("Arquitetura", "adr", "ADRs aprovados", FALHA if nao else OK, ", ".join(nao) if nao else ", ".join(adrs))
        ctxt = mtz.get("contratos", "")
        contratos = sorted(set(re.findall(r"(?:CMD|QRY|EVT)-\w+", ctxt)))
        rf["contratos"] = contratos
        if not mtz:
            ck("Arquitetura", "contratos", "Contratos no catálogo", NA)
            ck("Arquitetura", "schema", "Schema em codigo/contratos", NA)
        elif re.search(r"pendente|lacuna", ctxt, re.I):
            ck("Arquitetura", "contratos", "Contratos no catálogo", FALHA, ctxt)
            marca = "; ".join(sorted(set(re.findall(r"pendente \([^)]*\)|\(lacuna\)", ctxt)))) or ctxt[:60]
            bloqueio(f"CAT:{inv['sigla']}", "CONTRATO", f"Contratos CQRS no catálogo (`{CATALOGOS}`)", "pendente / lacuna", rid, True, detalhe=marca)
            ck("Arquitetura", "schema", "Schema em codigo/contratos", NA)
        elif not contratos:
            ck("Arquitetura", "contratos", "Contratos no catálogo", NA, "Sem contrato (fluxo só de cliente).")
            ck("Arquitetura", "schema", "Schema em codigo/contratos", NA)
        else:
            fora = [c for c in contratos if c not in inv["contratos_catalogo"]]
            for c in fora:
                bloqueio(f"CONTRATO:{c}", "CONTRATO", f"{c} (fora do catálogo)", "ausente", rid, True)
            ck("Arquitetura", "contratos", "Contratos no catálogo", FALHA if fora else OK, ", ".join(fora) if fora else ", ".join(contratos))
            sem_schema = [c for c in contratos if c.split("-", 1)[1] not in inv["_schemas"]]
            for c in sem_schema:
                bloqueio("SCHEMA", "SCHEMA", f"Schemas JSON dos contratos em `{CONTRATOS_DIR}/<servico>/`", "ausentes", rid, True, detalhe=c)
            ck("Arquitetura", "schema", "Schema em codigo/contratos", FALHA if sem_schema else OK,
               ("Sem schema: " + ", ".join(sem_schema)) if sem_schema else "")
        rnfs = sorted(set(re.findall(r"RNF-[A-Z0-9-]+-\d{3}", mtz.get("rnf", ""))))
        sem_rnf = [x for x in rnfs if x not in inv["_rnf_definidos"]]
        ck("Arquitetura", "rnf", "RNF citados existem", NA if not rnfs else (AVISO if sem_rnf else OK),
           ("Não encontrados em 02: " + ", ".join(sem_rnf)) if sem_rnf else ", ".join(rnfs))
        rf["rnfs"] = rnfs

        # Design
        comps_mtz = {x.strip() for x in re.split(r"[,;]", mtz.get("componentes", ""))}
        tem_ui = bool(comps_mtz & UI_COMPONENTES) if mtz else True
        tela_txt = mtz.get("tela", "")
        padrao_so = bool(re.search(r"padr[ãa]o do sistema", tela_txt, re.I))
        sem_tela = bool(re.search(r"\bsem tela\b", tela_txt, re.I))
        if sem_tela and not telas_por_rf.get(rid):
            tem_ui = False
        rf_telas = telas_por_rf.get(rid, [])
        rf["telas"] = rf_telas
        rf["fluxos"] = fluxos_por_rf.get(rid, [])
        if not tem_ui or (padrao_so and not rf_telas):
            ck("Design", "tela", "Tela desenhada", NA, "Sem interface própria" if not tem_ui else "Padrão do sistema")
            ck("Design", "tela_aprovada", "Telas aprovadas", NA)
            ck("Design", "tamanhos", "Layouts por tamanho de tela", NA)
            ck("Design", "componentes", "Componentes aprovados", NA)
        elif not rf_telas and inv.get("telas_externas", {}).get(rid):
            ext = inv["telas_externas"][rid]
            ck("Design", "tela", "Tela desenhada", OK, ", ".join(f"{t['nome']} (tela de {t['modulo']}, DEC-314)" for t in ext))
            ck("Design", "tela_aprovada", "Telas aprovadas", OK, "aprovadas no módulo dono")
            sem_tam = [f"{t['nome']} (falta {', '.join(TAMANHOS[z][0] for z in TAMANHOS if z not in t['tamanhos'])})"
                       for t in ext if any(z not in t["tamanhos"] for z in TAMANHOS)]
            ck("Design", "tamanhos", "Layouts por tamanho de tela", FALHA if sem_tam else OK,
               "; ".join(sem_tam) if sem_tam else "celular, foldable, tablet e web declarados em todas as telas")
            ck("Design", "componentes", "Componentes aprovados", NA, "conferidos na revisão do módulo dono da tela")
        elif not rf_telas:
            ck("Design", "tela", "Tela desenhada", FALHA, f"Nenhuma tela em {TELA_DIR}/<etapa>/{inv['slug']}/ cita o RF. Matriz: {tela_txt or '—'}")
            bloqueio(f"TELA-AUSENTE:{rf['capacidade']}", "TELA", f"Telas da capacidade {rf['capacidade']} (não desenhadas)", "ausentes", rid, True,
                     detalhe=f"{rid.split('-', 2)[-1]} {rf['titulo']}")
            ck("Design", "tela_aprovada", "Telas aprovadas", NA)
            ck("Design", "tamanhos", "Layouts por tamanho de tela", NA)
            ck("Design", "componentes", "Componentes aprovados", NA)
        else:
            ck("Design", "tela", "Tela desenhada", OK, ", ".join(t.split("/")[-1] for t in rf_telas))
            nao_t, nao_c = [], []
            for tk in rf_telas:
                t = itens[f"TELA:{tk}"]
                if t["etapa"] != "3-aprovado" or invalidada(f"TELA:{tk}"):
                    s = t["status_doc"] + ("; aprovada na revisão, falta mover" if aprovado_rev(f"TELA:{tk}") else "")
                    if rejeitado_rev(f"TELA:{tk}"):
                        s = "rejeitada (retrabalho)"
                    if invalidada(f"TELA:{tk}"):
                        s = "alterada depois da aprovação"
                    nao_t.append(f"{t['nome']} ({s})")
                    bloqueio(f"TELA:{tk}", "TELA", f"Tela {t['nome']}", s, rid)
                for c in t["componentes"]:
                    cinfo = itens.get(f"COMP:{c}")
                    if not cinfo:
                        nao_c.append(f"{c} (sem pasta)")
                        bloqueio(f"COMP:{c}", "COMP", f"Componente {c} (sem pasta)", "ausente", rid, True)
                    elif cinfo["etapa"] != "3-aprovado" or invalidada(f"COMP:{c}"):
                        s = cinfo["status_doc"] + ("; aprovado na revisão, falta mover" if aprovado_rev(f"COMP:{c}") else "")
                        if rejeitado_rev(f"COMP:{c}"):
                            s = "rejeitado (retrabalho)"
                        if invalidada(f"COMP:{c}"):
                            s = "alterado depois da aprovação"
                        if c not in [x.split(" ")[0] for x in nao_c]:
                            nao_c.append(f"{c} ({s})")
                        bloqueio(f"COMP:{c}", "COMP", f"Componente {c}", s, rid)
            ck("Design", "tela_aprovada", "Telas aprovadas", FALHA if nao_t else OK, ", ".join(nao_t))
            sem_tam = []
            for tk in rf_telas:
                falta = [TAMANHOS[z][0] for z in TAMANHOS if z not in itens[f"TELA:{tk}"].get("tamanhos", [])]
                if falta:
                    sem_tam.append(f"{tk.split('/')[-1]} (falta {', '.join(falta)})")
            ck("Design", "tamanhos", "Layouts por tamanho de tela", FALHA if sem_tam else OK,
               "; ".join(sem_tam) if sem_tam else "celular, foldable, tablet e web declarados em todas as telas")
            ck("Design", "componentes", "Componentes aprovados", FALHA if nao_c else OK,
               ", ".join(nao_c) if len(nao_c) <= 6 else f"{len(nao_c)} componentes não aprovados")
        if not tem_ui:
            ck("Design", "fluxo", "Fluxo aprovado", NA)
        elif not rf["fluxos"]:
            ck("Design", "fluxo", "Fluxo aprovado", AVISO, "Nenhum fluxo cita o RF.")
        else:
            def fluxo_sit(fk: str) -> str:
                return "alterado depois da aprovação" if invalidada(f"FLUXO:{fk}") else itens[f"FLUXO:{fk}"]["status_doc"]

            def fluxo_ok(fk: str) -> bool:
                return itens[f"FLUXO:{fk}"]["etapa"] == "3-aprovado" and not invalidada(f"FLUXO:{fk}")

            nao_f = [f"{itens[f'FLUXO:{fk}']['nome']} ({fluxo_sit(fk)})" for fk in rf["fluxos"] if not fluxo_ok(fk)]
            for fk in rf["fluxos"]:
                if not fluxo_ok(fk):
                    bloqueio(f"FLUXO:{fk}", "FLUXO", f"Fluxo {itens[f'FLUXO:{fk}']['nome']}", fluxo_sit(fk), rid)
            ck("Design", "fluxo", "Fluxo aprovado", AVISO if nao_f else OK, ", ".join(nao_f))

        falhas = sum(1 for c in cks if c["status"] == FALHA)
        avisos = sum(1 for c in cks if c["status"] == AVISO)
        resultado_rf.append({"id": rid, "titulo": rf["titulo"], "capacidade": rf["capacidade"], "checks": cks,
                             "falhas": falhas, "avisos": avisos, "pronto": falhas == 0})

    # Módulo
    mod_item = itens[f"MOD:{inv['modulo']}"]
    pqs_abertas = [v for v in itens.values() if v["tipo"] == "PQ" and not v["decidido_doc"] and not aprovado_rev(f"PQ:{v['id']}")
                   and not pq_decidida_feedback(f"PQ:{v['id']}")]
    for v in pqs_abertas:
        bloqueios.setdefault(f"PQ:{v['id']}", {"chave": f"PQ:{v['id']}", "tipo": "PQ", "rotulo": f"{v['id']} — {v['titulo'][:90]}",
                                              "situacao": "a confirmar", "rfs": [], "ausente": False})
        for rid in v["rfs"]:
            if rid in inv["rfs"] and rid not in bloqueios[f"PQ:{v['id']}"]["rfs"]:
                bloqueios[f"PQ:{v['id']}"]["rfs"].append(rid)
    ordem_tipo = {"PQ": 0, "RF": 1, "CT": 1.5, "ART": 2, "MATRIZ": 3, "ADR": 4, "CONTRATO": 5, "SCHEMA": 6, "COMP": 7, "TELA": 8, "FLUXO": 9, "CAP": 10}
    lista_bloq = sorted(bloqueios.values(), key=lambda b: (-len(b["rfs"]), ordem_tipo.get(b["tipo"], 99), b["rotulo"]))

    por_tipo: dict[str, dict] = {}
    for k, v in itens.items():
        t = v["tipo"]
        d = por_tipo.setdefault(t, {"total": 0, "aprovado": 0, "em_revisao": 0, "rascunho": 0, "rejeitado": 0, "rev_aprovado": 0})
        d["total"] += 1
        if invalidada(k):
            d["em_revisao"] += 1
            d["invalidado"] = d.get("invalidado", 0) + 1
        elif t in ("COMP", "TELA", "FLUXO"):
            d[{"3-aprovado": "aprovado", "2-em-revisao": "em_revisao", "1-rascunho": "rascunho"}[v["etapa"]]] += 1
        elif t == "ADR":
            d["aprovado" if v["status_fm"] == "aprovado" else "em_revisao"] += 1
        elif t == "PQ":
            d["aprovado" if v["decidido_doc"] or aprovado_rev(k) or pq_decidida_feedback(k) else "em_revisao"] += 1
        elif t == "RF":
            d["aprovado" if v["status_doc"] in ("aprovado", "implementado") or aprovado_rev(k) else ("rascunho" if v["status_doc"] == "rascunho" else "em_revisao")] += 1
        else:
            d["aprovado" if v["status_doc"] in ("aprovado", "implementado") or aprovado_rev(k) else "em_revisao"] += 1
        if rejeitado_rev(k):
            d["rejeitado"] += 1
        if aprovado_rev(k):
            d["rev_aprovado"] += 1

    prontos = sum(1 for r in resultado_rf if r["pronto"])
    contagem_checks: dict[str, int] = {}
    for r in resultado_rf:
        for c in r["checks"]:
            if c["status"] == FALHA:
                contagem_checks[c["rotulo"]] = contagem_checks.get(c["rotulo"], 0) + 1
    # Tela ou fluxo aprovado cujo RF mudou (ou foi aprovado) depois: o protótipo precisa ser atualizado antes de
    # implementar (decisão DEC-003, BKL-007). Com `rfs_hash` gravado na aprovação, compara hashes; sem ele
    # (aprovações antigas), compara a rodada de aprovação do RF com a da tela.
    a_atualizar = []
    for k, v in itens.items():
        if v["tipo"] not in ("TELA", "FLUXO") or invalidada(k) or not (v.get("etapa") == "3-aprovado" or aprovado_rev(k)):
            continue
        reg = est.get("itens", {}).get(k) or {}
        for rid in v.get("rfs", []):
            rv = itens.get(f"RF:{rid}")
            if not rv:
                continue
            motivo = ""
            if rid in (reg.get("rfs_hash") or {}):
                if reg["rfs_hash"][rid] and reg["rfs_hash"][rid] != rv["hash"]:
                    motivo = f"RF alterado depois da aprovação da tela ({reg['rfs_hash'][rid][:8]} → {rv['hash'][:8]})"
            elif reg.get("decisao") == "aprovado":
                rr = est.get("itens", {}).get(f"RF:{rid}") or {}
                if rr.get("decisao") == "aprovado" and (rr.get("data", ""), rr.get("rodada", "")) > (reg.get("data", ""), reg.get("rodada", "")):
                    motivo = f"RF aprovado em {rr.get('rodada') or rr.get('data')}, depois da tela ({reg.get('rodada') or reg.get('data')})"
            if motivo:
                a_atualizar.append({"chave": k, "tipo": v["tipo"], "id": v["id"], "rf": rid, "motivo": motivo})
    alteradas = [{"chave": k, "tipo": v["tipo"], "id": v["id"], "titulo": v.get("titulo", ""), "decisao": sit[k]["decisao"], "rodada": sit[k]["rodada"],
                  "invalida_aprovacao": sit[k]["decisao"] == "aprovado"}
                 for k, v in itens.items() if sit[k]["decisao"] and sit[k]["alterado"]]
    return {
        "modulo": inv["modulo"], "titulo": inv["titulo"], "sigla": inv["sigla"], "data": hoje(), "gerado_em": agora(),
        "total_rf": len(resultado_rf), "prontos": prontos,
        "percentual": round(100 * prontos / len(resultado_rf), 1) if resultado_rf else 0.0,
        "rfs": resultado_rf, "bloqueios": lista_bloq, "por_tipo": por_tipo, "falhas_por_check": contagem_checks,
        "pqs_abertas": [{"id": v["id"], "titulo": v["titulo"], "sugestao": v["sugestao"]} for v in pqs_abertas],
        "adiadas": inv["adiadas"], "avisos": inv["avisos"], "revisao_adiada": mod_item.get("revisao_adiada"),
        "alterados_desde_decisao": alteradas,
        "telas_a_atualizar": a_atualizar,
        "resolvidos": resolvidos,
    }


# --------------------------------------------------------------- markdown → html

def md_inline(t: str, ctx: dict) -> str:
    codigos: list[str] = []

    def guarda(m):
        codigos.append("<code>" + html.escape(m.group(1)) + "</code>")
        return f"\x00{len(codigos) - 1}\x00"

    t = re.sub(r"`([^`]+)`", guarda, t)
    t = html.escape(t, quote=False)

    def link(m):
        texto, alvo = m.group(1), m.group(2)
        return f'<a href="{html.escape(resolver_href(alvo, ctx), quote=True)}" target="_blank" rel="noopener">{texto}</a>'

    t = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link, t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", t)
    t = re.sub(r"\x00(\d+)\x00", lambda m: codigos[int(m.group(1))], t)
    return t


def resolver_href(alvo: str, ctx: dict) -> str:
    if re.match(r"^(https?:|mailto:|#)", alvo):
        return alvo
    caminho, _, ancora = alvo.partition("#")
    if not caminho:
        return alvo
    destino = posixpath.normpath(posixpath.join(posixpath.dirname(ctx["fonte"]), caminho))
    return rel_link(destino, ctx["saida"]) + (f"#{ancora}" if ancora else "")


def md_html(md: str, fonte: str, saida: str, rebaixar: int = 1) -> str:
    """Conversor de Markdown suficiente para os documentos do repositório."""
    ctx = {"fonte": fonte, "saida": saida}
    _, md = separar_fm(md)
    linhas = md.splitlines()
    out: list[str] = []
    i = 0
    para: list[str] = []
    lista: list[str] = []
    tipo_lista = ""

    def fecha_para():
        if para:
            out.append("<p>" + md_inline(" ".join(para), ctx) + "</p>")
            para.clear()

    def fecha_lista():
        nonlocal tipo_lista
        if lista:
            out.append(f"<{tipo_lista}>" + "".join(f"<li>{md_inline(x, ctx)}</li>" for x in lista) + f"</{tipo_lista}>")
            lista.clear()
        tipo_lista = ""

    while i < len(linhas):
        ln = linhas[i]
        if ln.strip().startswith("```"):
            fecha_para(); fecha_lista()
            lang = ln.strip()[3:].strip()
            j = i + 1
            bloco = []
            while j < len(linhas) and not linhas[j].strip().startswith("```"):
                bloco.append(linhas[j])
                j += 1
            out.append(f'<pre class="code lang-{html.escape(lang or "txt")}"><code>' + html.escape("\n".join(bloco)) + "</code></pre>")
            i = j + 1
            continue
        m = re.match(r"^(#{1,6})\s+(.*)$", ln)
        if m:
            fecha_para(); fecha_lista()
            n = min(6, len(m.group(1)) + rebaixar)
            out.append(f"<h{n}>{md_inline(m.group(2), ctx)}</h{n}>")
            i += 1
            continue
        if ln.lstrip().startswith("|") and i + 1 < len(linhas) and re.match(r"^\s*\|?\s*:?-{2,}", linhas[i + 1]):
            fecha_para(); fecha_lista()
            cab = celulas(ln)
            j = i + 2
            corpo = []
            while j < len(linhas) and linhas[j].lstrip().startswith("|"):
                corpo.append(celulas(linhas[j]))
                j += 1
            h = "<div class='tw'><table><thead><tr>" + "".join(f"<th>{md_inline(c, ctx)}</th>" for c in cab) + "</tr></thead><tbody>"
            for c in corpo:
                h += "<tr>" + "".join(f"<td>{md_inline(x, ctx)}</td>" for x in c) + "</tr>"
            out.append(h + "</tbody></table></div>")
            i = j
            continue
        if ln.startswith(">"):
            fecha_para(); fecha_lista()
            bloco = []
            while i < len(linhas) and linhas[i].startswith(">"):
                bloco.append(linhas[i].lstrip(">").strip())
                i += 1
            out.append("<blockquote>" + md_inline(" ".join(bloco), ctx) + "</blockquote>")
            continue
        m = re.match(r"^\s*([-*]|\d+\.)\s+(.*)$", ln)
        if m:
            fecha_para()
            t = "ol" if m.group(1)[0].isdigit() else "ul"
            if tipo_lista and tipo_lista != t:
                fecha_lista()
            tipo_lista = t
            lista.append(m.group(2))
            i += 1
            continue
        if not ln.strip():
            fecha_para(); fecha_lista()
            i += 1
            continue
        if lista and ln.startswith("  "):
            lista[-1] += " " + ln.strip()
            i += 1
            continue
        fecha_lista()
        para.append(ln.strip())
        i += 1
    fecha_para(); fecha_lista()
    return "\n".join(out)


def esc(x) -> str:
    return html.escape(str(x if x is not None else ""), quote=True)


# ------------------------------------------------------------------ estilos

CSS = r"""
:root{--bg:#f6f4ef;--surface:#fff;--ink:#1f2a27;--muted:#5d6b66;--line:#e2ded4;--brand:#2f5d50;--brand-soft:#e3eee9;
--rose:#c97b7b;--rose-soft:#f8e9e7;--ok:#2e7d4f;--ok-soft:#e1f2e7;--warn:#a26a00;--warn-soft:#fbf0d9;--fail:#b3261e;--fail-soft:#fbe4e2;
--na:#8a948f;--na-soft:#eef0ef;--radius:12px;--font:"DM Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
@media (prefers-color-scheme:dark){:root{--bg:#141a18;--surface:#1d2522;--ink:#e7ece9;--muted:#9fb0a9;--line:#2f3a36;--brand:#8cc3b0;
--brand-soft:#23352f;--rose:#e3a3a3;--rose-soft:#3a2828;--ok:#7fd3a0;--ok-soft:#1f3328;--warn:#f0c06a;--warn-soft:#3a3020;--fail:#ff9c94;
--fail-soft:#3d2422;--na:#8a948f;--na-soft:#252c29}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 var(--font)}
a{color:var(--brand)}code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.86em;background:var(--na-soft);padding:.05em .35em;border-radius:5px}
pre.code{background:var(--na-soft);padding:12px;border-radius:8px;overflow:auto;font-size:12.5px;line-height:1.45}pre.code code{background:none;padding:0}
header.top{position:sticky;top:0;z-index:20;background:var(--surface);border-bottom:1px solid var(--line);padding:12px 24px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
header.top h1{font-size:18px;margin:0;font-weight:700}header.top .sub{color:var(--muted);font-size:13px}
main{max-width:1320px;margin:0 auto;padding:24px}
h2{font-size:20px;margin:32px 0 12px}h3{font-size:16px;margin:20px 0 8px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}
.kpi{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:14px}
.kpi .v{font-size:28px;font-weight:700;line-height:1.1}.kpi .l{color:var(--muted);font-size:13px}
.bar{height:8px;border-radius:99px;background:var(--na-soft);overflow:hidden;display:flex}.bar>span{display:block;height:100%}
.tw{overflow:auto}table{border-collapse:collapse;width:100%;background:var(--surface);font-size:13.5px}
th,td{border:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}th{background:var(--na-soft);font-weight:600}
.pill{display:inline-block;padding:1px 8px;border-radius:99px;font-size:12px;font-weight:600;white-space:nowrap;border:1px solid transparent}
.ok{background:var(--ok-soft);color:var(--ok)}.aviso{background:var(--warn-soft);color:var(--warn)}.falha{background:var(--fail-soft);color:var(--fail)}
.na{background:var(--na-soft);color:var(--na)}.brand{background:var(--brand-soft);color:var(--brand)}.rose{background:var(--rose-soft);color:var(--rose)}
.muted{color:var(--muted)}.small{font-size:12.5px}
td.c{text-align:center;width:34px;padding:4px}td.c span{display:inline-block;width:18px;height:18px;border-radius:5px}
td.c .ok{background:var(--ok)}td.c .aviso{background:var(--warn)}td.c .falha{background:var(--fail)}td.c .na{background:var(--line)}
details.rf{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);margin:8px 0;padding:0}
details.rf>summary{cursor:pointer;padding:10px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
details.rf>div{padding:0 14px 12px}
.legend span{margin-right:10px}
blockquote{margin:8px 0;padding:8px 12px;border-left:4px solid var(--rose);background:var(--rose-soft);border-radius:0 8px 8px 0}
"""


def pagina(titulo: str, corpo: str, extra_css: str = "", script: str = "") -> str:
    return (f"<!DOCTYPE html>\n<html lang=\"pt-BR\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
            f"<title>{esc(titulo)}</title><style>{CSS}{extra_css}</style></head><body>{corpo}"
            f"{('<script>' + script + '</script>') if script else ''}</body></html>\n")


def pill_pronto(r: dict, rot: str) -> str:
    if r["pronto"]:
        return f"<span class='pill ok'>{rot}</span>"
    return f"<span class='pill falha'>{r['falhas']} falta(s)</span>"


def pill_status(st: str) -> str:
    return f'<span class="pill {st}">{ {"ok": "ok", "aviso": "aviso", "falha": "falta", "na": "n/a"}[st] }</span>'


# ---------------------------------------------------------------- HTML: auditoria

def html_auditoria(inv: dict, aud: dict, historico: list[dict], saida_dir: str) -> str:
    mod = inv["modulo"]
    pt = aud["por_tipo"]

    def kpi_tipo(t: str) -> str:
        d = pt.get(t)
        if not d:
            return ""
        tot = d["total"] or 1
        return (f'<div class="kpi"><div class="v">{d["aprovado"]}<span class="muted small"> / {d["total"]}</span></div>'
                f'<div class="l">{ROTULO_KPI[t]}</div><div class="bar" style="margin-top:8px">'
                f'<span style="width:{100*d["aprovado"]/tot}%;background:var(--ok)"></span>'
                f'<span style="width:{100*d["rejeitado"]/tot}%;background:var(--fail)"></span></div>'
                + (f'<div class="small muted" style="margin-top:4px">{d["rejeitado"]} rejeitado(s) em revisão</div>' if d["rejeitado"] else "") + "</div>")

    corpo = [f'<header class="top"><div><h1>Auditoria de prontidão — {esc(aud["titulo"])}</h1>'
             f'<div class="sub">{esc(mod)} · gerada em {esc(aud["gerado_em"])} · '
             f'<code>{esc(PASTA_REV)}/_ferramentas/revisao_requisitos.py auditar {esc(mod)}</code></div></div></header><main>']
    if aud["revisao_adiada"]:
        corpo.append('<blockquote>O README do módulo registra que a revisão do módulo foi <strong>adiada pelo responsável</strong>. '
                     'Esta auditoria mostra o que ainda falta para retomá-la.</blockquote>')
    corpo.append('<h2>Resumo</h2><div class="cards">')
    corpo.append(f'<div class="kpi"><div class="v">{aud["prontos"]}<span class="muted small"> / {aud["total_rf"]}</span></div>'
                 f'<div class="l">RFs prontos para desenvolvimento ({aud["percentual"]}%)</div>'
                 f'<div class="bar" style="margin-top:8px"><span style="width:{aud["percentual"]}%;background:var(--brand)"></span></div></div>')
    for t in ["RF", "ART", "PQ", "ADR", "COMP", "TELA", "FLUXO"]:
        corpo.append(kpi_tipo(t))
    corpo.append(f'<div class="kpi"><div class="v">{len(aud["bloqueios"])}</div><div class="l">Artefatos bloqueando</div></div>')
    corpo.append("</div>")
    corpo.append('<p class="small muted">Um RF está <strong>pronto para desenvolvimento</strong> quando não tem nenhuma verificação em <span class="pill falha">falta</span>: '
                 'história com Gherkin, RF aprovado, artefatos anexos aprovados, sem sugestão a confirmar, uso via assistente, linha na matriz, ADRs aprovados, contratos no catálogo e com schema, '
                 'telas e componentes em <code>3-aprovado/</code> (critérios de passagem do <code>AGENTS.md</code> §4 e ciclo do <code>05-design/README.md</code>). '
                 '<span class="pill aviso">aviso</span> não bloqueia.</p>')

    if len(historico) > 1:
        corpo.append("<h3>Evolução</h3><div class='tw'><table><thead><tr><th>Data</th><th>RFs prontos</th><th>%</th><th>Artefatos bloqueando</th><th>Aprovados (RF/ADR/Comp/Tela/Fluxo)</th></tr></thead><tbody>")
        for h in historico:
            ap = h.get("aprovados", {})
            corpo.append(f"<tr><td>{esc(h['data'])}</td><td>{h['prontos']} / {h['total_rf']}</td><td><div class='bar' style='width:140px'><span style='width:{h['percentual']}%;background:var(--brand)'></span></div> {h['percentual']}%</td>"
                         f"<td>{h['bloqueios']}</td><td>{ap.get('RF',0)} / {ap.get('ADR',0)} / {ap.get('COMP',0)} / {ap.get('TELA',0)} / {ap.get('FLUXO',0)}</td></tr>")
        corpo.append("</tbody></table></div>")

    # bloqueios por artefato
    corpo.append("<h2>O que falta, por artefato</h2><p class='small muted'>Ordenado pelo número de RFs que cada artefato destrava. "
                 "<span class='pill falha'>ausente</span> = o artefato não existe; os demais existem e aguardam aprovação ou retrabalho.</p>")
    corpo.append("<div class='tw'><table><thead><tr><th>#</th><th>Tipo</th><th>Artefato</th><th>Situação</th><th>RFs bloqueados</th></tr></thead><tbody>")
    for n, b in enumerate(aud["bloqueios"], 1):
        rfs = ", ".join(f'<a href="#{esc(r)}">{esc(r.split("-", 2)[-1])}</a>' for r in sorted(b["rfs"])) or "<span class='muted'>módulo</span>"
        corpo.append(f"<tr><td>{n}</td><td><span class='pill brand'>{esc(b['tipo'])}</span></td><td>{md_inline(b['rotulo'], {'fonte': '', 'saida': ''})}</td>"
                     f"<td>{('<span class=' + chr(39) + 'pill falha' + chr(39) + '>ausente</span> ') if b['ausente'] else ''}{md_inline(b['situacao'], {'fonte': '', 'saida': ''})}"
                     f"{('<div class=' + chr(39) + 'small muted' + chr(39) + '>' + md_inline(', '.join(b['detalhes']), {'fonte': '', 'saida': ''}) + '</div>') if b.get('detalhes') else ''}</td>"
                     f"<td class='small'><strong>{len(b['rfs'])}</strong> · {rfs}</td></tr>")
    corpo.append("</tbody></table></div>")

    if aud["falhas_por_check"]:
        corpo.append("<h3>Falhas por verificação</h3><div class='tw'><table><thead><tr><th>Verificação</th><th>RFs</th></tr></thead><tbody>")
        for k, v in sorted(aud["falhas_por_check"].items(), key=lambda x: -x[1]):
            corpo.append(f"<tr><td>{esc(k)}</td><td>{v}</td></tr>")
        corpo.append("</tbody></table></div>")

    # matriz RF x verificação
    chaves = []
    for r in aud["rfs"]:
        for c in r["checks"]:
            if (c["grupo"], c["chave"], c["rotulo"]) not in [(a, b, d) for a, b, d in chaves] and c["chave"] not in [b for _, b, _ in chaves]:
                chaves.append((c["grupo"], c["chave"], c["rotulo"]))
    corpo.append("<h2>Matriz de prontidão</h2><p class='legend small'><span><span class='pill ok'>ok</span></span><span><span class='pill aviso'>aviso</span></span>"
                 "<span><span class='pill falha'>falta</span></span><span><span class='pill na'>n/a</span></span> Passe o mouse para ver o detalhe.</p>")
    corpo.append("<div class='tw'><table><thead><tr><th>RF</th><th>Título</th>" + "".join(f"<th title='{esc(g)}' class='small'>{esc(rot)}</th>" for g, _, rot in chaves) + "<th>Pronto</th></tr></thead><tbody>")
    cap_atual = None
    for r in aud["rfs"]:
        if r["capacidade"] != cap_atual:
            cap_atual = r["capacidade"]
            corpo.append(f"<tr><th colspan='{len(chaves) + 3}'>Capacidade {esc(cap_atual)}</th></tr>")
        mapa = {c["chave"]: c for c in r["checks"]}
        cel = ""
        for _, k, _ in chaves:
            c = mapa.get(k)
            if c:
                cel += f"<td class='c' title='{esc(c['rotulo'] + (': ' + c['detalhe'] if c['detalhe'] else ''))}'><span class='{c['status']}'></span></td>"
            else:
                cel += "<td class='c'><span class='na'></span></td>"
        corpo.append(f"<tr><td><a href='#{esc(r['id'])}'>{esc(r['id'])}</a></td><td>{esc(r['titulo'])}</td>{cel}"
                     "<td>" + pill_pronto(r, "sim") + "</td></tr>")
    corpo.append("</tbody></table></div>")

    # detalhe por RF
    corpo.append("<h2>Detalhe por requisito</h2>")
    for r in aud["rfs"]:
        rf = inv["itens"][f"RF:{r['id']}"]
        rel = []
        if rf.get("adrs"):
            rel.append("ADRs: " + ", ".join(rf["adrs"]))
        if rf.get("contratos"):
            rel.append("Contratos: " + ", ".join(rf["contratos"]))
        if rf.get("telas"):
            rel.append("Telas: " + ", ".join(t.split("/")[-1] for t in rf["telas"]))
        if rf.get("fluxos"):
            rel.append("Fluxos: " + ", ".join(t.split("/")[-1] for t in rf["fluxos"]))
        corpo.append(f"<details class='rf' id='{esc(r['id'])}'><summary><strong>{esc(r['id'])}</strong> {esc(r['titulo'])} "
                     + pill_pronto(r, "pronto") + (" <span class='pill aviso'>%d aviso(s)</span>" % r["avisos"] if r["avisos"] else "") + "</summary><div>"
                     f"<p class='small muted'>{esc(' · '.join(rel))}</p><table><thead><tr><th>Grupo</th><th>Verificação</th><th>Situação</th><th>Detalhe</th></tr></thead><tbody>")
        for c in r["checks"]:
            corpo.append(f"<tr><td>{esc(c['grupo'])}</td><td>{esc(c['rotulo'])}</td><td>{pill_status(c['status'])}</td><td class='small'>{md_inline(c['detalhe'], {'fonte': '', 'saida': ''})}</td></tr>")
        corpo.append("</tbody></table></div></details>")

    if aud["pqs_abertas"]:
        corpo.append("<h2>Perguntas em aberto do módulo (a confirmar)</h2><div class='tw'><table><thead><tr><th>ID</th><th>Pergunta</th><th>Sugestão registrada</th></tr></thead><tbody>")
        for p in aud["pqs_abertas"]:
            corpo.append(f"<tr><td>{esc(p['id'])}</td><td>{md_inline(p['titulo'], {'fonte':'','saida':''})}</td><td>{md_inline(p['sugestao'], {'fonte':'','saida':''})}</td></tr>")
        corpo.append("</tbody></table></div>")
    if aud["adiadas"]:
        corpo.append(f"<h2>Decisões adiadas relacionadas</h2><p class='small muted'>De <code>{ADIADAS}</code>: leve ao responsável antes de implementar.</p>"
                     "<div class='tw'><table><thead><tr><th>ID</th><th>Item</th><th>O que falta decidir</th><th>Estado</th></tr></thead><tbody>")
        for a in aud["adiadas"]:
            corpo.append(f"<tr><td>{esc(a['id'])}</td><td>{md_inline(a['item'], {'fonte':'','saida':''})}</td><td class='small'>{md_inline(a['falta'], {'fonte':'','saida':''})}</td><td>{md_inline(a['estado'], {'fonte':'','saida':''})}</td></tr>")
        corpo.append("</tbody></table></div>")
    if aud["alterados_desde_decisao"]:
        corpo.append("<h2>Alterados depois da última decisão</h2><p class='small muted'>O conteúdo mudou depois de aprovado ou rejeitado: precisa de nova revisão.</p><ul>")
        for a in aud["alterados_desde_decisao"]:
            inv_txt = " — <strong>aprovação invalidada</strong> (`reabrir --propagar` volta o status; registros de validação ficam ⚠ revalidar)" if a.get("invalida_aprovacao") else ""
            corpo.append(f"<li><strong>{esc(a['id'])}</strong> {esc(a['titulo'])} — {esc(a['decisao'])} na rodada {esc(a['rodada'])}{inv_txt}</li>")
        corpo.append("</ul>")
    if aud.get("telas_a_atualizar"):
        corpo.append("<h2>Telas a atualizar (requisito mais novo que o protótipo)</h2><p class='small muted'>O RF mudou ou foi aprovado depois da tela. "
                     "O protótipo muda (uma vez, para as três plataformas) e volta para reaprovação junto com o RF: skill <code>/sincronizar-prototipo</code> (DEC-003).</p><ul>")
        for a in aud["telas_a_atualizar"]:
            corpo.append(f"<li><strong>{esc(a['id'])}</strong> × {esc(a['rf'])} — {esc(a['motivo'])}</li>")
        corpo.append("</ul>")
    if aud["avisos"]:
        corpo.append("<h2>Avisos da coleta</h2><ul>" + "".join(f"<li>{md_inline(a, {'fonte':'','saida':''})}</li>" for a in aud["avisos"]) + "</ul>")
    corpo.append("</main>")
    return pagina(f"Auditoria — {aud['titulo']}", "".join(corpo))


# ---------------------------------------------------------------- HTML: revisão

CSS_REV = r"""
details.resolvidos{margin:10px 0 18px;border:1px dashed var(--line);border-radius:10px;padding:8px 12px}
details.resolvidos summary{cursor:pointer;color:var(--muted);font-size:13.5px}details.resolvidos td{vertical-align:top}
details.resolvidos tr:target{outline:2px solid var(--brand)}
.layout{display:grid;grid-template-columns:280px 1fr;gap:0;min-height:100vh}
nav.side{position:sticky;top:0;height:100vh;overflow:auto;border-right:1px solid var(--line);background:var(--surface);padding:14px 12px;font-size:13.5px}
nav.side h1{font-size:15px;margin:0 0 4px}nav.side .grp{margin-top:14px;font-weight:700;color:var(--muted);text-transform:uppercase;font-size:11.5px;letter-spacing:.05em}
nav.side a{display:flex;justify-content:space-between;gap:6px;text-decoration:none;color:var(--ink);padding:3px 6px;border-radius:6px}
nav.side a:hover{background:var(--na-soft)}nav.side a .d{width:9px;height:9px;border-radius:50%;flex:none;margin-top:6px;background:var(--line)}
nav.side a .d.aprovado{background:var(--ok)}nav.side a .d.rejeitado{background:var(--fail)}
.content{padding:0 24px 80px;min-width:0}
.toolbar{position:sticky;top:0;z-index:10;background:var(--bg);padding:12px 0;border-bottom:1px solid var(--line);display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.toolbar input[type=text]{padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);font:inherit}
.toolbar select{padding:7px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:inherit}
button{font:inherit;cursor:pointer;border-radius:99px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);padding:6px 14px}
button.primary{background:var(--brand);border-color:var(--brand);color:#fff;font-weight:700}
@media (prefers-color-scheme:dark){button.primary{color:#0e1513}}
.prog{flex:1;min-width:200px}
section.item{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);margin:14px 0;scroll-margin-top:80px}
section.item.dec-aprovado{border-left:6px solid var(--ok)}section.item.dec-rejeitado{border-left:6px solid var(--fail)}
section.item>header{padding:12px 16px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;border-bottom:1px solid var(--line)}
section.item>header h3{margin:0;font-size:16px}
.ibody{padding:4px 16px 8px}
.ibody details{margin:8px 0}.ibody details>summary{cursor:pointer;font-weight:600;color:var(--brand)}
.doc{border:1px solid var(--line);border-radius:8px;padding:4px 14px;margin-top:6px;max-height:640px;overflow:auto}
.rel{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.rel a{text-decoration:none}
.decide{display:grid;grid-template-columns:1fr;gap:8px;padding:12px 16px;background:var(--na-soft);border-radius:0 0 var(--radius) var(--radius)}
.decide .opts{display:flex;gap:6px;flex-wrap:wrap}.decide label.opt{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;border:1.5px solid var(--line);background:var(--surface);cursor:pointer;font-weight:600}
.decide label.opt input{accent-color:var(--brand)}
.decide label.opt.sel-aprovado{border-color:var(--ok);color:var(--ok)}.decide label.opt.sel-rejeitado{border-color:var(--fail);color:var(--fail)}
.decide textarea{width:100%;min-height:62px;font:inherit;padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--ink)}
.prev{font-size:12.5px;color:var(--muted)}
.frame{border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff;margin-top:6px}
.frame iframe{width:100%;height:1000px;border:0;display:block}.frame.comp iframe{height:640px}
.frame.proto{background:var(--bg,#f6f6f6);overflow:hidden}.frame.proto iframe{transform-origin:0 0;width:390px;height:1104px}
.states{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}.states button{padding:2px 10px;font-size:12.5px}.states button.on{background:var(--brand-soft);border-color:var(--brand)}
.hide{display:none!important}
@media (max-width:900px){.layout{grid-template-columns:1fr}nav.side{position:static;height:auto}}
"""

JS_REV = r"""
const META = JSON.parse(document.getElementById('meta').textContent);
const KEY = 'mfp-revisao:' + META.modulo + ':' + META.rodada;
const itens = [...document.querySelectorAll('section.item')];
let st = {revisor: META.revisor || '', comentario_geral: '', itens: {}};
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) st = s; } catch (e) {}
let semStorage = false;
function salvar(){
  st.salvo_em = new Date().toISOString();
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { semStorage = true; }
  atualizar();
}
function aplicar(sec){
  const k = sec.dataset.key, d = st.itens[k] || {};
  const v = d.decisao || 'pendente';
  sec.querySelectorAll('input[type=radio]').forEach(r => { r.checked = (r.value === v); r.closest('label').className = 'opt' + (r.checked && v !== 'pendente' ? ' sel-' + v : ''); });
  sec.querySelector('textarea').value = d.feedback || '';
  sec.classList.remove('dec-aprovado', 'dec-rejeitado');
  if (v !== 'pendente') sec.classList.add('dec-' + v);
  const dot = document.querySelector('nav.side a[href="#' + CSS.escape(sec.id) + '"] .d');
  if (dot) dot.className = 'd ' + (v !== 'pendente' ? v : '');
}
itens.forEach(sec => {
  sec.querySelectorAll('input[type=radio]').forEach(r => r.addEventListener('change', () => {
    const k = sec.dataset.key; st.itens[k] = st.itens[k] || {}; st.itens[k].decisao = r.value; aplicar(sec); salvar();
  }));
  sec.querySelector('textarea').addEventListener('input', e => {
    const k = sec.dataset.key; st.itens[k] = st.itens[k] || {}; st.itens[k].feedback = e.target.value; salvar();
  });
  aplicar(sec);
});
const rev = document.getElementById('revisor'); rev.value = st.revisor || ''; rev.addEventListener('input', e => { st.revisor = e.target.value; salvar(); });
const cg = document.getElementById('comentario'); cg.value = st.comentario_geral || ''; cg.addEventListener('input', e => { st.comentario_geral = e.target.value; salvar(); });
function atualizar(){
  let a = 0, r = 0; itens.forEach(s => { const d = (st.itens[s.dataset.key] || {}).decisao; if (d === 'aprovado') a++; else if (d === 'rejeitado') r++; });
  const t = itens.length;
  document.getElementById('progtxt').textContent = `${a} aprovados · ${r} rejeitados · ${t - a - r} pendentes de ${t}`;
  document.getElementById('pa').style.width = (100 * a / t) + '%'; document.getElementById('pr').style.width = (100 * r / t) + '%';
  document.getElementById('salvo').textContent = semStorage ? 'este navegador não guarda as decisões: exporte antes de fechar' :
    (st.salvo_em ? 'salvo no navegador ' + new Date(st.salvo_em).toLocaleTimeString() : '');
}
atualizar();
function filtrar(){
  const tipo = document.getElementById('ftipo').value, dec = document.getElementById('fdec').value, q = document.getElementById('fq').value.toLowerCase();
  itens.forEach(s => {
    const d = (st.itens[s.dataset.key] || {}).decisao || 'pendente';
    const ok = (!tipo || s.dataset.tipo === tipo) && (!dec || d === dec || (dec === 'alterado' && s.dataset.alterado === '1')) && (!q || s.textContent.toLowerCase().includes(q));
    s.classList.toggle('hide', !ok);
  });
}
['ftipo','fdec'].forEach(id => document.getElementById(id).addEventListener('change', filtrar));
document.getElementById('fq').addEventListener('input', filtrar);
function exportar(){
  const out = {formato: 'mfp-revisao/1', modulo: META.modulo, rodada: META.rodada, gerado_em: META.gerado_em, exportado_em: new Date().toISOString(),
    revisor: st.revisor || '', comentario_geral: st.comentario_geral || '', itens: {}};
  itens.forEach(s => { const d = st.itens[s.dataset.key]; if (d && ((d.decisao && d.decisao !== 'pendente') || (d.feedback || '').trim()))
    out.itens[s.dataset.key] = {decisao: d.decisao || 'pendente', feedback: (d.feedback || '').trim(), hash: s.dataset.hash, tipo: s.dataset.tipo, id: s.dataset.id, titulo: s.dataset.titulo}; });
  return out;
}
// Publicada como artefato (celular), o arquivo sai pelo `downloads` do visualizador; fora dele, pelo link.
let salvarArquivo = null;
if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then(d => { salvarArquivo = d; }, () => {});
document.getElementById('bexp').addEventListener('click', async () => {
  const json = JSON.stringify(exportar(), null, 2);
  if (salvarArquivo) {
    try { await salvarArquivo.save({filename: 'decisoes.json', data: json}); return; }
    catch (e) { alert('O arquivo não foi salvo. Use "Copiar JSON" e cole a resposta.'); return; }
  }
  const blob = new Blob([json], {type: 'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'decisoes.json'; a.click();
});
document.getElementById('bcopy').addEventListener('click', async () => {
  await navigator.clipboard.writeText(JSON.stringify(exportar(), null, 2)); alert('JSON das decisões copiado.');
});
document.getElementById('bimp').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return; const j = JSON.parse(await f.text());
  st.revisor = j.revisor || st.revisor; st.comentario_geral = j.comentario_geral || st.comentario_geral;
  Object.entries(j.itens || {}).forEach(([k, v]) => st.itens[k] = {decisao: v.decisao, feedback: v.feedback}); itens.forEach(aplicar); salvar();
  rev.value = st.revisor; cg.value = st.comentario_geral;
});
// Aprovar pendentes: aprova só o que ainda não tem decisão salva; aprovado e rejeitado ficam como estão, o feedback é mantido.
const bap = document.getElementById('baprovar');
if (bap) bap.addEventListener('click', () => {
  const pend = itens.filter(s => { const d = (st.itens[s.dataset.key] || {}).decisao; return !d || d === 'pendente'; });
  if (!pend.length) { alert('Não há itens pendentes.'); return; }
  if (!confirm(`Aprovar os ${pend.length} item(ns) pendentes? Os que já têm decisão não mudam.`)) return;
  pend.forEach(s => { const k = s.dataset.key; st.itens[k] = st.itens[k] || {}; st.itens[k].decisao = 'aprovado'; aplicar(s); });
  salvar(); filtrar();
});
document.getElementById('blimpar').addEventListener('click', () => { if (confirm('Apagar todas as decisões desta rodada salvas no navegador?')) { st = {revisor: st.revisor, comentario_geral: '', itens: {}}; itens.forEach(aplicar); salvar(); cg.value=''; }});
"""

JS_FRAMES = r"""
const comSize = (url, fr) => { const box = fr.parentElement; if (!box.classList.contains('proto')) return url;
  return url + (url.indexOf('?') < 0 ? '?' : '&') + 'size=' + (box.dataset.size || 'compact'); };
const ajustar = (fr) => { const box = fr.parentElement; if (!box.classList.contains('proto')) return;
  const w = +(box.dataset.w || 390), h = +(box.dataset.h || 844) + 260, sc = Math.min(1, box.clientWidth / w);
  fr.style.width = w + 'px'; fr.style.height = h + 'px'; fr.style.transform = 'scale(' + sc + ')'; box.style.height = (h * sc) + 'px'; };
document.querySelectorAll('[data-src]').forEach(b => b.addEventListener('click', () => {
  const fr = b.closest('.ibody').querySelector('iframe'); fr.src = comSize(b.dataset.src, fr); fr.dataset.cur = b.dataset.src;
  b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
}));
document.querySelectorAll('[data-size]').forEach(b => { if (b.tagName !== 'BUTTON') return; b.addEventListener('click', () => {
  const fr = b.closest('.ibody').querySelector('iframe'), box = fr.parentElement;
  box.dataset.size = b.dataset.size; box.dataset.w = b.dataset.w; box.dataset.h = b.dataset.h;
  fr.src = comSize(fr.dataset.cur || fr.dataset.base, fr); ajustar(fr);
  b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
}); });
function abrirAlvo(){ const id = decodeURIComponent(location.hash.slice(1)); const el = id && document.getElementById(id);
  if (el){ const d = el.closest('details'); if (d && !d.open){ d.open = true; el.scrollIntoView(); } } }
window.addEventListener('hashchange', abrirAlvo); abrirAlvo();
window.addEventListener('resize', () => document.querySelectorAll('.frame.proto iframe').forEach(ajustar));
document.querySelectorAll('details.lazy').forEach(d => d.addEventListener('toggle', () => {
  const fr = d.querySelector('iframe'); if (d.open && fr && !fr.src) { fr.src = fr.dataset.src; ajustar(fr); }
}));
// details que já vêm abertos: o "toggle" do parser pode disparar antes deste script
document.querySelectorAll('details.lazy[open]').forEach(d => d.dispatchEvent(new Event('toggle')));
"""
JS_REV = JS_REV + JS_FRAMES


def previa_dados(arquivo: str, max_linhas: int = 40) -> str:
    """Prévia de um arquivo de dados de artefato: tabela para lista de objetos, senão as primeiras linhas."""
    txt = ler(arquivo)
    if not txt:
        return ""
    tabela = ""
    try:
        j = json.loads(txt) if arquivo.endswith(".json") else None
    except ValueError:
        j = None
    lista = j if isinstance(j, list) else next((v for v in j.values() if isinstance(v, list)), None) if isinstance(j, dict) else None
    if lista and all(isinstance(x, dict) for x in lista[:max_linhas]):
        cols: list[str] = []
        for x in lista[:max_linhas]:
            cols += [c for c in x if c not in cols]
        cols = cols[:8]

        def cel(v) -> str:
            t = v if isinstance(v, str) else json.dumps(v, ensure_ascii=False)
            return esc(t if len(t) <= 80 else t[:77] + "…")
        tabela = ("<div class='tw'><table><thead><tr>" + "".join(f"<th>{esc(c)}</th>" for c in cols) + "</tr></thead><tbody>"
                  + "".join("<tr>" + "".join(f"<td>{cel(x.get(c, ''))}</td>" for c in cols) + "</tr>" for x in lista[:max_linhas])
                  + "</tbody></table></div>"
                  + (f"<div class='small muted'>{len(lista) - max_linhas} item(ns) a mais no arquivo.</div>" if len(lista) > max_linhas else ""))
    else:
        linhas = (json.dumps(j, ensure_ascii=False, indent=2) if j is not None else txt).splitlines()
        tabela = (f"<pre>{esc(chr(10).join(linhas[:max_linhas * 3]))}</pre>"
                  + (f"<div class='small muted'>… {len(linhas) - max_linhas * 3} linha(s) a mais.</div>" if len(linhas) > max_linhas * 3 else ""))
    return f"<details><summary>Prévia</summary>{tabela}</details>"


def comparacoes_html(md: str, fonte: str, saida: str) -> str:
    """Páginas de comparação de uma proposta de design (`05-design/**/propostas/**/*.html`) citadas no texto, abertas
    dentro do item: quem decide vê as opções sem sair da rodada, e o arquivo único leva a página junto."""
    vistos: list[str] = []
    for alvo in re.findall(r"\]\(([^)\s#]+\.html)\)", md):
        destino = posixpath.normpath(posixpath.join(posixpath.dirname(fonte), alvo))
        if destino.startswith("05-design/") and "/propostas/" in destino and existe(destino) and destino not in vistos:
            vistos.append(destino)
    return "".join(f'<details class="lazy"><summary>Comparar as opções lado a lado</summary><div class="frame comp">'
                   f'<iframe loading="lazy" data-src="{esc(rel_link(d, saida))}" title="Comparação das opções"></iframe></div></details>' for d in vistos)


def html_revisao(inv: dict, aud: dict, est: dict, rodada: str, saida_dir: str, revisor: str,
                 consolidado: bool = False, est_global: dict | None = None) -> str:
    """Página de revisão de uma rodada. Com `consolidado`, só leitura: todos os itens, com o histórico de decisões."""
    itens = inv["itens"]
    hist_global = (est_global or {}).get("itens", {})
    rfs_por_tela, rfs_por_fluxo = {}, {}
    for rid in inv["rfs"]:
        for t in itens[f"RF:{rid}"].get("telas", []):
            rfs_por_tela.setdefault(t, []).append(rid)
        for f in itens[f"RF:{rid}"].get("fluxos", []):
            rfs_por_fluxo.setdefault(f, []).append(rid)
    rfs_por_adr: dict[str, list[str]] = {}
    for rid in inv["rfs"]:
        for a in itens[f"RF:{rid}"].get("adrs", []):
            rfs_por_adr.setdefault(a, []).append(rid)
    pronto = {r["id"]: r for r in aud["rfs"]}

    def anc(chave: str) -> str:
        return "i-" + re.sub(r"[^A-Za-z0-9_-]", "_", chave)

    def chip(chave: str, rot: str, cls: str = "brand") -> str:
        if chave in itens:
            return f'<a class="pill {cls}" href="#{anc(chave)}">{esc(rot)}</a>'
        return f'<span class="pill na">{esc(rot)}</span>'

    def doc(fonte: str, rot: str = "", aberto: bool = False) -> str:
        txt = ler(fonte)
        if not txt:
            return ""
        return (f'<details{" open" if aberto else ""}><summary>{esc(rot or fonte)}</summary>'
                f'<div class="small muted">Fonte: <a href="{esc(rel_link(fonte, saida_dir))}" target="_blank">{esc(fonte)}</a></div>'
                f'<div class="doc">{md_html(txt, fonte, saida_dir)}</div></details>')

    def secao_item(chave: str, cab_extra: str, corpo: str) -> str:
        v = itens[chave]
        s = v.get("revisao") or {}
        prev = ""
        if s.get("decisao"):
            rot_dec = "aprovação invalidada (conteúdo alterado depois de aprovado)" if s["decisao"] == "invalidado" else s["decisao"]
            prev = (f'<div class="prev">Última decisão: <strong>{esc(rot_dec)}</strong> na rodada {esc(s["rodada"])}'
                    f'{" por " + esc(s.get("revisor")) if s.get("revisor") else ""} ({esc(s["data"])})'
                    f'{" — <strong>o conteúdo mudou desde então</strong>" if s["alterado"] else ""}'
                    f'{"<br>Feedback: " + esc(s["feedback"]) if s.get("feedback") else ""}</div>')
        tit = v.get("titulo", "")
        if consolidado:
            dec, bloco = historico_item(chave)
            return (f'<section class="item dec-{esc(dec)}" id="{anc(chave)}" data-key="{esc(chave)}" data-tipo="{esc(v["tipo"])}" '
                    f'data-dec="{esc(dec)}" data-alterado="{"1" if s.get("alterado") else "0"}">'
                    f'<header><span class="pill rose">{esc(TIPO_ROTULO[v["tipo"]])}</span><h3>{esc(v["id"])}{(" — " + esc(tit)) if tit and tit != v["id"] else ""}</h3>'
                    f'<span class="pill na">doc: {esc(v.get("status_doc", "?"))}</span>{cab_extra}{pill_decisao(dec)}</header>'
                    f'<div class="ibody">{corpo}</div>{bloco}</section>')
        return (f'<section class="item" id="{anc(chave)}" data-key="{esc(chave)}" data-hash="{esc(v["hash"])}" data-tipo="{esc(v["tipo"])}" '
                f'data-id="{esc(v["id"])}" data-titulo="{esc(tit)}" data-alterado="{"1" if s.get("alterado") else "0"}">'
                f'<header><span class="pill rose">{esc(TIPO_ROTULO[v["tipo"]])}</span><h3>{esc(v["id"])}{(" — " + esc(tit)) if tit and tit != v["id"] else ""}</h3>'
                f'<span class="pill na">doc: {esc(v.get("status_doc", "?"))}</span>{cab_extra}</header>'
                f'<div class="ibody">{corpo}{prev}</div>'
                f'<div class="decide"><div class="opts">'
                f'<label class="opt"><input type="radio" name="d-{anc(chave)}" value="aprovado"> Aprovar</label>'
                f'<label class="opt"><input type="radio" name="d-{anc(chave)}" value="rejeitado"> Rejeitar (retrabalho)</label>'
                f'<label class="opt"><input type="radio" name="d-{anc(chave)}" value="pendente"> Pendente</label></div>'
                f'<textarea placeholder="Feedback: o que ajustar, dúvidas, condições da aprovação…"></textarea></div></section>')

    blocos: dict[str, dict[str, str]] = {t: {} for t in ORDEM_TIPOS}
    nav: dict[str, list[str]] = {t: [] for t in ORDEM_TIPOS}
    resolv: dict[str, list[str]] = {t: [] for t in ORDEM_TIPOS}
    resolvidos = aud.get("resolvidos", {})
    dec_item: dict[str, str] = {}

    def pill_decisao(dec: str) -> str:
        cls = {"aprovado": "ok", "rejeitado": "falha", "invalidado": "aviso"}.get(dec, "na")
        return f' <span class="pill {cls}">{esc(ROTULO_DECISAO.get(dec, dec))}</span>'

    def historico_item(chave: str) -> tuple[str, str]:
        """Decisão vigente e o bloco (só leitura) com o histórico das rodadas."""
        v = itens[chave]
        reg = hist_global.get(chave) or {}
        hist = reg.get("historico") or ([reg] if reg.get("decisao") else [])
        sit = v.get("revisao") or {}
        dec = reg.get("decisao") or ""
        if sit.get("alterado") and dec == "aprovado":
            dec = "invalidado"
        if not dec:
            dec = "documento" if chave in resolvidos else "sem-decisao"
        dec_item[chave] = dec
        origem = (f' (decidido no módulo {esc(reg["modulo"])})' if reg.get("modulo") and reg["modulo"] != inv["modulo"] else "")
        linhas = "".join(
            f'<tr><td>{esc(h.get("rodada") or "—")}</td><td>{esc(h.get("data", ""))}</td><td>{esc(h.get("revisor") or "—")}</td>'
            f'<td>{pill_decisao(h.get("decisao", ""))}</td><td>{esc(h.get("feedback") or "")}</td></tr>' for h in hist)
        nota = ""
        if chave in resolvidos and not hist:
            nota = f'<p class="small">Decidido fora das rodadas: {md_inline(resolvidos[chave], {"fonte": "", "saida": ""})}</p>'
        elif not hist:
            nota = '<p class="small muted">Sem decisão registrada em rodada de revisão.</p>'
        if sit.get("alterado"):
            nota += '<p class="small"><strong>O conteúdo mudou depois da última decisão.</strong></p>'
        tabela = (f'<div class="tw"><table><thead><tr><th>Rodada</th><th>Data</th><th>Revisor</th><th>Decisão</th><th>Feedback</th></tr></thead>'
                  f'<tbody>{linhas}</tbody></table></div>') if hist else ""
        return dec, f'<div class="decide hist"><strong class="small">Histórico de decisões{origem}</strong>{tabela}{nota}</div>'

    def linha_resolvida(chave: str) -> str:
        v = itens[chave]
        tit = v.get("titulo", "")
        return (f'<tr id="{anc(chave)}"><td><span class="pill na">{esc(TIPO_ROTULO[v["tipo"]])}</span></td>'
                f'<td><strong>{esc(v["id"])}</strong>{(" — " + esc(tit)) if tit and tit != v["id"] else ""}</td>'
                f'<td><span class="pill ok">{md_inline(resolvidos[chave], {"fonte": "", "saida": ""})}</span></td>'
                f'<td class="small"><a href="{esc(rel_link(v["fontes"][0], saida_dir))}" target="_blank">fonte</a></td></tr>')

    def add(chave: str, html_sec: str, rot_nav: str) -> None:
        t = itens[chave]["tipo"]
        if chave in resolvidos and not consolidado:
            resolv[t].append(linha_resolvida(chave))
            return
        blocos[t][chave] = html_sec
        nav[t].append(f'<a href="#{anc(chave)}"><span>{esc(rot_nav)}</span><span class="d {esc(dec_item.get(chave, ""))}"></span></a>')

    def bloco_resolvidos(tipos: list[str]) -> str:
        linhas = [l for t in tipos for l in resolv[t]]
        if not linhas:
            return ""
        return (f'<details class="resolvidos" id="res-{tipos[0]}"><summary>Já aprovados ou decididos: {len(linhas)} '
                f'(não pedem nova decisão; voltam só se o conteúdo mudar)</summary>'
                f'<div class="tw"><table><tbody>{"".join(linhas)}</tbody></table></div></details>')

    def pill_casos(rf: dict) -> str:
        c = rf.get("casos") or {}
        if c.get("erros"):
            return f' <span class="pill falha">{len(c["erros"])} incoerência(s)</span>'
        return ' <span class="pill ok">coerente com os cenários</span>'

    def corpo_casos(rf: dict) -> str:
        """Cenários do RF e a tabela de casos de teste, com o que a auditoria achou."""
        c = rf.get("casos") or {}
        cens = "".join(f"<li><code>C{i:02d}</code> {esc(t)}</li>" for i, t in enumerate(titulos_cenarios(rf["historia"]), 1))
        cob = " · ".join(f"{ROTULO_CAMADA[k]}: {n} de {c.get('cenarios', 0)} cenário(s)" for k, n in (c.get("cobertura") or {}).items())
        probs = "".join(f'<li class="pill falha">{esc(e)}</li>' for e in c.get("erros", [])) + "".join(
            f'<li class="pill aviso">{esc(e)}</li>' for e in c.get("avisos", []))
        return (f'<div class="small muted">Casos de teste de <a href="#{anc("RF:" + rf["id"])}">{esc(rf["id"])}</a> e a camada em que cada um é '
                f'implementado: <strong>unitário</strong> (regra, caso de uso, view model, sem interface), <strong>mockado</strong> '
                f'(interface ou integração com dados simulados), <strong>screenshot</strong> (captura de estado comparada ao protótipo) '
                f'e <strong>E2E</strong> (Maestro ou Playwright, caixa preta contra dev, sem mock). Aprovar aqui não muda a aprovação do RF.</div>'
                f'<details><summary>Cenários do RF</summary><ol class="small" style="list-style:none;padding-left:0">{cens}</ol></details>'
                f'<div class="doc">{md_html(rf["casos_bloco"], rf["fontes"][1], saida_dir, rebaixar=1)}</div>'
                f'<div class="small muted">{esc(cob)}</div>' + (f'<ul class="small">{probs}</ul>' if probs else ""))

    # Módulo
    mk = f"MOD:{inv['modulo']}"
    add(mk, secao_item(mk, "", doc(f"{PASTA_RF}/{inv['modulo']}/README.md", "Visão, escopo, atores, capacidades e perguntas do módulo", True)), "Visão do módulo")
    # Capacidades e RFs
    for cap in inv["caps"]:
        ck_ = f"CAP:{cap}"
        c = itens[ck_]
        cdir = f"{PASTA_RF}/{inv['modulo']}/capacidades/{cap}"
        corpo = ('<div class="rel">' + "".join(chip(f"RF:{r}", r.split("-", 2)[-1]) for r in c["rfs"]) + "</div>"
                 + doc(f"{cdir}/README.md", "Resumo da capacidade", True) + doc(f"{cdir}/regras-de-negocio/README.md", "Regras de negócio")
                 + doc(f"{cdir}/fluxos/README.md", "Fluxos (requisito)") + doc(f"{cdir}/uso-via-assistente/README.md", "Uso via assistente"))
        add(ck_, secao_item(ck_, "", corpo), cap)
        for rid in c["rfs"]:
            rk = f"RF:{rid}"
            rf = itens[rk]
            pr = pronto.get(rid, {})
            cab = (f' <span class="pill {"ok" if pr.get("pronto") else "falha"}">{"pronto p/ dev" if pr.get("pronto") else str(pr.get("falhas", "?")) + " falta(s) p/ dev"}</span>')
            rel = []
            rel += [chip(f"ADR:{a}", a) for a in rf.get("adrs", [])]
            rel += [chip(f"TELA:{t}", "Tela " + t.split("/")[-1]) for t in rf.get("telas", [])]
            rel += [chip(f"FLUXO:{f}", "Fluxo " + f.split("/")[-1]) for f in rf.get("fluxos", [])]
            rel += [chip(f"PQ:{p}", p, "aviso") for p in rf.get("sugestoes", [])]
            rel += [chip(f"ART:{x}", "Artefato " + x) for x in rf.get("artefatos", [])]
            rel += [f'<span class="pill na">{esc(x)}</span>' for x in rf.get("contratos", [])]
            rel += [f'<span class="pill na">{esc(x)}</span>' for x in rf.get("rnfs", [])]
            hist = md_html(rf["historia"], rf["fontes"][1], saida_dir, rebaixar=1) if rf["historia"] else "<p class='muted'>Sem história de usuário.</p>"
            regras = ""
            if rf["regras"]:
                regras = ("<details><summary>Regras de negócio ligadas (" + str(len(rf["regras"])) + ")</summary><div class='tw'><table><tbody>"
                          + "".join(f"<tr><td>{esc(x['id'])}</td><td>{md_inline(x['texto'], {'fonte': rf['fontes'][0], 'saida': saida_dir})}</td></tr>" for x in rf["regras"])
                          + "</tbody></table></div></details>")
            faltas = ""
            if pr and not pr.get("pronto"):
                faltas = ("<details><summary>O que falta para desenvolvimento</summary><ul class='small'>"
                          + "".join(f"<li><strong>{esc(x['rotulo'])}</strong>: {md_inline(x['detalhe'], {'fonte':'','saida':''})}</li>" for x in pr["checks"] if x["status"] == FALHA)
                          + "</ul></details>")
            corpo = (f'<div class="small muted">Capacidade {esc(cap)} · Origem: {md_inline(rf["origem"], {"fonte": rf["fontes"][0], "saida": saida_dir})}</div>'
                     f'<div class="rel">{"".join(rel)}</div><div class="doc">{hist}</div>{regras}{faltas}')
            add(rk, secao_item(rk, cab, corpo), rid.split("-", 2)[-1])
            ctk = f"CT:{rid}"
            if ctk in itens:
                add(ctk, secao_item(ctk, pill_casos(rf), corpo_casos(rf)), rid.split("-", 2)[-1] + " · casos")
    # Artefatos anexos aos requisitos
    for k in sorted(x for x in itens if x.startswith("ART:")):
        a = itens[k]
        arqs = "".join(
            f'<li><a href="{esc(rel_link(d["arquivo"], saida_dir))}" target="_blank">{esc(d["arquivo"].split("/", 2)[-1])}</a> '
            f'<span class="muted">({d["bytes"] // 1024 or 1} KB{"; " + md_inline(d["resumo"], {"fonte": "", "saida": ""}) if d["resumo"] else ""})</span>'
            f'{previa_dados(d["arquivo"])}</li>' for d in a["dados"])
        erros = "".join(f'<li class="pill falha">{esc(e)}</li>' for e in a.get("erros", []))
        # Aprovado e alterado depois: o que mudou desde a versão aprovada, chave a chave (arquivos .json).
        mudancas = ""
        reg_a = hist_global.get(k) or (est or {}).get("itens", {}).get(k) or {}
        if (a.get("revisao") or {}).get("alterado") and reg_a.get("decisao") == "aprovado" and reg_a.get("hash"):
            ach = versao_aprovada_artefato(a["pasta"], reg_a["hash"])
            if not ach:
                mudancas = '<p class="small muted">Versão aprovada não encontrada no histórico do git: sem diferença por chave.</p>'
            else:
                commit, antigos = ach
                partes = []
                for d in a["dados"]:
                    if not d["arquivo"].endswith(".json"):
                        continue
                    try:
                        antes = json.loads(antigos.get(d["arquivo"]) or "{}")
                        agora = json.loads(ler(d["arquivo"]) or "{}")
                    except ValueError:
                        continue
                    if antes != agora:
                        partes.append(f'<p class="small"><strong>{esc(d["arquivo"].split("/", 2)[-1])}</strong></p>' + diff_json_html(antes, agora))
                for n in sorted(set(antigos) - {d["arquivo"] for d in a["dados"]} - {f'{a["pasta"]}/README.md'}):
                    partes.append(f'<p class="small">Arquivo removido: <code>{esc(n)}</code></p>')
                if (antigos.get(f'{a["pasta"]}/README.md') or "") != ler(f'{a["pasta"]}/README.md'):
                    partes.append('<p class="small">O README do artefato também mudou.</p>')
                mudancas = (f'<div class="decide"><strong class="small">O que mudou desde a aprovação na rodada {esc(reg_a.get("rodada") or "?")} '
                            f'(versão aprovada: commit <code>{commit[:8]}</code>)</strong>{"".join(partes) or "<p class=small>Sem diferença nos dados.</p>"}</div>')
        corpo = (mudancas + f'<div class="small muted">Requisitos que o artefato atende:</div><div class="rel">'
                 + ("".join(chip(f"RF:{r}", r.split("-", 2)[-1]) for r in a.get("rfs", [])) or '<span class="pill na">nenhum RF do módulo no front matter</span>')
                 + f'</div><div class="small muted">Arquivos de dados:</div><ul class="small">{arqs}{erros}</ul>'
                 + doc(a["fontes"][0], "Descrição do artefato (README)", True))
        add(k, secao_item(k, f' <span class="pill {"ok" if a["status_doc"] == "aprovado" else "aviso"}">{esc(a["status_doc"])}</span>', corpo), a["nome"])
    # PQs
    for k in sorted(x for x in itens if x.startswith("PQ:")):
        p = itens[k]
        corpo = (f'<p><strong>Pergunta:</strong> {md_inline(p["titulo"], {"fonte": p["fontes"][0], "saida": saida_dir})}</p>'
                 f'<p><strong>Sugestão / decisão registrada:</strong> {md_inline(p["sugestao"], {"fonte": p["fontes"][0], "saida": saida_dir})}</p>'
                 f'<div class="rel">' + "".join(chip(f"RF:{r}", r.split("-", 2)[-1]) for r in p["rfs"] if f"RF:{r}" in itens) + "</div>"
                 + comparacoes_html(p["sugestao"], p["fontes"][0], saida_dir) +
                 f'<p class="small muted">Aprovar = aceitar a sugestão como decisão. Rejeitar = a sugestão precisa ser refeita (diga a decisão no feedback).</p>')
        add(k, secao_item(k, "", corpo), p["id"])
    # ADRs
    for k in sorted(x for x in itens if x.startswith("ADR:")):
        a = itens[k]
        corpo = (f'<div class="small muted">Por que está aqui: {esc("; ".join(a.get("motivos", [])[:6]))}</div>'
                 f'<div class="rel">' + "".join(chip(f"RF:{r}", r.split("-", 2)[-1]) for r in rfs_por_adr.get(a["id"], [])) + "</div>"
                 + comparacoes_html(ler(a["fontes"][0]), a["fontes"][0], saida_dir) + doc(a["fontes"][0], "Texto do ADR"))
        add(k, secao_item(k, "", corpo), a["id"] + " " + a["titulo"][:26])
    # Componentes
    for k in sorted(x for x in itens if x.startswith("COMP:")):
        c = itens[k]
        frame = ""
        if c.get("preview"):
            frame = (f'<details class="lazy"><summary>Prévia (claro e escuro)</summary><div class="frame comp">'
                     f'<iframe loading="lazy" data-src="{esc(rel_link(c["preview"], saida_dir))}" title="Prévia {esc(c["id"])}"></iframe></div></details>')
        corpo = (f'<div class="small muted">Usado nas telas:</div><div class="rel">' + "".join(chip(f"TELA:{t}", t.split("/")[-1]) for t in c["telas"]) + "</div>"
                 + frame + doc(c["fontes"][0], "Especificação do componente"))
        add(k, secao_item(k, f' <span class="pill {"ok" if c["etapa"] == "3-aprovado" else "aviso"}">{esc(c["etapa"])}</span>', corpo), c["id"])
    # Telas
    for k in sorted(x for x in itens if x.startswith("TELA:")):
        t = itens[k]
        frame = ""
        if t.get("prototipo"):
            src = rel_link(t["prototipo"], saida_dir)
            estados = "".join(f'<button data-src="{esc(src)}?state={esc(e)}">{esc(e)}</button>' for e in t["estados"])
            decl = t.get("tamanhos", [])
            nao_declarado = ' title="Tamanho não declarado no README da tela"'
            tams = "".join(f'<button data-size="{z}" data-w="{w}" data-h="{h}"{" class=on" if z == "compact" else ""}'
                           f'{"" if z in decl else nao_declarado}>{rot}{"" if z in decl else " ⚠"}</button>'
                           for z, (rot, w, h) in TAMANHOS.items())
            frame = (f'<details class="lazy" open><summary>Protótipo navegável</summary><div class="states">{estados}'
                     f'<a class="pill na" href="{esc(src)}" target="_blank">abrir em nova aba</a></div>'
                     f'<div class="states sizes"><span class="small muted">Tamanho de tela:</span>{tams}</div><div class="frame proto" data-size="compact">'
                     f'<iframe loading="lazy" data-src="{esc(src)}?size=compact" data-base="{esc(src)}" title="Protótipo {esc(t["nome"])}"></iframe></div></details>')
        comps = "".join(chip(f"COMP:{c}", c, "ok" if inv["comps_todos"].get(c, {}).get("etapa") == "3-aprovado" else "aviso") for c in t["componentes"])
        corpo = (f'<div class="small muted">Requisitos: {esc(t["requisitos_txt"])}</div><div class="rel">'
                 + "".join(chip(f"RF:{r}", r.split("-", 2)[-1]) for r in t["rfs"]) + "</div>"
                 + f'<div class="small muted">Componentes (verde = aprovado):</div><div class="rel">{comps}</div>' + frame + doc(t["fontes"][0], "Estados e critérios da tela"))
        add(k, secao_item(k, f' <span class="pill {"ok" if t["etapa"] == "3-aprovado" else "aviso"}">{esc(t["etapa"])}</span>', corpo), t["nome"])
    # Fluxos
    for k in sorted(x for x in itens if x.startswith("FLUXO:")):
        f = itens[k]
        corpo = ('<div class="rel">' + "".join(chip(f"TELA:{t}", "Tela " + t.split("/")[-1]) for t in f["telas"])
                 + "".join(chip(f"RF:{r}", r.split("-", 2)[-1]) for r in f["rfs"]) + "</div>" + doc(f["fontes"][0], "Sequência, desvios e telas grandes", True))
        add(k, secao_item(k, f' <span class="pill {"ok" if f["etapa"] == "3-aprovado" else "aviso"}">{esc(f["etapa"])}</span>', corpo), f["nome"])

    secoes_titulo = {"MOD": "Módulo", "CAP": "Requisitos (capacidades, RFs e casos de teste)", "CT": "Casos de teste", "PQ": "Perguntas em aberto", "ADR": "ADRs relacionados",
                     "COMP": "Componentes do design system", "TELA": "Telas", "FLUXO": "Fluxos", "ART": "Artefatos anexos aos requisitos"}

    def grupo(t: str) -> list[str]:
        return ["CAP", "RF", "CT"] if t == "CAP" else [t]

    def n_resolv(t: str) -> int:
        return sum(len(resolv[x]) for x in grupo(t))
    nav_html = [f'<h1>{"Revisão consolidada" if consolidado else "Revisão holística"}</h1><div class="small muted">{esc(inv["titulo"])}<br>'
                f'{("Rodadas " + esc(rodada)) if consolidado else ("Rodada " + esc(rodada))}</div>']
    for t in ORDEM_TIPOS:
        if t in ("RF", "CT"):
            continue
        if not nav[t] and not n_resolv(t) and t != "CAP":
            continue
        nav_html.append(f'<div class="grp">{esc(secoes_titulo[t])}</div>')
        if t == "CAP":
            # RFs aninhados à capacidade (só os que pedem decisão)
            for cap in inv["caps"]:
                ck_ = "CAP:" + cap
                pend_rfs = [r for r in itens[ck_]["rfs"] if "RF:" + r in blocos["RF"] or "CT:" + r in blocos["CT"]]
                if ck_ not in blocos["CAP"] and not pend_rfs:
                    continue
                nav_html.append(f'<a href="#{anc(ck_)}"><span><strong>{esc(cap)}</strong></span><span class="d {esc(dec_item.get(ck_, ""))}"></span></a>')
                for rid in pend_rfs:
                    if "RF:" + rid in blocos["RF"]:
                        nav_html.append(f'<a href="#{anc("RF:" + rid)}" style="padding-left:18px"><span>{esc(rid.split("-", 2)[-1])} <span class="muted small">{esc(itens["RF:" + rid]["titulo"][:28])}</span></span><span class="d {esc(dec_item.get("RF:" + rid, ""))}"></span></a>')
                    if "CT:" + rid in blocos["CT"]:
                        nav_html.append(f'<a href="#{anc("CT:" + rid)}" style="padding-left:18px"><span>{esc(rid.split("-", 2)[-1])} <span class="muted small">casos de teste</span></span><span class="d {esc(dec_item.get("CT:" + rid, ""))}"></span></a>')
        else:
            nav_html.extend(nav[t])
        if n_resolv(t):
            nav_html.append(f'<a href="#res-{grupo(t)[0]}" class="small muted"><span>✓ {n_resolv(t)} já aprovado(s) ou decidido(s)</span></a>')
    conteudo = []
    for t in ORDEM_TIPOS:
        if t in ("RF", "CT") or (not blocos[t] and not n_resolv(t) and t != "CAP"):
            continue
        conteudo.append(f'<h2 id="sec-{t}">{esc(secoes_titulo[t])}</h2>')
        if t == "CAP":
            # intercala capacidade e seus RFs na ordem; capacidade já aprovada vira um cabeçalho simples
            for cap in inv["caps"]:
                ck_ = f"CAP:{cap}"
                pend_rfs = [blocos[t_][f"{t_}:{r}"] for r in itens[ck_]["rfs"] for t_ in ("RF", "CT") if f"{t_}:{r}" in blocos[t_]]
                if ck_ in blocos["CAP"]:
                    conteudo.append(blocos["CAP"][ck_])
                elif pend_rfs:
                    conteudo.append(f'<h3 class="small muted">Capacidade {esc(cap)} (já aprovada; abaixo, os RFs que pedem decisão)</h3>')
                conteudo.extend(pend_rfs)
        else:
            conteudo.extend(blocos[t].values())
        conteudo.append(bloco_resolvidos(grupo(t)))

    if consolidado:
        return pagina_consolidada(inv, aud, est, nav_html, conteudo, dec_item)
    meta = {"modulo": inv["modulo"], "rodada": rodada, "gerado_em": inv["gerado_em"], "revisor": revisor}
    n_res = sum(len(x) for x in resolv.values())
    resumo = (f'<p>Esta página reúne, para revisão de uma só vez, o requisito, os artefatos anexos, as perguntas em aberto, os ADRs, os componentes, as telas e os fluxos do módulo. '
              f'Para cada item, escolha <strong>Aprovar</strong>, <strong>Rejeitar (retrabalho)</strong> ou deixe <strong>Pendente</strong> e escreva o feedback. '
              f'{n_res} item(ns) já aprovados ou decididos (numa rodada anterior, deste ou de outro módulo, ou no próprio documento) aparecem em listas recolhidas '
              f'"Já aprovados ou decididos", com o status, e não pedem decisão: só voltam se o conteúdo mudar. '
              f'<strong>Aprovar pendentes</strong> aprova de uma vez todo item ainda sem decisão e não mexe nos que já foram aprovados ou rejeitados. '
              f'As decisões ficam salvas neste navegador; ao terminar, clique em <strong>Exportar decisões</strong> e salve o arquivo como '
              f'<code>{esc(PASTA_REV)}/{esc(inv["modulo"])}/revisoes/{esc(rodada)}/decisoes.json</code> (ou peça ao Claude para registrar o arquivo baixado).</p>'
              f'<p class="small muted">Prontidão no momento da geração: {aud["prontos"]} de {aud["total_rf"]} RFs prontos para desenvolvimento ({aud["percentual"]}%). '
              f'Lembre: tela só pode ser aprovada com os componentes aprovados; fluxo, com as telas aprovadas (<code>05-design/README.md</code>).</p>'
              f'<label class="small"><strong>Comentário geral da rodada</strong></label><textarea id="comentario" style="width:100%;min-height:60px;font:inherit;padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--ink)"></textarea>')
    toolbar = ('<div class="toolbar"><input type="text" id="revisor" placeholder="Seu nome (revisor)" style="width:180px">'
               '<select id="ftipo"><option value="">Todos os tipos</option>' + "".join(f'<option value="{t}">{TIPO_ROTULO[t]}</option>' for t in ORDEM_TIPOS) + '</select>'
               '<select id="fdec"><option value="">Todas as decisões</option><option value="pendente">Pendentes</option><option value="aprovado">Aprovados</option>'
               '<option value="rejeitado">Rejeitados</option><option value="alterado">Alterados desde a última decisão</option></select>'
               '<input type="text" id="fq" placeholder="Buscar…" style="width:150px">'
               '<div class="prog"><div class="small" id="progtxt"></div><div class="bar"><span id="pa" style="background:var(--ok)"></span><span id="pr" style="background:var(--fail)"></span></div><div class="small muted" id="salvo"></div></div>'
               '<button id="baprovar" title="Aprova todo item sem decisão registrada; não mexe nos que já têm decisão">Aprovar pendentes</button>'
               '<button class="primary" id="bexp">Exportar decisões</button><button id="bcopy">Copiar JSON</button>'
               '<label class="small"><input type="file" id="bimp" accept="application/json" class="hide"><span class="pill na" style="cursor:pointer" onclick="this.previousElementSibling.click()">Importar</span></label>'
               '<button id="blimpar">Limpar</button></div>')
    corpo = (f'<div class="layout"><nav class="side">{"".join(nav_html)}</nav><div class="content">{toolbar}'
             f'<h2>Como revisar</h2>{resumo}{"".join(conteudo)}</div></div>'
             f'<script type="application/json" id="meta">{json.dumps(meta, ensure_ascii=False)}</script>')
    return pagina(f"Revisão {rodada} — {inv['titulo']}", corpo, CSS_REV, JS_REV)


ROTULO_DECISAO = {"aprovado": "aprovado", "rejeitado": "rejeitado", "invalidado": "aprovação invalidada",
                  "pendente": "pendente", "documento": "decidido no documento", "sem-decisao": "sem decisão"}

JS_CONS = r"""
const itens = [...document.querySelectorAll('section.item')];
function filtrar(){
  const tipo = document.getElementById('ftipo').value, dec = document.getElementById('fdec').value, q = document.getElementById('fq').value.toLowerCase();
  let n = 0;
  itens.forEach(s => {
    const ok = (!tipo || s.dataset.tipo === tipo) && (!dec || s.dataset.dec === dec) && (!q || s.textContent.toLowerCase().includes(q));
    s.classList.toggle('hide', !ok); if (ok) n++;
  });
  document.getElementById('progtxt').textContent = n + ' de ' + itens.length + ' itens';
}
['ftipo','fdec'].forEach(id => document.getElementById(id).addEventListener('change', filtrar));
document.getElementById('fq').addEventListener('input', filtrar);
filtrar();
"""


def pagina_consolidada(inv: dict, aud: dict, est: dict, nav_html: list[str], conteudo: list[str], dec_item: dict[str, str]) -> str:
    """Relatório só de leitura: todos os itens do módulo, com a decisão vigente e o histórico das rodadas."""
    cont: dict[str, int] = {}
    for d in dec_item.values():
        cont[d] = cont.get(d, 0) + 1
    rods = est.get("rodadas", [])
    linhas_rod = "".join(
        f'<tr><td>{esc(r["rodada"])}</td><td>{esc((r.get("gerada_em") or "")[:10])}</td><td>{esc((r.get("registrada_em") or "—")[:10])}</td>'
        f'<td>{esc(r.get("revisor") or "—")}</td><td>{r.get("aprovados", "—")}</td><td>{r.get("rejeitados", "—")}</td><td>{r.get("pendentes", "—")}</td></tr>'
        for r in rods)
    kpis = "".join(f'<div class="kpi"><div class="v">{n}</div><div class="l">{esc(ROTULO_DECISAO.get(d, d))}</div></div>'
                   for d, n in sorted(cont.items(), key=lambda x: -x[1]))
    tipos = {}
    for k in dec_item:
        t = inv["itens"][k]["tipo"]
        tipos[t] = tipos.get(t, 0) + 1
    resumo = (f'<p>Relatório consolidado, só de leitura, de todas as decisões de revisão do módulo <strong>{esc(inv["titulo"])}</strong>: '
              f'o módulo, as capacidades e os RFs, os artefatos, as perguntas, os ADRs, os componentes (com a prévia clara e escura), '
              f'as telas (com o protótipo navegável por estado e tamanho) e os fluxos. Cada item mostra a decisão vigente e o histórico das rodadas '
              f'(rodada, data, revisor e feedback).</p>'
              f'<p class="small muted">Gerado em {esc(inv["gerado_em"])}. {len(dec_item)} itens: '
              + ", ".join(f'{n} {esc(TIPO_ROTULO[t].lower())}' for t, n in sorted(tipos.items(), key=lambda x: ORDEM_TIPOS.index(x[0])))
              + f'. Prontidão: {aud["prontos"]} de {aud["total_rf"]} RFs prontos para desenvolvimento ({aud["percentual"]}%).</p>'
              f'<div class="cards">{kpis}</div>'
              f'<h3>Rodadas de revisão</h3><div class="tw"><table><thead><tr><th>Rodada</th><th>Gerada</th><th>Registrada</th><th>Revisor</th>'
              f'<th>Aprovados</th><th>Rejeitados</th><th>Pendentes</th></tr></thead><tbody>{linhas_rod}</tbody></table></div>')
    decs = [d for d in ROTULO_DECISAO if d in cont]
    toolbar = ('<div class="toolbar">'
               '<select id="ftipo"><option value="">Todos os tipos</option>' + "".join(f'<option value="{t}">{TIPO_ROTULO[t]}</option>' for t in ORDEM_TIPOS) + '</select>'
               '<select id="fdec"><option value="">Todas as decisões</option>' + "".join(f'<option value="{d}">{esc(ROTULO_DECISAO[d])}</option>' for d in decs) + '</select>'
               '<input type="text" id="fq" placeholder="Buscar…" style="width:180px"><div class="prog"><div class="small" id="progtxt"></div></div></div>')
    corpo = (f'<div class="layout"><nav class="side">{"".join(nav_html)}</nav><div class="content">{toolbar}'
             f'<h2>Resumo</h2>{resumo}{"".join(conteudo)}</div></div>')
    css = CSS_REV + (".decide.hist{display:block}.decide.hist table{margin-top:6px}section.item.dec-invalidado{border-left:6px solid var(--warn)}"
                     "section.item.dec-documento{border-left:6px solid var(--ok)}nav.side a .d.invalidado{background:var(--warn)}"
                     "nav.side a .d.documento{background:var(--ok)}")
    return pagina(f"Revisão consolidada — {inv['titulo']}", corpo, css, JS_CONS + JS_FRAMES)


# ---------------------------------------------------------------- README do módulo

def atualizar_readme_modulo(mod: str, inv: dict, est: dict, aud: dict | None = None) -> None:
    p = f"{PASTA_REV}/{mod}/README.md"
    cab = (f"---\nid: REV-{inv['sigla']}\nstatus: ativo\nderiva_de: [{PASTA_RF}/{mod}, {PASTA_REV}/README.md]\n"
           f"afeta: [{PASTA_RF}/{mod}, 05-design, {ADR_DIR}]\n---\n\n"
           f"# Revisões — {inv['titulo']} (`{mod}`)\n\n"
           f"Registro das auditorias de prontidão e das rodadas de revisão holística do módulo "
           f"[`{PASTA_RF}/{mod}`](../../{PASTA_RF}/{mod}/README.md). Processo e comandos: [`../README.md`](../README.md).\n\n"
           f"- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.\n"
           f"- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).\n"
           f"- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.\n\n")
    linhas = ["_Gerado por `revisao_requisitos.py indice`, fora do git (DEC-1360). Não edite à mão._", ""]
    if aud:
        linhas += [f"## Prontidão atual ({aud['data']})", "",
                   f"**{aud['prontos']} de {aud['total_rf']} RFs prontos para desenvolvimento ({aud['percentual']}%)**; "
                   f"{len(aud['bloqueios'])} artefatos bloqueando.", "",
                   "| Tipo | Total | Aprovados | Rejeitados na revisão |", "|---|---|---|---|"]
        for t in ["RF", "PQ", "ADR", "COMP", "TELA", "FLUXO"]:
            d = aud["por_tipo"].get(t)
            if d:
                linhas.append(f"| {TIPO_ROTULO[t]} | {d['total']} | {d['aprovado']} | {d['rejeitado']} |")
        linhas += ["", "Principais bloqueios:", ""]
        for b in aud["bloqueios"][:10]:
            linhas.append(f"- {b['rotulo']} — {b['situacao']} ({len(b['rfs'])} RF)")
        linhas.append("")
    if est.get("auditorias"):
        linhas += ["## Auditorias", "", "| Data | RFs prontos | % | Bloqueios | Relatório |", "|---|---|---|---|---|"]
        for a in sorted(est["auditorias"], key=lambda x: x["data"], reverse=True):
            linhas.append(f"| {a['data']} | {a['prontos']} / {a['total_rf']} | {a['percentual']}% | {a['bloqueios']} | [{a['arquivo']}](auditorias/{a['arquivo']}) |")
        linhas.append("")
    if est.get("rodadas"):
        linhas += ["## Rodadas de revisão", "", "| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |", "|---|---|---|---|---|---|---|"]
        for r in sorted(est["rodadas"], key=lambda x: x["rodada"], reverse=True):
            linhas.append(f"| [{r['rodada']}](revisoes/{r['rodada']}/) | {r.get('gerada_em', '')[:10]} | {(r.get('registrada_em') or '—')[:10]} | {r.get('revisor') or '—'} | "
                          f"{r.get('aprovados', '—')} | {r.get('rejeitados', '—')} | {r.get('pendentes', '—')} |")
        linhas.append("")
    escrever(p, cab + "\n".join(linhas))


# ---------------------------------------------------------------- comandos

def preparar(mod_arg: str) -> tuple[str, dict, dict, dict]:
    mod = resolver_modulo(mod_arg)
    inv = coletar(mod)
    est = carregar_estado(mod)
    aud = auditar_inv(inv, carregar_estado_global(mod))
    return mod, inv, est, aud


def snapshot(aud: dict, arquivo: str) -> dict:
    return {"data": aud["data"], "gerado_em": aud["gerado_em"], "total_rf": aud["total_rf"], "prontos": aud["prontos"],
            "percentual": aud["percentual"], "bloqueios": len(aud["bloqueios"]), "arquivo": arquivo,
            "aprovados": {t: d["aprovado"] for t, d in aud["por_tipo"].items()}}


def cmd_auditar(a) -> None:
    mod, inv, est, aud = preparar(a.modulo)
    pasta = f"{PASTA_REV}/{mod}/auditorias"
    nome = f"{aud['data']}-auditoria.html"
    snap = snapshot(aud, nome)
    est["auditorias"] = [x for x in est.get("auditorias", []) if x["data"] != aud["data"]] + [snap]
    historico = sorted(est["auditorias"], key=lambda x: x["data"])
    escrever(f"{pasta}/{nome}", html_auditoria(inv, aud, historico, pasta))
    escrever(f"{pasta}/{aud['data']}-auditoria.json", json.dumps({k: v for k, v in aud.items()}, ensure_ascii=False, indent=2) + "\n")
    salvar_estado(mod, est)
    atualizar_readme_modulo(mod, inv, est, aud)
    print(f"Auditoria: {pasta}/{nome}")
    print(f"RFs prontos para desenvolvimento: {aud['prontos']}/{aud['total_rf']} ({aud['percentual']}%)")
    print(f"Artefatos bloqueando: {len(aud['bloqueios'])}. Principais:")
    for b in aud["bloqueios"][:12]:
        print(f"  - [{b['tipo']}] {b['rotulo']} — {b['situacao']} ({len(b['rfs'])} RF){' [AUSENTE]' if b['ausente'] else ''}")
    if aud["falhas_por_check"]:
        print("Falhas por verificação: " + "; ".join(f"{k}: {v}" for k, v in sorted(aud["falhas_por_check"].items(), key=lambda x: -x[1])))
    inval = [x for x in aud["alterados_desde_decisao"] if x.get("invalida_aprovacao")]
    if inval:
        print(f"Aprovações invalidadas (alterados depois de aprovados): {', '.join(x['id'] for x in inval)}")
        print(f"  → `revisao_requisitos.py reabrir {mod}` mostra o que volta; `--propagar` aplica. Depois: `validacao.py impacto`.")
    if aud.get("telas_a_atualizar"):
        print(f"Telas a atualizar (RF mais novo que o protótipo; /sincronizar-prototipo): {len(aud['telas_a_atualizar'])}")
        for x in aud["telas_a_atualizar"][:12]:
            print(f"  - {x['id']} × {x['rf']}: {x['motivo']}")
    if aud["adiadas"]:
        print("Decisões adiadas relacionadas: " + ", ".join(x["id"] for x in aud["adiadas"]))
    for av in aud["avisos"]:
        print("Aviso: " + av)


def cmd_revisar(a) -> None:
    mod, inv, est, aud = preparar(a.modulo)
    base = f"{PASTA_REV}/{mod}/revisoes"
    existentes = listar_dirs(base)
    n = 1 + max([int(m.group(1)) for d in existentes if (m := re.search(r"-r(\d+)$", d))] or [0])
    rodada = f"{hoje()}-r{n:02d}"
    pasta = f"{base}/{rodada}"
    escrever(f"{pasta}/revisao.html", html_revisao(inv, aud, est, rodada, pasta, a.revisor or ""))
    itens_snap = {k: {"tipo": v["tipo"], "id": v["id"], "titulo": v.get("titulo", ""), "hash": v["hash"], "status_doc": v.get("status_doc", ""),
                      "resolvido": v.get("resolvido", "")}
                  for k, v in inv["itens"].items()}
    escrever(f"{pasta}/itens.json", json.dumps({"modulo": mod, "rodada": rodada, "gerado_em": inv["gerado_em"], "itens": itens_snap}, ensure_ascii=False, indent=2) + "\n")
    # Página gerada de novo antes da decisão (pasta apagada e o comando repetido): a rodada entra uma vez só.
    est["rodadas"] = [r for r in est.get("rodadas", []) if r["rodada"] != rodada or r.get("registrada_em")]
    est["rodadas"].append({"rodada": rodada, "gerada_em": inv["gerado_em"], "itens": len(itens_snap), "registrada_em": None})
    salvar_estado(mod, est)
    atualizar_readme_modulo(mod, inv, est, aud)
    cont: dict[str, int] = {}
    cont_res: dict[str, int] = {}
    for v in inv["itens"].values():
        alvo = cont_res if v.get("resolvido") else cont
        alvo[v["tipo"]] = alvo.get(v["tipo"], 0) + 1
    print(f"Revisão: {pasta}/revisao.html")
    print("Itens para decidir: " + (", ".join(f"{TIPO_ROTULO[t]}: {cont[t]}" for t in ORDEM_TIPOS if t in cont) or "nenhum"))
    if cont_res:
        print("Já aprovados ou decididos (listados à parte, sem decisão): " + ", ".join(f"{TIPO_ROTULO[t]}: {cont_res[t]}" for t in ORDEM_TIPOS if t in cont_res))
    print(f"Prontidão atual: {aud['prontos']}/{aud['total_rf']} RFs ({aud['percentual']}%)")
    print("Para ver protótipos e prévias, sirva a raiz do repositório:")
    print(f"  python3 -I -m http.server 8000   →   http://localhost:8000/{pasta}/revisao.html")


def cmd_registrar(a) -> None:
    mod = resolver_modulo(a.modulo)
    dec = json.loads(open(a.arquivo, encoding="utf-8").read())
    if dec.get("formato") != "mfp-revisao/1":
        sys.exit("Arquivo não é uma exportação da página de revisão (formato mfp-revisao/1).")
    if dec.get("modulo") != mod:
        sys.exit(f"O arquivo é do módulo {dec.get('modulo')}, não de {mod}.")
    rodada = dec["rodada"]
    pasta = f"{PASTA_REV}/{mod}/revisoes/{rodada}"
    if not existe(pasta):
        sys.exit(f"Rodada {rodada} não existe em {PASTA_REV}/{mod}/revisoes/.")
    inv = coletar(mod)
    est = carregar_estado(mod)
    destino = f"{pasta}/decisoes.json"
    if os.path.abspath(a.arquivo) != os.path.abspath(os.path.join(R, destino)):
        escrever(destino, json.dumps(dec, ensure_ascii=False, indent=2) + "\n")
    data = (dec.get("exportado_em") or agora())[:10]
    aprov, rej, pend, mudou, desconhecidos = [], [], [], [], []
    snap = json.loads(ler(f"{pasta}/itens.json") or "{}").get("itens", {})
    for chave, d in dec.get("itens", {}).items():
        item = inv["itens"].get(chave)
        if not item:
            desconhecidos.append(chave)
            continue
        decisao = d.get("decisao", "pendente")
        if item["hash"] != d.get("hash"):
            mudou.append(chave)
        reg = est["itens"].setdefault(chave, {"tipo": item["tipo"], "id": item["id"], "titulo": item.get("titulo", ""), "historico": []})
        reg["historico"] = [h for h in reg["historico"] if h.get("rodada") != rodada]  # registrar de novo a mesma rodada substitui
        reg["historico"].append({"rodada": rodada, "data": data, "revisor": dec.get("revisor", ""), "decisao": decisao,
                                 "feedback": d.get("feedback", ""), "hash": d.get("hash")})
        reg["titulo"] = item.get("titulo", "")
        if decisao in ("aprovado", "rejeitado"):
            reg.update({"decisao": decisao, "rodada": rodada, "data": data, "revisor": dec.get("revisor", ""),
                        "feedback": d.get("feedback", ""), "hash": d.get("hash")})
            if decisao == "aprovado" and item["tipo"] in ("TELA", "FLUXO"):
                # Hash de cada RF citado, como estava na geração da página: RF que muda depois deixa a tela "a atualizar".
                reg["rfs_hash"] = {rid: (snap.get(f"RF:{rid}") or inv["itens"].get(f"RF:{rid}") or {}).get("hash")
                                   for rid in item.get("rfs", []) if f"RF:{rid}" in inv["itens"]}
            (aprov if decisao == "aprovado" else rej).append(chave)
        else:
            pend.append(chave)
    # itens já resolvidos na geração da página não pediam decisão: não contam como pendentes
    total_itens = len([k for k, v in snap.items() if not v.get("resolvido")]) if snap else len(inv["itens"])
    for r in est.get("rodadas", []):
        if r["rodada"] == rodada:
            r.update({"registrada_em": agora(), "revisor": dec.get("revisor", ""), "aprovados": len(aprov), "rejeitados": len(rej),
                      "pendentes": total_itens - len(aprov) - len(rej)})
    salvar_estado(mod, est)

    def linha(chave: str) -> str:
        v = inv["itens"][chave]
        fb = dec["itens"][chave].get("feedback", "")
        return f"| {TIPO_ROTULO[v['tipo']]} | {v['id']} | {v.get('titulo', '')} | {fb.replace('|', '/').replace(chr(10), ' ') or '—'} |"

    md = [f"---\nid: REV-{inv['sigla']}-{rodada}\nstatus: registrado\nderiva_de: [{PASTA_REV}/{mod}/revisoes/{rodada}/decisoes.json]\n"
          f"afeta: [{PASTA_RF}/{mod}]\natualizado: {hoje()}\n---\n",
          f"# Rodada {rodada} — {inv['titulo']}\n",
          f"Revisor: **{dec.get('revisor') or '—'}** · exportado em {dec.get('exportado_em', '—')} · registrado em {agora()}\n",
          f"Resultado: **{len(aprov)} aprovados**, **{len(rej)} rejeitados (retrabalho)**, {total_itens - len(aprov) - len(rej)} sem decisão, de {total_itens} itens.\n"]
    if dec.get("comentario_geral"):
        md.append(f"> {dec['comentario_geral']}\n")
    if rej:
        md += ["## Retrabalho (rejeitados)\n", "| Tipo | Item | Título | Feedback |", "|---|---|---|---|"] + [linha(c) for c in rej] + [""]
    if aprov:
        md += ["## Aprovados\n", "| Tipo | Item | Título | Feedback |", "|---|---|---|---|"] + [linha(c) for c in aprov] + [""]
    com_fb = [c for c in pend if dec["itens"][c].get("feedback")]
    if com_fb:
        md += ["## Pendentes com comentário\n", "| Tipo | Item | Título | Feedback |", "|---|---|---|---|"] + [linha(c) for c in com_fb] + [""]
    if mudou:
        md += ["## Atenção\n", "Estes itens mudaram entre a geração da página e o registro; a decisão vale para a versão revisada e a próxima auditoria os marca como alterados:\n"]
        md += [f"- {c}" for c in mudou] + [""]
    escrever(f"{pasta}/resumo.md", "\n".join(md) + "\n")

    print(f"Registrado: {len(aprov)} aprovados, {len(rej)} rejeitados, {len(pend)} pendentes/comentários.")
    print(f"Resumo: {pasta}/resumo.md")
    if desconhecidos:
        print("Ignorados (não existem mais no módulo): " + ", ".join(desconhecidos))
    if mudou:
        print("Mudaram desde a geração da página: " + ", ".join(mudou))

    acoes = propagacao(inv, aprov, rej)
    if not a.propagar:
        if acoes["auto"] or acoes["manual"]:
            print("\nPropagação disponível (rode de novo com --propagar para aplicar as automáticas):")
            for x in acoes["auto"]:
                print("  [auto]   " + x[0])
            for x in acoes["manual"]:
                print("  [manual] " + x)
    else:
        print(f"\nPropagando (confirmado por: {a.confirmado_por}):")
        for r in est.get("rodadas", []):
            if r["rodada"] == rodada:
                r["propagado"] = {"em": agora(), "confirmado_por": a.confirmado_por}
        salvar_estado(mod, est)
        for desc, fn in acoes["auto"]:
            try:
                fn()
                print("  ok    " + desc)
            except Exception as e:  # noqa: BLE001
                print(f"  ERRO  {desc}: {e}")
        for x in acoes["manual"]:
            print("  [manual] " + x)
    _, _, est2, aud = preparar(mod)
    atualizar_readme_modulo(mod, inv, est2, aud)


def cmd_reabrir(a) -> None:
    """Itens aprovados numa rodada e alterados depois: registra a invalidação e volta o status."""
    mod, inv, est, aud = preparar(a.modulo)
    alvo = [x["chave"] for x in aud["alterados_desde_decisao"] if x.get("invalida_aprovacao")]
    if not alvo:
        print("Nenhuma aprovação invalidada: nenhum item aprovado mudou depois da decisão.")
        return
    print(f"Aprovações invalidadas em {mod} (conteúdo alterado depois de aprovado):")
    ests = {mod: est}
    tocados: set[str] = set()

    def reg_de(k: str) -> tuple[str, dict]:
        """Registro da decisão no estado.json do módulo onde ela foi tomada (ADR/componente/artefato podem vir de outro)."""
        origem = inv["itens"][k].get("revisao", {}).get("modulo") or mod
        if origem not in ests:
            ests[origem] = carregar_estado(origem)
        return origem, ests[origem]["itens"][k]

    for k in alvo:
        v = inv["itens"][k]
        origem, r = reg_de(k)
        print(f"  - {TIPO_ROTULO[v['tipo']]} {v['id']}: aprovado em {r.get('rodada')}{'' if origem == mod else ' de ' + origem} ({r.get('hash', '')[:8]} → {v['hash'][:8]})")
    acoes = propagacao(inv, [], [], alvo)
    validados = []
    for k in alvo:
        v = inv["itens"][k]
        if v["tipo"] == "RF" and existe(f"{PASTA_VAL}/{mod}/{v['capacidade']}/{v['id']}.md"):
            validados.append(v["id"])
    if not a.propagar:
        print("\nAo propagar (rode de novo com --propagar):")
        print(f"  [auto]   estado.json: decisão `invalidado` no histórico de {len(alvo)} item(ns)")
        for x in acoes["auto"]:
            print("  [auto]   " + x[0])
        for x in acoes["manual"]:
            print("  [manual] " + x)
    else:
        data = hoje()
        for k in alvo:
            v = inv["itens"][k]
            origem, reg = reg_de(k)
            tocados.add(origem)
            reg.setdefault("historico", []).append({
                "rodada": "", "data": data, "revisor": "", "decisao": "invalidado", "hash": v["hash"],
                "confirmado_por": a.confirmado_por,
                "feedback": f"conteúdo alterado depois da aprovação na rodada {reg.get('rodada')} ({reg.get('hash', '')[:8]} → {v['hash'][:8]})"})
            reg.update({"decisao": "invalidado", "data": data, "hash": v["hash"],
                        "feedback": f"aprovação de {reg.get('rodada')} invalidada por alteração"})
        for m in sorted(tocados):
            salvar_estado(m, ests[m])
        print(f"\nPropagando:\n  ok    estado.json: decisão `invalidado` registrada ({', '.join(sorted(tocados))})")
        for desc, fn in acoes["auto"]:
            try:
                fn()
                print("  ok    " + desc)
            except Exception as e:  # noqa: BLE001
                print(f"  ERRO  {desc}: {e}")
        for x in acoes["manual"]:
            print("  [manual] " + x)
        _, inv2, est2, aud2 = preparar(mod)
        atualizar_readme_modulo(mod, inv2, est2, aud2)
    print("\nPróximo passo: nova rodada de revisão (`revisar`) com estes itens.")
    if validados:
        print(f"RFs com registro de validação ({', '.join(validados)}): rode "
              f"`python3 -I {PASTA_VAL}/_ferramentas/validacao.py impacto {mod}` e cole no PR; "
              "a revalidação é feita no PR de código.")


def propagacao(inv: dict, aprov: list[str], rej: list[str], invalidados: list[str] | None = None) -> dict:
    auto, manual = [], []
    itens = inv["itens"]
    mod_dir = f"{PASTA_RF}/{inv['modulo']}"

    def status_rf(rid: str, novo: str):
        cap = itens[f"RF:{rid}"]["capacidade"]
        p = f"{mod_dir}/capacidades/{cap}/README.md"

        def f():
            txt = ler(p)
            linhas = txt.splitlines(keepends=True)
            for i, l in enumerate(linhas):
                if l.startswith(f"| {rid} |"):
                    c = celulas(l)
                    c[-1] = novo
                    linhas[i] = "| " + " | ".join(c) + " |\n"
            novo_txt = re.sub(r"^atualizado: .*$", f"atualizado: {hoje()}", "".join(linhas), count=1, flags=re.M)
            escrever(p, novo_txt)
        return f

    def aprovar_adr(aid: str):
        p = itens[f"ADR:{aid}"]["fontes"][0]

        def f():
            txt = ler(p)
            txt = re.sub(r"^status: .*$", "status: aprovado", txt, count=1, flags=re.M)
            txt = re.sub(r"^atualizado: .*$", f"atualizado: {hoje()}", txt, count=1, flags=re.M)
            if "aprovado_em:" not in txt.split("\n---", 1)[0]:
                txt = txt.replace(f"atualizado: {hoje()}", f"atualizado: {hoje()}\naprovado_em: {hoje()}   # revisão holística ({inv['modulo']})", 1)
            escrever(p, txt)
            idx = f"{ADR_DIR}/README.md"
            t = ler(idx)
            linhas = t.splitlines(keepends=True)
            for i, l in enumerate(linhas):
                c = celulas(l) if l.startswith(f"| [{aid}]") else []
                if c and c[-1].startswith("`proposto`") and "adiad" not in c[-1]:
                    c[-1] = f"`aprovado` ({hoje()}, revisão holística)"
                    linhas[i] = "| " + " | ".join(c) + " |\n"
            escrever(idx, "".join(linhas))
        return f

    def mover(tipo: str, nome: str, etapa: str):
        def f():
            r = subprocess.run([sys.executable, "-I", os.path.join(R, DESIGN_STATUS), "mover", tipo, nome, etapa], cwd=R, capture_output=True, text=True)
            if r.returncode != 0:
                raise RuntimeError((r.stdout + r.stderr).strip().splitlines()[-1] if (r.stdout + r.stderr).strip() else "falhou")
        return f

    def status_art(nome: str, novo: str):
        p = itens[f"ART:{nome}"]["fontes"][0]

        def f():
            txt = ler(p)
            if not re.match(r"---\n", txt):
                raise RuntimeError(f"{p} sem front matter")
            cab, resto = txt.split("\n---", 1)
            cab = re.sub(r"^status: .*$", f"status: {novo}", cab, count=1, flags=re.M) if re.search(r"^status:", cab, re.M) else cab + f"\nstatus: {novo}"
            cab = re.sub(r"^atualizado: .*$", f"atualizado: {hoje()}", cab, count=1, flags=re.M)
            cab = re.sub(r"^aprovado_em: .*\n?", "", cab, flags=re.M).rstrip("\n")
            if novo == "aprovado":
                cab += f"\naprovado_em: {hoje()}   # revisão holística ({inv['modulo']})"
            escrever(p, cab + "\n---" + resto)
        return f

    ordem = {"COMP": 0, "TELA": 1, "FLUXO": 2}
    for chave in aprov:
        v = itens[chave]
        t = v["tipo"]
        if t == "RF" and v["status_doc"] not in ("aprovado", "implementado"):
            auto.append((f"{v['id']}: status `{v['status_doc']}` → `aprovado` na tabela da capacidade {v['capacidade']}", status_rf(v["id"], "aprovado")))
        elif t == "ADR" and v["status_fm"] != "aprovado":
            auto.append((f"{v['id']}: status → `aprovado` (front matter e índice de ADRs)", aprovar_adr(v["id"])))
        elif t == "ART" and v["status_doc"] != "aprovado":
            auto.append((f"Artefato {v['id']}: status `{v['status_doc']}` → `aprovado` (front matter de {v['fontes'][0]})", status_art(v["nome"], "aprovado")))
        elif t == "PQ" and not v["decidido_doc"]:
            manual.append(f"{v['id']}: registrar a sugestão como decidida (README do módulo, 08-governanca/backlog/perguntas-em-aberto.md e ata), "
                          f"e tirar a marca [sugestão {v['id']}] dos RFs afetados")
        elif t == "MOD":
            manual.append(f"Módulo aprovado: atualizar o status do README do módulo e a linha da revisão do módulo em {ADIADAS}")
        elif t == "CAP" and v["status_doc"] not in ("aprovado", "implementado"):
            manual.append(f"Capacidade {v['id']}: atualizar o `status` do front matter de {v['fontes'][0]}")
    design = sorted([c for c in aprov if itens[c]["tipo"] in ordem and itens[c]["etapa"] != "3-aprovado"], key=lambda c: ordem[itens[c]["tipo"]])
    for chave in design:
        v = itens[chave]
        tipo = {"COMP": "componente", "TELA": "tela", "FLUXO": "fluxo"}[v["tipo"]]
        auto.append((f"design_status.py mover {tipo} {v['id']} aprovado", mover(tipo, v["id"], "aprovado")))
    for chave in rej:
        v = itens[chave]
        t = v["tipo"]
        if t in ordem and v["etapa"] == "3-aprovado":
            tipo = {"COMP": "componente", "TELA": "tela", "FLUXO": "fluxo"}[t]
            auto.append((f"design_status.py mover {tipo} {v['id']} em-revisao (rejeitado depois de aprovado)", mover(tipo, v["id"], "em-revisao")))
        elif t == "RF" and v["status_doc"] in ("aprovado",):
            auto.append((f"{v['id']}: status `aprovado` → `proposto` (rejeitado)", status_rf(v["id"], "proposto")))
        elif t == "ART" and v["status_doc"] == "aprovado":
            auto.append((f"Artefato {v['id']}: status `aprovado` → `proposto` (rejeitado)", status_art(v["nome"], "proposto")))
        elif t == "ADR" and v["status_fm"] == "aprovado":
            manual.append(f"{v['id']} está aprovado e foi rejeitado: um ADR aprovado não é editado; abra um novo ADR que o substitua (03-arquitetura/README.md)")
    for chave in invalidados or []:
        v = itens[chave]
        t = v["tipo"]
        if t in ordem and v["etapa"] == "3-aprovado":
            tipo = {"COMP": "componente", "TELA": "tela", "FLUXO": "fluxo"}[t]
            auto.append((f"design_status.py mover {tipo} {v['id']} em-revisao (alterado depois de aprovado)", mover(tipo, v["id"], "em-revisao")))
        elif t == "RF" and v["status_doc"] in ("aprovado", "implementado"):
            auto.append((f"{v['id']}: status `{v['status_doc']}` → `proposto` (alterado depois de aprovado)", status_rf(v["id"], "proposto")))
        elif t == "ADR" and v["status_fm"] == "aprovado":
            manual.append(f"{v['id']} foi alterado depois de aprovado: um ADR aprovado não é editado. Reverta a edição ou abra um ADR que o substitua")
        elif t == "CAP" and v["status_doc"] in ("aprovado", "implementado"):
            manual.append(f"Capacidade {v['id']}: `status` do front matter de {v['fontes'][0]} → `proposto` (alterada depois de aprovada)")
        elif t == "ART" and v["status_doc"] == "aprovado":
            auto.append((f"Artefato {v['id']}: status `aprovado` → `proposto` (alterado depois de aprovado)", status_art(v["nome"], "proposto")))
        elif t == "MOD":
            manual.append(f"Módulo alterado depois de aprovado: `status` do README do módulo → `proposto`")
        elif t == "PQ":
            manual.append(f"{v['id']}: a sugestão aprovada mudou; registre de novo como a confirmar (README do módulo e perguntas-em-aberto.md)")
    return {"auto": auto, "manual": manual}


def cmd_rebasear(a) -> None:
    """Migra hashes registrados do esquema anterior para o atual (NORMALIZACAO - 1 → NORMALIZACAO), tendo como referência a árvore de uma revisão git.

    Um hash registrado só migra se, na revisão de referência, o item tinha exatamente esse hash no esquema 1
    (ou seja, o registro corresponde ao conteúdo daquela árvore). Itens `invalidado` voltam à aprovação anterior
    se o conteúdo atual é igual (no esquema 2) ao conteúdo aprovado.
    """
    global R, NORMALIZACAO
    import tempfile
    mod = resolver_modulo(a.modulo)
    est = carregar_estado(mod)
    raiz_real = R
    tmp = tempfile.mkdtemp(prefix="rebase-")
    atual_n = NORMALIZACAO
    try:
        ar = subprocess.run(["git", "archive", a.rev], cwd=raiz_real, capture_output=True, check=True)
        subprocess.run(["tar", "-x", "-C", tmp], input=ar.stdout, check=True)
        R = tmp
        NORMALIZACAO = atual_n - 1
        ref_old = {k: v["hash"] for k, v in coletar(mod)["itens"].items()}
        NORMALIZACAO = atual_n
        ref_new = {k: v["hash"] for k, v in coletar(mod)["itens"].items()}
        R = raiz_real
        atual = {k: v["hash"] for k, v in coletar(mod)["itens"].items()}
    finally:
        R = raiz_real
        NORMALIZACAO = atual_n
        shutil.rmtree(tmp, ignore_errors=True)
    migrados = restaurados = fora_da_ref = 0
    restantes = []
    for k, reg in est["itens"].items():
        if k not in ref_old:
            continue
        mapa = {ref_old[k]: ref_new[k]}
        for h in reg.get("historico", []):
            if h.get("hash") in mapa:
                h["hash"] = mapa[h["hash"]]
                migrados += 1
        if reg.get("decisao") == "invalidado":
            aprovs = [h for h in reg["historico"] if h.get("decisao") == "aprovado"]
            ult = aprovs[-1] if aprovs else None
            if ult and ult["hash"] == atual.get(k):
                idx = reg["historico"].index(ult)
                reg["historico"] = reg["historico"][: idx + 1]
                reg.update({"decisao": "aprovado", "rodada": ult["rodada"], "data": ult["data"], "revisor": ult["revisor"],
                            "feedback": ult.get("feedback", ""), "hash": ult["hash"]})
                restaurados += 1
            else:
                restantes.append(k)
        elif reg.get("hash") in mapa:
            reg["hash"] = mapa[reg["hash"]]
        elif reg.get("decisao") == "aprovado":
            fora_da_ref += 1
            restantes.append(k)
    print(f"Referência: {a.rev}. Entradas de histórico migradas: {migrados}; aprovações restauradas: {restaurados}.")
    if fora_da_ref:
        print(f"Aprovados cujo hash não bate com a referência (não migrados): {fora_da_ref}")
    for k in restantes:
        print(f"  - continua pendente de nova revisão: {k}")
    if a.aplicar:
        salvar_estado(mod, est)
        print("estado.json atualizado.")
    else:
        print("(simulação: nada foi gravado; use --aplicar)")


MECANICA_TIPOS = ("TELA", "FLUXO", "ART", "COMP")   # RF, capacidade e ADR nunca; pergunta só para registrar na linha a decisão já aprovada
DECISOES_DIR = "08-governanca/atas-e-decisoes/decisoes"
DIVERGENCIAS_DIR = "08-governanca/backlog/divergencias"


def cmd_recarimbar(a) -> None:
    """Correção mecânica (DEC-053; AGENTS.md, seção 7, regra 21): o item aprovado foi alterado só para obedecer a algo
    já aprovado (RF, componente, catálogo, dados de exemplo), sem escolha nova. A aprovação continua valendo para o
    conteúdo novo, sem rodada: o histórico ganha uma entrada `aprovado` de classe `mecanica`, com a regra e as
    divergências citadas, e a mudança entra em `correcoes-mecanicas/`, um arquivo por correção (DEC-1360), que o responsável lê depois e pode desfazer.
    """
    mod, inv, est, aud = preparar(a.modulo)
    alterados = {x["chave"]: x for x in aud["alterados_desde_decisao"] if x.get("invalida_aprovacao")}
    atrasados = {x["chave"] for x in aud.get("telas_a_atualizar", [])}   # tela ou fluxo aprovado antes de uma mudança do RF
    pedidos = [k.strip() for k in a.itens.split(",") if k.strip()]
    divs = [d.strip() for d in a.divergencias.split(",") if d.strip()]
    erros = []
    decs = set(registros(DECISOES_DIR))
    citadas = set(re.findall(r"DEC-\d{3,}", a.regra))
    if not citadas:
        erros.append("--regra precisa citar a decisão que já decide o caso (ex.: 'DEC-003: vale o RF aprovado')")
    erros += [f"{d} não está em {DECISOES_DIR}" for d in sorted(citadas - decs)]
    registradas = set(registros(DIVERGENCIAS_DIR))
    if not divs:
        erros.append("--divergencias é obrigatório: cadastre a divergência em " + DIVERGENCIAS_DIR + " antes de corrigir")
    erros += [f"{d} não está em {DIVERGENCIAS_DIR}" for d in divs if d not in registradas]
    for k in pedidos:
        if k not in inv["itens"]:
            erros.append(f"{k}: não existe no módulo {mod}")
        elif inv["itens"][k]["tipo"] == "PQ":
            # Pergunta aprovada na rodada e depois registrada como decidida na própria linha: o registro muda o texto.
            # Só isso é mecânico; pergunta ainda a confirmar, ou decidida sem aprovação anterior, não entra.
            if not inv["itens"][k].get("decidido_doc"):
                erros.append(f"{k}: a pergunta não está registrada como decidida no módulo; mudar a sugestão é decisão do responsável")
            elif k not in alterados:
                erros.append(f"{k}: não está aprovada e alterada depois (nada a recarimbar)")
        elif inv["itens"][k]["tipo"] not in MECANICA_TIPOS:
            erros.append(f"{k}: {TIPO_ROTULO[inv['itens'][k]['tipo']].lower()} não aceita correção mecânica; mudar esse item é decisão do responsável")
        elif k not in alterados and k not in atrasados:
            erros.append(f"{k}: não está aprovado e alterado depois, nem atrás de um RF (nada a recarimbar)")
    if erros:
        sys.exit("Correção mecânica recusada:\n  - " + "\n  - ".join(erros))
    ests = {mod: est}
    linhas = []
    for k in pedidos:
        v = inv["itens"][k]
        origem = v.get("revisao", {}).get("modulo") or mod
        if origem not in ests:
            ests[origem] = carregar_estado(origem)
        reg = ests[origem]["itens"][k]
        antes = reg.get("hash", "")
        print(f"  {'ok   ' if a.aplicar else 'faria'} {TIPO_ROTULO[v['tipo']]} {v['id']}: aprovação de {reg.get('rodada')} passa a valer para {v['hash'][:8]} (era {antes[:8]})")
        reg.setdefault("historico", []).append({
            "rodada": reg.get("rodada", ""), "data": hoje(), "revisor": reg.get("revisor", ""), "decisao": "aprovado",
            "classe": "mecanica", "regra": a.regra, "divergencias": divs, "hash": v["hash"], "hash_anterior": antes,
            "feedback": f"correção mecânica ({a.regra}); {', '.join(divs)}"})
        reg["hash"] = v["hash"]
        if v["tipo"] in ("TELA", "FLUXO") and v.get("rfs"):
            # A tela ou o fluxo foi conferido contra os RFs de agora: a comparação "RF mais novo que a tela" recomeça daqui.
            reg["rfs_hash"] = {rid: (inv["itens"].get(f"RF:{rid}") or {}).get("hash") for rid in v["rfs"]}
        linhas.append(f"| {hoje()} | {TIPO_ROTULO[v['tipo']]} {v['id']} | {', '.join(divs)} | {a.regra.replace('|', '/')} | {a.resumo.replace('|', '/') or '—'} | `{antes[:8]}` → `{v['hash'][:8]}` |")
    if not a.aplicar:
        print("(simulação: nada foi gravado; use --aplicar)")
        return
    for m, e in ests.items():
        salvar_estado(m, e)
    corpo = "| Data | Item | Divergência | Regra que já decidia | O que mudou | Hash |\n|---|---|---|---|---|---|\n" + "\n".join(linhas) + "\n"
    arq = f"{PASTA_REV}/{mod}/correcoes-mecanicas/{hoje()}-{hashlib.sha256(corpo.encode()).hexdigest()[:8]}.md"
    escrever(arq, corpo)
    print(f"Registrado em {arq}. Inclua essas linhas no resumo ao responsável.")
    _, _, est2, aud2 = preparar(mod)
    atualizar_readme_modulo(mod, inv, est2, aud2)


def cmd_indice(a) -> None:
    """Gera o README de cada módulo (prontidão, auditorias e rodadas), que fica fora do git (DEC-1360)."""
    mods = [m for m in listar_dirs(PASTA_REV) if existe(caminho_estado(m))] if a.modulo == "todos" else [a.modulo]
    for m in mods:
        mod, inv, est, aud = preparar(m)
        atualizar_readme_modulo(mod, inv, est, aud)
        print(f"{PASTA_REV}/{mod}/README.md")


def cmd_consolidar(a) -> None:
    mod, inv, est, aud = preparar(a.modulo)
    saida = a.saida or f"{PASTA_REV}/{mod}/consolidado/revisao-consolidada.html"
    if os.path.isabs(saida):
        saida = os.path.relpath(saida, R)
    rods = [r["rodada"] for r in est.get("rodadas", []) if r.get("registrada_em")]
    rotulo = f"{rods[0]} a {rods[-1]}" if len(rods) > 1 else (rods[0] if rods else "nenhuma registrada")
    escrever(saida, html_revisao(inv, aud, est, rotulo, posixpath.dirname(saida), "", consolidado=True,
                                 est_global=carregar_estado_global(mod)))
    print(f"Revisão consolidada: {saida}")
    print(f"Itens: {len(inv['itens'])}; rodadas registradas: {', '.join(rods) or 'nenhuma'}")
    print("Para outra máquina: empacotar_standalone.py " + saida + " <saida.html>")


def cmd_coletar(a) -> None:
    mod, inv, est, aud = preparar(a.modulo)
    inv = {k: v for k, v in inv.items() if not k.startswith("_")}
    for v in inv["itens"].values():
        v.pop("_texto", None)
        v.pop("historia", None)
    print(json.dumps({"inventario": inv, "auditoria": aud}, ensure_ascii=False, indent=2, default=str))


def main() -> None:
    global R
    R = raiz()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("auditar", help="gera o HTML de prontidão (o que falta para desenvolvimento)")
    s.add_argument("modulo")
    s.set_defaults(f=cmd_auditar)
    s = sub.add_parser("revisar", help="gera o HTML de revisão holística de uma nova rodada")
    s.add_argument("modulo")
    s.add_argument("--revisor", default="")
    s.set_defaults(f=cmd_revisar)
    s = sub.add_parser("registrar", help="registra o decisoes.json exportado da página de revisão")
    s.add_argument("modulo")
    s.add_argument("arquivo")
    s.add_argument("--propagar", action="store_true", help="aplica status aprovados nos documentos e move designs com design_status.py")
    s.add_argument("--confirmado-por", default="", metavar="TEXTO",
                   help="obrigatório com --propagar: onde e quando o responsável confirmou (ex.: 'Guilherme, thread de 2026-12-11 15:59')")
    s.set_defaults(f=cmd_registrar)
    s = sub.add_parser("reabrir", help="lista itens aprovados e alterados depois; --propagar registra a invalidação e volta o status")
    s.add_argument("modulo")
    s.add_argument("--propagar", action="store_true", help="grava `invalidado` no estado.json e volta status (RF → proposto, design → em revisão)")
    s.add_argument("--confirmado-por", default="", metavar="TEXTO",
                   help="obrigatório com --propagar: onde e quando o responsável confirmou (ex.: 'Guilherme, thread de 2026-12-11 15:59')")
    s.set_defaults(f=cmd_reabrir)
    s = sub.add_parser("rebasear", help="migra hashes registrados para a normalização atual, com uma revisão git como referência")
    s.add_argument("modulo")
    s.add_argument("--rev", default="HEAD", help="revisão git cuja árvore corresponde ao conteúdo aprovado (padrão: HEAD)")
    s.add_argument("--aplicar", action="store_true")
    s.set_defaults(f=cmd_rebasear)
    s = sub.add_parser("recarimbar", help="correção mecânica: mantém a aprovação de tela, fluxo, artefato ou componente alterado para obedecer a algo já aprovado")
    s.add_argument("modulo")
    s.add_argument("--itens", required=True, help="chaves dos itens, ex.: TELA:Diario,ART:ART-TEXTOS")
    s.add_argument("--regra", required=True, help="a decisão que já decide o caso, ex.: 'DEC-003: vale o RF aprovado'")
    s.add_argument("--divergencias", required=True, help="DIV-NNN cadastradas, separadas por vírgula")
    s.add_argument("--resumo", default="", help="o que mudou, em uma linha (vai para correcoes-mecanicas/)")
    s.add_argument("--aplicar", action="store_true")
    s.set_defaults(f=cmd_recarimbar)
    s = sub.add_parser("consolidar", help="gera o relatório consolidado (só leitura) com todos os itens e o histórico de decisões")
    s.add_argument("modulo")
    s.add_argument("--saida", default="", help="arquivo HTML (padrão: 10-revisoes-de-requisitos/<modulo>/consolidado/revisao-consolidada.html)")
    s.set_defaults(f=cmd_consolidar)
    s = sub.add_parser("indice", help="gera o README de cada módulo (fora do git)")
    s.add_argument("modulo", nargs="?", default="todos")
    s.set_defaults(f=cmd_indice)
    s = sub.add_parser("coletar", help="imprime o inventário e a auditoria em JSON")
    s.add_argument("modulo")
    s.set_defaults(f=cmd_coletar)
    a = ap.parse_args()
    if getattr(a, "propagar", False) and not getattr(a, "confirmado_por", "").strip():
        ap.error("--propagar exige --confirmado-por: a propagação só roda com a confirmação explícita do responsável, registrada no estado.json")
    a.f(a)


if __name__ == "__main__":
    main()
