#!/usr/bin/env python3
"""Specs de implementação: requisito aprovado -> spec por componente -> código -> validação.

Para cada RF de um módulo, gera uma spec por componente que o implementa
(`app-android`, `app-ios`, `web-app`, `landing-page`, `web-admin-app`, `servico-identidade-familia`,
`api-agente`...), em `11-especificacoes/<modulo>/<capacidade>/<RF-ID>/<componente>.md`,
mais a visão do RF (`README.md` da pasta do RF), a fila de trabalho de cada
componente (`<modulo>/_por-componente/<componente>.md`) e as specs dos componentes
do design system por plataforma (`00-design-system/<Componente>/<plataforma>.md`).

Cada spec liga o RF à história e aos cenários (critérios de aceite), às regras de
negócio, aos contratos e seus schemas, às telas, estados, tamanhos, componentes do
design system e fluxos aprovados, aos RNF e ADRs, às ferramentas do assistente, ao
lugar do código em `codigo/` e ao registro de validação em `06-qualidade/validacoes`.

A spec guarda a **base**: o hash de cada artefato de que deriva (o mesmo hash das
revisões e das validações). Se um artefato muda, `verificar` mostra a spec como
desatualizada, e `gerar` reescreve as seções geradas, registra a mudança no
histórico e, se a spec já estava em implementação ou implementada, muda o status
para `a atualizar`. A seção "Notas de implementação", o `status` e o `responsavel`
são preservados.

Uso (a partir da raiz do repositório; só biblioteca padrão, Python 3.9+):

    python3 -I 11-especificacoes/_ferramentas/especificacao.py gerar 01-identidade-e-familia [--rf RF-IDF-CONVITE-001]
    python3 -I 11-especificacoes/_ferramentas/especificacao.py verificar [<modulo>|todos] [--estrito]
    python3 -I 11-especificacoes/_ferramentas/especificacao.py status RF-IDF-CONVITE-001 app-android "em implementação" [--responsavel "<quem>"]
    python3 -I 11-especificacoes/_ferramentas/especificacao.py status ds:Button app-android implementada

`verificar` sai com código 1 se houver erro (spec faltando, status inválido, spec
em implementação ou implementada sem estar pronta); com `--estrito`, spec
desatualizada também é erro.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import importlib.util
import json
import glob
import os
import re
import subprocess
import sys

sys.dont_write_bytecode = True  # não deixa __pycache__ nas pastas de ferramentas importadas

PASTA = "11-especificacoes"
DS_PASTA = f"{PASTA}/00-design-system"
VALIDACAO_PY = "06-qualidade/validacoes/_ferramentas/validacao.py"
CATALOGO_IA = "01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md"
MODULOS_CAMADAS = "03-arquitetura/01-sistema/09-modulos-e-camadas/README.md"
AVALIACAO_IA = "06-qualidade/avaliacao-do-assistente/README.md"
ESTRATEGIA = "06-qualidade/estrategia-de-testes/README.md"
COMANDOS = "07-devops/README.md"
PLATAFORMAS_DS = "05-design/design-system/plataformas.md"
I18N_DS = "05-design/design-system/internacionalizacao.md"
ADAPT_DS = "05-design/design-system/adaptatividade.md"

STATUS = ["a fazer", "em implementação", "implementada", "a atualizar", "obsoleta"]
STATUS_ATIVOS = ("em implementação", "implementada")
SIGLA_STATUS = {"a fazer": "AF", "em implementação": "EI", "implementada": "OK", "a atualizar": "AT", "obsoleta": "OB"}

ABREV = {"and": "app-android", "ios": "app-ios", "web": "web-app", "admin": "web-admin-app",
         "land": "landing-page", "agente": "api-agente", "mcp-mem": "mcp-membros", "mcp": "mcp-backoffice", "id-fam": "servico-identidade-familia",
         "ali": "servico-alimentacao", "sau": "servico-saude", "bko": "servico-backoffice",
         "tar": "servico-tarefas-e-calendario", "notif": "servico-notificacoes"}
SIGLA = {v: k for k, v in ABREV.items()}
UI = {"app-android", "app-ios", "web-app", "web-admin-app", "landing-page"}
SERVICOS = {"servico-identidade-familia", "servico-alimentacao", "servico-saude", "servico-backoffice",
            "servico-tarefas-e-calendario", "servico-notificacoes"}
ORDEM_COMP = ["servico-identidade-familia", "servico-alimentacao", "servico-saude", "servico-backoffice",
              "servico-tarefas-e-calendario", "servico-notificacoes", "api-agente", "mcp-membros", "mcp-backoffice",
              "app-android", "app-ios", "web-app", "landing-page", "web-admin-app"]
# Componentes que só recebem specs dos RFs do próprio módulo (decisão do responsável em 2026-12-08)
MODULO_DEDICADO = {"api-agente": "04-assistente-ia", "mcp-membros": "04-assistente-ia"}
# Todo RF do backoffice cita o servidor MCP, porque as ferramentas saem dos contratos (ADR-0062 §2): só os RFs do próprio
# servidor têm o que implementar nele.
PREFIXO_DEDICADO = {"mcp-backoffice": "RF-BKO-MCP-"}
CHAMA_CONTRATOS = ("api-agente", "mcp-membros", "mcp-backoffice")  # chamam os contratos dos serviços; não os tratam
PLATAFORMAS_DS_ALVO = ["app-android", "app-ios", "web-app"]
USAM_UI_DO_WEB = ("landing-page", "web-admin-app")  # usam o mesmo @mfp/ui do web-app: a spec do componente é a do web-app

SVC_PASTA = {"servico-identidade-familia": "family", "servico-alimentacao": "nutrition", "servico-saude": "health", "servico-backoffice": "backoffice",
             "servico-tarefas-e-calendario": "planner", "servico-notificacoes": "notifications"}

# Onde mora cada componente no código e como se testa (ADR-0030 a 0036, 09-modulos-e-camadas)
PLAT = {
    "app-android": {
        "raiz": "codigo/apps/app-android",
        "modulo": "feature/{m}",
        "camadas": "src/main/kotlin/com/myfamilypal/feature/{m}/{{domain,application,adapters/outbound,adapters/inbound,di}}",
        "teste": "feature/{m}/src/test/kotlin/com/myfamilypal/feature/{m}/{Classe}Test.kt",
        "teste_ui": "feature/{m}/src/androidTest/kotlin/com/myfamilypal/feature/{m}/{Classe}UiTest.kt",
        "niveis": "unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)",
        "verificar": "`./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`)",
        "onde": "CI ci-app-android (unidade) · Local emulador (instrumentado)",
        "ds_alvo": "`Mfp{C}` em `:core:designsystem`",
        "ds_arquivo": "codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/Mfp{C}.kt",
        "pr": ".github/PULL_REQUEST_TEMPLATE/app-android.md",
        "nome_modulo": "`:feature:{m}`",
    },
    "app-ios": {
        "raiz": "codigo/apps/app-ios",
        "modulo": "Packages/Features/{M}",
        "camadas": "Sources/MFPFeature{M}/{{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}}",
        "teste": "Packages/Features/{M}/Tests/MFPFeature{M}Tests/{Classe}Tests.swift",
        "teste_ui": "Packages/Features/{M}/Tests/MFPFeature{M}Tests/{Classe}UiTests.swift",
        "niveis": "unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR)",
        "verificar": "`scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac)",
        "onde": "Local simulador iOS",
        "ds_alvo": "`Mfp{C}` no target `MFPDesignSystem` (`Packages/Core`)",
        "ds_arquivo": "codigo/apps/app-ios/Packages/Core/Sources/MFPDesignSystem/Components.swift",
        "pr": ".github/PULL_REQUEST_TEMPLATE/app-ios.md",
        "nome_modulo": "`MFPFeature{M}`",
    },
    "web-app": {
        "raiz": "codigo/apps/web-app",
        "modulo": "modules/{m}",
        "camadas": "src/{{domain,application,adapters/outbound,adapters/inbound,di}}",
        "teste": "modules/{m}/tests/{arquivo}.test.tsx",
        "teste_ui": "modules/{m}/tests/{arquivo}.test.tsx",
        "niveis": "unidade e componente (Vitest + Testing Library) em `tests/`",
        "verificar": "`pnpm --filter \"./apps/web-app/**\" run \"/^(typecheck|test|lint)$/\"` (em `codigo/`)",
        "onde": "CI ci-web-app",
        "ds_alvo": "`{C}` exportado por `@mfp/ui`",
        "ds_arquivo": "codigo/pacotes/ui-web/src/components.tsx",
        "pr": ".github/PULL_REQUEST_TEMPLATE/web-app.md",
        "nome_modulo": "`@mfp/web-app-{m}` (remote)",
    },
    "landing-page": {
        "raiz": "codigo/apps/landing-page",
        "modulo": "src/modules/invite-fallback",
        "camadas": "{{domain,application,adapters/outbound,adapters/inbound/ui,di}}",
        "teste": "tests/{arquivo}.test.tsx",
        "teste_ui": "tests/{arquivo}.test.tsx",
        "niveis": "unidade e componente (Vitest + Testing Library), pré-renderização",
        "verificar": "`pnpm --filter @mfp/landing-page run \"/^(typecheck|test|lint|build)$/\"` (em `codigo/`)",
        "onde": "CI ci-landing-page",
        "ds_alvo": "`{C}` exportado por `@mfp/ui`",
        "ds_arquivo": "codigo/pacotes/ui-web/src/components.tsx",
        "pr": ".github/PULL_REQUEST_TEMPLATE/landing-page.md",
        "nome_modulo": "módulo `invite-fallback`",
    },
    "web-admin-app": {
        "raiz": "codigo/apps/web-admin-app",
        "modulo": "src/modules/{m}",
        "camadas": "{{domain,application,adapters/outbound,adapters/inbound,di}}",
        "teste": "tests/{arquivo}.test.tsx",
        "teste_ui": "tests/{arquivo}.test.tsx",
        "niveis": "unidade e componente (Vitest + Testing Library) em `tests/`",
        "verificar": "`pnpm --filter @mfp/web-admin-app run \"/^(typecheck|test|lint|build)$/\"` (em `codigo/`)",
        "onde": "CI ci-web-admin-app",
        "ds_alvo": "`{C}` exportado por `@mfp/ui`",
        "ds_arquivo": "codigo/pacotes/ui-web/src/components.tsx",
        "pr": ".github/PULL_REQUEST_TEMPLATE/web-admin-app.md",
        "nome_modulo": "módulo `{m}`",
    },
    "servico": {
        "raiz": "codigo/servicos/servicos-cqrs/{svc}",
        "modulo": "{lado}",
        "camadas": "src/{{domain,application,ports,adapters,main}}",
        "teste": "{lado}/tests/{arquivo}.test.ts",
        "niveis": "unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema)",
        "verificar": "`pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side`",
        "onde": "CI ci-servicos-cqrs",
        "pr": ".github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md",
    },
    "api-agente": {
        "raiz": "codigo/servicos/api-agente",
        "modulo": "src",
        "camadas": "src/{{domain,application,ports,adapters,main}}",
        "teste": "tests/tools/{arquivo}.test.ts",
        "niveis": "unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`)",
        "verificar": "`pnpm --filter <pacote da api-agente> run \"/^(typecheck|test|lint)$/\"` (a criar com o código)",
        "onde": "CI ci-api-agente · dev (avaliação)",
        "pr": ".github/PULL_REQUEST_TEMPLATE/api-agente.md",
    },
    "mcp-membros": {
        "raiz": "codigo/servicos/mcp-membros",
        "modulo": "src",
        "camadas": "src/{{domain,application,adapters/inbound,adapters/outbound,generated}}",
        "teste": "tests/{arquivo}.test.ts",
        "niveis": "unidade (liberação, confirmação, limites) e servidor com os serviços simulados (token, erros, paridade das ferramentas geradas)",
        "verificar": "`pnpm --filter <pacote do mcp-membros> run \"/^(typecheck|test|lint)$/\"` (a criar com o código)",
        "onde": "CI (a criar com o código) · dev (cliente de IA real, manual)",
        "pr": ".github/pull_request_template.md",
    },
    "mcp-backoffice": {
        "raiz": "codigo/servicos/mcp-backoffice",
        "modulo": "src",
        "camadas": "src/{{domain,application,ports,adapters/inbound,adapters/outbound,generated,main}}",
        "teste": "tests/{arquivo}.test.ts",
        "niveis": "unidade (ferramentas geradas, erros, limite) e servidor com o cliente MCP oficial e a API de gestão simulada (token, papéis, duas etapas, paridade)",
        "verificar": "`pnpm --filter @mfp/mcp-backoffice run \"/^(typecheck|test|build)$/\"` (em `codigo/`)",
        "onde": "CI ci-mcp-backoffice · dev (cliente de IA real, manual)",
        "pr": ".github/pull_request_template.md",
    },
}

UI_PISTAS = re.compile(r"\b(tela|toca|toque|botão|bot[aã]o|vê|v[eê]|mostra|exibe|campo|folha|aviso|cart[aã]o|abre|desabilitad|caixa|menu|aba|confirma[çc][aã]o|snackbar|banner|lista|carregando|splash|navega)", re.I)
DOM_PISTAS = re.compile(r"\b(cria|criad|registr|evento|expira|inv[aá]lid|v[aá]lid|nenhum|apaga|exclu|remov|papel|permiss|idempot|token|pendente|vincula|desvincula|convert|grava|salva|persist|administrador|respons[aá]vel|sess[aã]o)", re.I)

R = ""
val = None  # módulo validacao.py
rr = None   # módulo revisao_requisitos.py
mapa = None  # mapa_de_tela.Mapa (mapa da tela por stack e medidas do protótipo)


# ------------------------------------------------------------------ utilidades

def raiz() -> str:
    out = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True, check=True)
    return out.stdout.strip()


def carregar_modulos() -> None:
    global val, rr, mapa
    spec_m = importlib.util.spec_from_file_location("mapa_de_tela", os.path.join(R, PASTA, "_ferramentas", "mapa_de_tela.py"))
    mod_m = importlib.util.module_from_spec(spec_m)
    spec_m.loader.exec_module(mod_m)
    mapa = mod_m.Mapa(R)
    spec = importlib.util.spec_from_file_location("validacao", os.path.join(R, VALIDACAO_PY))
    val = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(val)
    val.R = R
    val.rr = val.carregar_revisao()
    rr = val.rr


def hoje() -> str:
    return dt.date.today().isoformat()


def ler(p: str) -> str:
    return rr.ler(p)


def escrever(p: str, txt: str) -> bool:
    """Grava só se o conteúdo mudou. Devolve True se gravou."""
    caminho = os.path.join(R, p)
    if os.path.exists(caminho):
        with open(caminho, encoding="utf-8") as f:
            if f.read() == txt:
                return False
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    with open(caminho, "w", encoding="utf-8") as f:
        f.write(txt)
    return True


def link(destino: str, pasta_saida: str, rotulo: str | None = None, ancora: str = "") -> str:
    rot = rotulo if rotulo is not None else f"`{destino}`"
    return f"[{rot}]({rr.rel_link(destino, pasta_saida)}{('#' + ancora) if ancora else ''})"


def cel(t: str) -> str:
    return re.sub(r"\s+", " ", str(t)).replace("|", "/").strip()


def camel(rid: str) -> str:
    return "".join(p.capitalize() for p in rid.lower().split("-"))


def hash_base(base: dict) -> str:
    h = hashlib.sha256()
    for (t, a), v in sorted(base.items()):
        h.update(f"{t}|{a}|{v}\n".encode())
    return h.hexdigest()[:16]


def ok(b: bool) -> str:
    return "✅" if b else "⛔"


# ------------------------------------------------------------------ configuração do módulo

def config_modulo(mod: str, inv: dict) -> dict:
    p = f"{PASTA}/{mod}/config.json"
    cfg = {}
    if os.path.exists(os.path.join(R, p)):
        cfg = json.loads(ler(p))
    cfg.setdefault("ordem_capacidades", inv["caps"])
    cfg.setdefault("modulo_por_capacidade", {})
    cfg.setdefault("modulo_por_rf", {})
    cfg.setdefault("prerequisitos", {})
    return cfg


def modulo_cliente(cfg: dict, rid: str, cap: str) -> str:
    return cfg["modulo_por_rf"].get(rid) or cfg["modulo_por_capacidade"].get(cap) or cap


# ------------------------------------------------------------------ coleta

def ferramentas_assistente(mod: str, cap: str) -> list[dict]:
    p = f"{rr.PASTA_RF}/{mod}/capacidades/{cap}/uso-via-assistente/README.md"
    out = []
    for cab, linhas, _ in rr.tabelas(ler(p)):
        if not cab or cab[0].strip().lower() != "ferramenta":
            continue
        idx = {h.strip().lower(): i for i, h in enumerate(cab)}
        for c in linhas:
            if not c or not c[0].startswith("`"):
                continue
            g = lambda k: c[idx[k]] if k in idx and idx[k] < len(c) else ""
            out.append({"nome": c[0].strip("` "), "tipo": g("tipo"), "faz": g("o que faz"), "quem": g("quem pode usar"),
                        "confirmacao": g("confirmação"), "rfs": rr.expandir_ids(g("requisitos")), "fonte": p,
                        "hash": rr.hash_de(" | ".join(c))})
    return out


def componentes_do_rf(linha: dict, mod: str, rid: str) -> list[str]:
    abrevs = [x.strip() for x in re.split(r"[,;]", linha.get("componentes", "")) if x.strip()]
    comps = []
    for a in abrevs:
        if a == "apps":
            comps += ["app-android", "app-ios", "web-app"]
        elif a in ABREV:
            comps.append(ABREV[a])
    # Componente com requisitos próprios só ganha spec a partir do módulo dele
    # (a api-agente tem cronograma próprio, guiado pelos RF-IA-*, e não acompanha a interface).
    comps = [c for c in comps if MODULO_DEDICADO.get(c, mod) == mod and rid.startswith(PREFIXO_DEDICADO.get(c, ""))]
    return sorted(set(comps), key=lambda c: ORDEM_COMP.index(c) if c in ORDEM_COMP else 99)


def siglas_sem_spec(ctx: dict) -> dict[str, int]:
    """Siglas da coluna "Componentes" que o gerador não conhece → em quantos RFs: o componente fica sem spec."""
    out: dict[str, int] = {}
    for r in ctx["rfs"]:
        for a in {x.strip() for x in re.split(r"[,;]", r["linha"].get("componentes", "")) if x.strip()}:
            if a != "apps" and a not in ABREV:
                out[a] = out.get(a, 0) + 1
    return out


def contratos_do_rf(linha: dict) -> list[str]:
    return list(dict.fromkeys(re.findall(r"\b(?:CMD|QRY|EVT)-\w+", linha.get("contratos", ""))))


def rnfs_do_rf(linha: dict) -> list[str]:
    return list(dict.fromkeys(re.findall(r"RNF-[A-Z0-9-]+-\d{3}", linha.get("rnf", ""))))


def adrs_do_rf(linha: dict, telas: list[dict]) -> list[str]:
    ids = re.findall(r"ADR-\d{4}", linha.get("adr", ""))
    return sorted(set(ids))


def localizar_rnf(rid: str) -> str:
    for base, _, arqs in os.walk(os.path.join(R, val.RNF_DIR)):
        for a in sorted(arqs):
            if a.endswith(".md"):
                p = os.path.relpath(os.path.join(base, a), R)
                if re.search(rf"^\|\s*\**`?{re.escape(rid)}\b", ler(p), re.M) or re.search(rf"^#+\s.*{re.escape(rid)}", ler(p), re.M):
                    return p
    return ""


def base_da_spec(rid: str, comp: str, base_rf: dict, tools: list[dict]) -> dict:
    """Recorte da base do RF que interessa ao componente."""
    base = {}
    for (t, a), h in base_rf.items():
        if t in ("Tela", "Componente", "Fluxo") and comp not in UI:
            continue
        base[(t, a)] = h
    if comp == "api-agente":
        for f in tools:
            base[("Ferramenta", f["nome"])] = f["hash"]
    return base


def base_das_telas(telas: list[dict]) -> dict:
    """Base das telas de outro módulo, que `validacao.base_atual` não cobre: se o protótipo delas mudar, a spec envelhece."""
    base = {}
    for t in telas:
        if t.get("modulo"):
            base[("Tela", t["id"])] = t["hash"]
            dono = val.inventario(t["modulo"])["itens"]
            base.update({("Componente", c): dono[f"COMP:{c}"]["hash"] for c in t.get("componentes", []) if f"COMP:{c}" in dono})
    return base


def telas_de_outros_modulos(inv: dict, rid: str) -> list[dict]:
    """Telas aprovadas de outro módulo que citam o RF (DEC-314), completas como no inventário do dono, com `modulo` = pasta dele."""
    out = []
    for e in inv.get("telas_externas", {}).get(rid, []):
        dono = rr.resolver_modulo(e["modulo"])
        out.append({**val.inventario(dono)["itens"][f"TELA:{e['id']}"], "modulo": dono})
    return out


def contexto(mod: str) -> dict:
    inv = val.inventario(mod)
    est = rr.carregar_estado_global(mod)   # ADRs, componentes e artefatos aprovados na revisão de outro módulo também valem
    aud = rr.auditar_inv(inv, est)
    cfg = config_modulo(mod, inv)
    itens = inv["itens"]
    pronto = {r["id"]: r for r in aud["rfs"]}
    tools_cap = {cap: ferramentas_assistente(mod, cap) for cap in inv["caps"]}
    ctx = {"mod": mod, "inv": inv, "est": est, "aud": aud, "cfg": cfg, "rfs": [], "ds": {}}
    ordem = {c: i for i, c in enumerate(cfg["ordem_capacidades"])}
    rids = sorted(inv["rfs"], key=lambda r: (ordem.get(itens[f"RF:{r}"]["capacidade"], 99), inv["rfs"].index(r)))
    for rid in rids:
        rf = itens[f"RF:{rid}"]
        cap = rf["capacidade"]
        linha = (inv.get("matriz") or {}).get(rid) or {}
        tools = [f for f in tools_cap[cap] if rid in f["rfs"]]
        telas = [it for it in itens.values() if it.get("tipo") == "TELA" and rid in it.get("rfs", [])]
        # RF desenhado só em telas de outro módulo: elas são as telas da spec. Se o módulo já tem tela para o RF, as de
        # fora entram só como referência.
        externas = telas_de_outros_modulos(inv, rid)
        outras_telas = externas if telas else []
        telas = telas or externas
        fluxos = [it for it in itens.values() if it.get("tipo") == "FLUXO" and rid in it.get("rfs", [])]
        ds = sorted({c for t in telas for c in t.get("componentes", [])})
        for c in ds:
            ctx["ds"].setdefault(c, {"telas": set(), "rfs": set()})
            ctx["ds"][c]["telas"].update(t["nome"] for t in telas if c in t.get("componentes", []))
            ctx["ds"][c]["rfs"].add(rid)
        pqs = [it for it in itens.values() if it.get("tipo") == "PQ" and rid in it.get("rfs", [])]
        sit = rr.situacao_revisao(rf, est, f"RF:{rid}")
        ctx["rfs"].append({
            "id": rid, "rf": rf, "cap": cap, "linha": linha, "tools": tools, "telas": telas, "outras_telas": outras_telas, "fluxos": fluxos,
            "ds": ds, "pqs": pqs, "sit": sit, "aud": pronto.get(rid, {}),
            "comps": componentes_do_rf(linha, mod, rid), "contratos": contratos_do_rf(linha),
            "rnfs": rnfs_do_rf(linha), "adrs": adrs_do_rf(linha, telas),
            "base_rf": {**val.base_atual(rid), **base_das_telas(telas)}, "modulo_cliente": modulo_cliente(cfg, rid, cap),
        })
    return ctx


# ------------------------------------------------------------------ caminhos

def pasta_rf(mod: str, cap: str, rid: str) -> str:
    return f"{PASTA}/{mod}/{cap}/{rid}"


def caminho_spec(mod: str, cap: str, rid: str, comp: str) -> str:
    return f"{pasta_rf(mod, cap, rid)}/{comp}.md"


def caminho_ds(comp_ds: str, plat: str) -> str:
    return f"{DS_PASTA}/{comp_ds}/{plat}.md"


def caminho_fila(mod: str, comp: str) -> str:
    return f"{PASTA}/{mod}/_por-componente/{comp}.md"


# ------------------------------------------------------------------ leitura de specs existentes

def ler_spec(p: str) -> dict:
    if not os.path.exists(os.path.join(R, p)):
        return {}
    txt = ler(p)
    fm, corpo = rr.separar_fm(txt)
    manual = re.search(r"<!-- manual:inicio -->\n?(.*?)<!-- manual:fim -->", corpo, re.S)
    hist = []
    sec = re.search(r"^## Histórico\n(.*)$", corpo, re.S | re.M)
    if sec:
        for l in sec.group(1).splitlines():
            if l.startswith("| 20"):
                hist.append(l)
    base = {}
    sb = re.search(r"^## \d+\. Base desta spec\n(.*?)(?=^## |\Z|<!-- gerado:fim -->)", corpo, re.S | re.M)
    if sb:
        for c in (rr.celulas(l) for l in sb.group(1).splitlines() if l.startswith("| ") and not l.startswith("| Tipo") and not l.startswith("|---")):
            if len(c) >= 3:
                base[(c[0], c[1].strip("`"))] = c[2].strip("`")
    return {"fm": fm, "manual": manual.group(1) if manual else None, "hist": hist, "base": base, "txt": txt}


def mudancas(antiga: dict, nova: dict) -> list[str]:
    out = []
    for k in sorted(set(antiga) | set(nova)):
        a, n = antiga.get(k), nova.get(k)
        if a == n:
            continue
        rot = f"{k[0]} `{k[1]}`"
        if a is None:
            out.append(f"{rot} (novo)")
        elif n is None:
            out.append(f"{rot} (removido)")
        else:
            out.append(f"{rot} ({a[:8]}→{n[:8]})")
    return out


MANUAL_PADRAO = "Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.\n"


def montar(fm_linhas: list[str], titulo: str, gerado: str, manual: str | None, hist: list[str]) -> str:
    return ("---\n" + "\n".join(fm_linhas) + "\n---\n\n" + f"# {titulo}\n\n<!-- gerado:inicio -->\n" + gerado.rstrip() + "\n<!-- gerado:fim -->\n\n"
            "## Notas de implementação\n\n<!-- manual:inicio -->\n" + (manual if manual is not None else MANUAL_PADRAO) + "<!-- manual:fim -->\n\n"
            "## Histórico\n\n| Data | Evento | Detalhe |\n|---|---|---|\n" + "\n".join(hist) + "\n")


def status_e_historico(ant: dict, base_nova: dict, rotulo_criacao: str) -> tuple[str, str, list[str], list[str]]:
    status = ant.get("fm", {}).get("status", "a fazer") if ant else "a fazer"
    resp = ant.get("fm", {}).get("responsavel", "") if ant else ""
    hist = list(ant.get("hist", [])) if ant else []
    difs: list[str] = []
    if not ant:
        hist.append(f"| {hoje()} | criada | {rotulo_criacao} |")
    else:
        difs = mudancas(ant.get("base", {}), base_nova)
        if difs:
            if status in STATUS_ATIVOS:
                hist.append(f"| {hoje()} | base alterada; status {status} → a atualizar | {cel('; '.join(difs))} |")
                status = "a atualizar"
            else:
                hist.append(f"| {hoje()} | base alterada | {cel('; '.join(difs))} |")
    return status, resp, hist, difs


def tabela_base(base: dict) -> str:
    linhas = ["| Tipo | Artefato | Hash |", "|---|---|---|"]
    for (t, a), h in sorted(base.items(), key=lambda kv: (val.TIPOS_BASE.index(kv[0][0]) if kv[0][0] in val.TIPOS_BASE else 99, kv[0][1])):
        linhas.append(f"| {t} | `{a}` | `{h}` |")
    return "\n".join(linhas)


# ------------------------------------------------------------------ prontidão

def prontidao(ctx: dict, r: dict, comp: str) -> tuple[bool, list[tuple[str, bool | None, str]]]:
    """Lista de (verificação, ok/None=aviso, detalhe)."""
    itens = ctx["inv"]["itens"]
    sch = val.schemas()
    cks: list[tuple[str, bool | None, str]] = []
    sit = r["sit"]
    aprovado = sit.get("decisao") == "aprovado" and not sit.get("alterado")
    cks.append(("RF aprovado na revisão (sem mudança depois)", aprovado,
                f"aprovado na rodada {sit.get('rodada')} ({sit.get('data')})" if aprovado else (sit.get("decisao") or "sem decisão registrada") + (" e alterado depois" if sit.get("alterado") else "")))
    falhas_aud = [c["rotulo"] + (f": {c['detalhe']}" if c.get("detalhe") else "") for c in r["aud"].get("checks", []) if c["status"] == rr.FALHA]
    cks.append(("Auditoria de prontidão do RF", not falhas_aud, "sem falhas" if not falhas_aud else "; ".join(falhas_aud)))
    if comp in UI:
        nao = [t["nome"] for t in r["telas"] if t["etapa"] != "3-aprovado"]
        cks.append(("Telas em `3-aprovado`", not nao if r["telas"] else None,
                    ", ".join(t["nome"] for t in r["telas"]) if r["telas"] and not nao else (f"fora de 3-aprovado: {', '.join(nao)}" if nao else "RF sem tela desenhada (confirme se a interface é do sistema)")))
        nao_c = [c for c in r["ds"] if ctx["inv"]["comps_todos"].get(c, {}).get("etapa") != "3-aprovado"]
        cks.append(("Componentes do design system em `3-aprovado`", not nao_c, f"{len(r['ds'])} componentes" if not nao_c else "fora de 3-aprovado: " + ", ".join(nao_c)))
        if r["fluxos"]:
            nao_f = [f["nome"] for f in r["fluxos"] if f["etapa"] != "3-aprovado"]
            cks.append(("Fluxos em `3-aprovado`", not nao_f, ", ".join(f["nome"] for f in r["fluxos"]) if not nao_f else "fora: " + ", ".join(nao_f)))
    usados = [c for c in r["contratos"] if not ((comp in UI or comp in CHAMA_CONTRATOS) and c.startswith("EVT-"))]
    if usados:
        falta = [c for c in usados if not sch.get(c.split("-", 1)[1])]
        cks.append(("Schemas dos contratos em `codigo/contratos`", not falta, f"{len(usados)} publicados" if not falta else "sem schema: " + ", ".join(falta)))
    for pre in ctx["cfg"]["prerequisitos"].get(comp, []):
        cks.append(("Pré-requisito do componente", None, pre))
    if r["pqs"]:
        abertas = [p["id"] for p in r["pqs"] if not p.get("decidido_doc") and rr.situacao_revisao(p, ctx["est"], f"PQ:{p['id']}").get("decisao") != "aprovado"]
        cks.append(("Perguntas em aberto ligadas ao RF", not abertas, "todas decididas: " + ", ".join(p["id"] for p in r["pqs"]) if not abertas else "abertas: " + ", ".join(abertas)))
    pronto = all(v is not False for _, v, _ in cks)
    return pronto, cks


def tabela_prontidao(cks) -> str:
    linhas = ["| Verificação | Situação | Detalhe |", "|---|---|---|"]
    for rot, v, det in cks:
        s = "✅" if v is True else ("⛔" if v is False else "⚠️")
        linhas.append(f"| {rot} | {s} | {cel(det)} |")
    return "\n".join(linhas)


# ------------------------------------------------------------------ geração: spec RF × componente

def sugestao_criterio(comp: str, texto: str) -> str:
    ui, dom = bool(UI_PISTAS.search(texto)), bool(DOM_PISTAS.search(texto))
    if comp in UI:
        return "cobre" if ui else "provável N/A"
    if comp in SERVICOS:
        return "cobre" if dom else "provável N/A"
    return "cobre se o pedido vier pelo assistente"


def nivel_e_teste(comp: str, r: dict, svc_lado: str) -> tuple[str, str]:
    rid = r["id"]
    m = r["modulo_cliente"]
    arquivo = rid.lower()
    if comp in UI:
        p = PLAT[comp]
        t = p["teste"].format(m=m, M=m.capitalize(), Classe=camel(rid), arquivo=arquivo)
        return ("unidade + componente" if comp in USAM_UI_DO_WEB else "unidade + UI"), f"{p['raiz']}/{t}"
    if comp in SERVICOS:
        return "unidade + integração", f"codigo/servicos/servicos-cqrs/{comp}/{svc_lado}/tests/{arquivo}.test.ts"
    if comp == "api-agente":
        return "unidade + avaliação", f"codigo/servicos/api-agente/tests/tools/{arquivo}.test.ts"
    if comp == "mcp-membros":
        return "unidade + servidor simulado", f"codigo/servicos/mcp-membros/tests/{arquivo}.test.ts"
    if comp == "mcp-backoffice":
        return "unidade + servidor simulado", "codigo/servicos/mcp-backoffice/tests/"
    return "", ""


def papel_contrato(comp: str, c: str) -> str:
    if comp in UI or comp in CHAMA_CONTRATOS:
        quem = "envia" if comp in UI else "ferramenta chama"
        if c.startswith("CMD-"):
            return f"{quem} (`POST`, com `Idempotency-Key` por tentativa)"
        if c.startswith("QRY-"):
            return "consulta (`GET`); respeita a consistência eventual" if comp in UI else "ferramenta consulta"
        return "—"
    if c.startswith("CMD-"):
        return "trata no `command-side` (handler + agregado + outbox)"
    if c.startswith("QRY-"):
        return "responde no `query-side` (projeção)"
    return "publica pelo outbox no `command-side`; projeções do `query-side` consomem"


def secao_onde(comp: str, r: dict, saida: str, ctx: dict) -> str:
    m = r["modulo_cliente"]
    out = []
    if comp in UI:
        p = PLAT[comp]
        mod_dir = f"{p['raiz']}/{p['modulo'].format(m=m, M=m.capitalize())}"
        existe = os.path.isdir(os.path.join(R, mod_dir))
        out.append(f"- **Módulo:** {p['nome_modulo'].format(m=m, M=m.capitalize())} em `{mod_dir}/` ({'já existe na fundação' if existe else 'a criar pela receita de 09-modulos-e-camadas §6'}).")
        out.append(f"- **Camadas:** `{p['camadas'].format(m=m, M=m.capitalize())}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.")
        out.append(f"- **Regras de arquitetura:** {link(MODULOS_CAMADAS, saida, '09-modulos-e-camadas §3.3', '33-regras-obrigatórias-e-verificáveis')} (R1 a R7). Navegação para outro domínio só por `core:navigation`.")
        out.append(f"- **Arquitetura do componente:** {link(f'03-arquitetura/02-por-componente/{comp}/README.md', saida, f'03-arquitetura/02-por-componente/{comp}')} · ficha {link(f'04-componentes/{comp}/README.md', saida, f'04-componentes/{comp}')}.")
    elif comp in SERVICOS:
        raiz_svc = f"codigo/servicos/servicos-cqrs/{comp}"
        gerado = os.path.isdir(os.path.join(R, raiz_svc, "command-side"))
        out.append(f"- **Serviço:** `{raiz_svc}/` ({'gerado' if gerado else 'ainda não gerado: `node scripts/new-service.ts ' + comp + ' ' + SVC_PASTA.get(comp, '?') + '` em `codigo/servicos/servicos-cqrs` (ADR-0033)'}); rota base `/api/{SVC_PASTA.get(comp, '?')}`.")
        out.append("- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).")
        out.append(f"- **Regras de arquitetura:** {link(MODULOS_CAMADAS, saida, '09-modulos-e-camadas §3.2 e §3.3', '32-serviços-command-side-e-query-side-e-api-agente')}; autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).")
        out.append(f"- **Arquitetura e ficha:** {link('03-arquitetura/02-por-componente/servicos-cqrs/README.md', saida, '03-arquitetura/02-por-componente/servicos-cqrs')} · {link(f'04-componentes/servicos-cqrs/{comp}/README.md', saida, f'04-componentes/servicos-cqrs/{comp}')} · {link('03-arquitetura/01-sistema/04-dados/README.md', saida, 'modelo de dados')}.")
    elif comp == "api-agente":
        existe = os.path.isdir(os.path.join(R, "codigo/servicos/api-agente/src/domain"))
        out.append(f"- **Componente:** `codigo/servicos/api-agente/` ({'código existente' if existe else 'só README: o código nasce com o primeiro RF do assistente'}); rota `/agent`.")
        out.append(f"- **Ferramentas:** uma por linha da tabela abaixo, registradas no {link(CATALOGO_IA, saida, 'catálogo de ferramentas')}. A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).")
        out.append(f"- **Arquitetura e ficha:** {link('03-arquitetura/02-por-componente/api-agente/README.md', saida, '03-arquitetura/02-por-componente/api-agente')} · {link('04-componentes/api-agente/README.md', saida, '04-componentes/api-agente')}.")
    elif comp == "mcp-membros":
        existe = os.path.isdir(os.path.join(R, "codigo/servicos/mcp-membros/src/domain"))
        out.append(f"- **Componente:** `codigo/servicos/mcp-membros/` ({'código existente' if existe else 'a criar com o primeiro RF do MCP'}); rota `/mcp`.")
        out.append(f"- **Ferramentas:** geradas dos contratos com `x-assistant.exposed`, as mesmas do {link(CATALOGO_IA, saida, 'catálogo de ferramentas')}. Cada chamada confere antes a liberação e o aceite, e fala com os serviços só com o token derivado (ADR-0084).")
        out.append(f"- **Arquitetura e ficha:** {link('03-arquitetura/02-por-componente/mcp-membros/README.md', saida, '03-arquitetura/02-por-componente/mcp-membros')} · {link('04-componentes/mcp-membros/README.md', saida, '04-componentes/mcp-membros')}.")
    elif comp == "mcp-backoffice":
        out.append("- **Componente:** `codigo/servicos/mcp-backoffice/`; rota `/mcp`.")
        out.append(f"- **Ferramentas:** uma por contrato de `codigo/contratos/*/admin`, geradas (`pnpm generate:tools`). A regra é da API de gestão: o servidor repassa o token do operador e não decide papel, motivo nem confirmação ({link('03-arquitetura/01-sistema/02-decisoes-adr/0062-servidor-mcp-do-backoffice.md', saida, 'ADR-0062')}).")
        out.append(f"- **Arquitetura e ficha:** {link('03-arquitetura/02-por-componente/mcp-backoffice/README.md', saida, '03-arquitetura/02-por-componente/mcp-backoffice')} · {link('04-componentes/mcp-backoffice/README.md', saida, '04-componentes/mcp-backoffice')}.")
    return "\n".join(out)


def secao_contratos(comp: str, r: dict, saida: str, ctx: dict) -> str:
    sch = val.schemas()
    cat = ctx["inv"].get("contratos_catalogo", {})
    linhas = []
    for c in r["contratos"]:
        if (comp in UI or comp in CHAMA_CONTRATOS) and c.startswith("EVT-"):
            continue
        ps = sch.get(c.split("-", 1)[1], [])
        s = ", ".join(link(p, saida, os.path.basename(p)) for p in ps) or "⛔ sem schema"
        catl = link(cat[c], saida, "catálogo") if c in cat else "—"
        linhas.append(f"| `{c}` | {papel_contrato(comp, c)} | {s} | {catl} |")
    extra = cel(r["linha"].get("contratos", "")) if not r["contratos"] else ""
    if not linhas:
        return f"Sem contrato próprio. Matriz: {extra or '—'}."
    nota = ""
    if comp in UI or comp in CHAMA_CONTRATOS:
        nota = ("\n\nImplemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E "
                "do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de "
                + ("`@mfp/contracts`." if comp in ("web-app", *USAM_UI_DO_WEB, *CHAMA_CONTRATOS) else "`:core:contracts`." if comp == "app-android" else "`MFPContracts`."))
    return "| Contrato | Papel neste componente | Schema | Catálogo |\n|---|---|---|---|\n" + "\n".join(linhas) + nota


DECISOES_MD = "08-governanca/atas-e-decisoes/decisoes-de-implementacao.md"
DECISOES_DIR = "08-governanca/atas-e-decisoes/decisoes"
# Como o registro de decisões nomeia cada plataforma na coluna "Onde vale".
PLATAFORMA_NA_DECISAO = {"app-android": r"\bAndroid\b", "app-ios": r"\biOS\b", "web-app": r"\b[Ww]eb\b",
                         "landing-page": r"\b[Ll]anding\b|\b[Ww]eb\b", "web-admin-app": r"\b[Bb]ackoffice\b|\bweb-admin\b"}
_TELAS_CONHECIDAS: set[str] = set()


def decisoes_vigentes() -> list[dict]:
    """Linhas `DEC-NNN` vigentes do registro de decisões de implementação (AGENTS.md, seção 7, regra 16)."""
    out = []
    for linha in "\n".join(rr.registros(DECISOES_DIR).values()).splitlines():
        cels = [c.strip() for c in linha.strip().strip("|").split("|")]
        if len(cels) < 6 or not re.match(r"^DEC-\d{3,}$", cels[0]):
            continue
        if not cels[5].lower().startswith("vigente"):
            continue
        out.append({"id": cels[0], "data": cels[1], "decisao": cels[2], "onde": cels[3], "situacao": cels[5]})
    return out


def decisoes_da_spec(comp: str, telas: list[str]) -> list[dict]:
    """Decisões que valem para estas telas nesta plataforma.

    Uma decisão que cita telas vale para as specs dos RFs dessas telas (e só na plataforma citada em "Onde vale",
    se houver). Uma decisão que não cita tela e nomeia a plataforma vale para toda spec de interface dela.
    Decisões de processo (onde trabalhar, o que pede ok) não entram.
    """
    if not _TELAS_CONHECIDAS:
        _TELAS_CONHECIDAS.update(os.path.basename(os.path.dirname(x))
                                 for x in glob.glob(os.path.join(R, "05-design/telas/*/*/*/*.dc.html")))
    pat_plat = PLATAFORMA_NA_DECISAO.get(comp)
    out = []
    for d in decisoes_vigentes():
        texto = d["decisao"] + " " + d["onde"]
        citadas = {t for t in _TELAS_CONHECIDAS if re.search(r"\b" + re.escape(t) + r"\b", texto)}
        plats = {c for c, pat in PLATAFORMA_NA_DECISAO.items() if re.search(pat, d["onde"])}
        na_plat = bool(pat_plat and re.search(pat_plat, d["onde"]))
        if citadas:
            vale = bool(citadas & set(telas)) and (not plats or na_plat)
        else:
            vale = na_plat
        if vale:
            out.append(d)
    return out


def secao_decisoes(comp: str, r: dict, saida: str) -> str:
    ds = decisoes_da_spec(comp, [t["nome"] for t in r["telas"]]) if r["telas"] else []
    if not ds:
        return ""
    out = [f"\n**Decisões do responsável que valem aqui** ({link(DECISOES_MD, saida, 'registro de decisões')}; "
           "leia a linha inteira antes de implementar):\n"]
    for d in ds:
        txt = cel(d["decisao"])
        txt = txt if len(txt) <= 320 else txt[:317].rstrip() + "…"
        sit = "" if d["situacao"].strip().lower() == "vigente" else f" _({cel(d['situacao'])})_"
        out.append(f"- **{d['id']}** ({d['data']}): {txt}{sit}")
    return "\n".join(out)


def secao_ui(comp: str, r: dict, saida: str, ctx: dict) -> str:
    out = []
    if r["telas"]:
        out.append("| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |\n|---|---|---|---|---|")
        for t in r["telas"]:
            proto = link(t["prototipo"], saida, os.path.basename(t["prototipo"])) if t.get("prototipo") else "—"
            out.append(f"| {link(t['fontes'][0], saida, t['nome'])} | {', '.join(f'`{e}`' for e in t['estados']) or '—'} | {', '.join(t['tamanhos']) or '—'} | {proto} | {t['etapa']} |")
        donos = sorted({t["modulo"] for t in r["telas"] if t.get("modulo")})
        if donos:
            out.append(f"\nTela de outro módulo ({', '.join(f'`{d}`' for d in donos)}), onde ela é revisada e aprovada: o que este RF desenha entra "
                       "no código da tela que já existe lá, e não numa tela nova.")
        pt = secao_por_tamanho(r)
        if pt:
            out.append(pt)
    else:
        out.append("Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).")
    if r["outras_telas"]:
        out.append("\n**Telas de outros módulos que citam este RF** (aprovadas no módulo dono): "
                   + ", ".join(f"{link(t['fontes'][0], saida, t['nome'])} (`{t['modulo']}`)" for t in r["outras_telas"]) + ".")
    if r["ds"]:
        plat = comp if comp in PLATAFORMAS_DS_ALVO else ("web-app" if comp in USAM_UI_DO_WEB else comp)
        out.append("\n**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):\n")
        out.append("| Componente | Spec na plataforma | Etapa do design |\n|---|---|---|")
        for c in r["ds"]:
            et = ctx["inv"]["comps_todos"].get(c, {}).get("etapa", "?")
            spec = link(caminho_ds(c, plat), saida, f"{c}/{plat}.md") if plat in PLATAFORMAS_DS_ALVO else "—"
            out.append(f"| {c} | {spec} | {et} |")
    if comp in mapa.stacks and r["telas"]:
        out.append(secao_mapa_da_tela(comp, r, saida, ctx))
    if r["fluxos"]:
        out.append("\n**Fluxos:** " + ", ".join(link(f["fontes"][0], saida, f["nome"]) for f in r["fluxos"]) + ".")
    dec = secao_decisoes(comp, r, saida)
    if dec:
        out.append(dec)
    out.append(f"\n**Sempre:** textos em recurso traduzível en-US e pt-BR ({link(I18N_DS, saida, 'internacionalização')}), "
               f"quatro tamanhos de tela com ActionDock na ação primária ({link(ADAPT_DS, saida, 'adaptatividade')}), temas claro e escuro, "
               f"tokens de {link(PLATAFORMAS_DS, saida, 'plataformas.md')}.")
    return "\n".join(out)


CONSISTENCIA_GLOB = "06-qualidade/auditorias-de-desenvolvimento/*/consistencia-prototipo.json"
_ROTULO_NAV = {"barra": "TabBar (inferior)", "rail": "NavigationRail", "gaveta": "rail expandido (gaveta)", "sem": "sem navegação"}
_ROTULO_DOCK = {"total": "botão de largura total", "fim": "botão alinhado ao fim", "": "—"}
_por_tamanho_cache: dict | None = None


def estrutura_por_tamanho() -> dict:
    """tela → {hash, por_tamanho} de todos os `consistencia-prototipo.json` (gerados por `auditoria_dev.py consistencia`)."""
    global _por_tamanho_cache
    if _por_tamanho_cache is None:
        _por_tamanho_cache = {}
        for arq in sorted(glob.glob(os.path.join(R, CONSISTENCIA_GLOB))):
            try:
                dados = json.loads(open(arq, encoding="utf-8").read())
            except (OSError, ValueError):
                continue
            for nome, t in (dados.get("telas") or {}).items():
                _por_tamanho_cache.setdefault(nome, t)
    return _por_tamanho_cache


def secao_por_tamanho(r: dict) -> str:
    """Estrutura de cada tela do RF em cada tamanho, medida no protótipo aprovado: o que muda de um tamanho para o outro."""
    est = estrutura_por_tamanho()
    linhas, notas = [], []
    for t in r["telas"]:
        e = est.get(t["nome"])
        if not e or not e.get("por_tamanho"):
            notas.append(f"- {t['nome']}: sem medição por tamanho (rode `auditoria_dev.py consistencia <modulo>`).")
            continue
        if t.get("prototipo") and e.get("hash") != hashlib.sha256(open(os.path.join(R, t["prototipo"]), "rb").read()).hexdigest()[:16]:
            notas.append(f"- {t['nome']}: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).")
        for z, l in e["por_tamanho"].items():
            # Noutro protótipo: a linha mostra a estrutura dele nesse tamanho, que é a que o app segue.
            irmao = (est.get(l.get("segue") or "") or {}).get("por_tamanho", {}).get(z)
            if irmao:
                l = {**irmao, "segue": l["segue"], "estados_diferentes": 0}
            dif = f" ({l['estados_diferentes']} estado(s) diferem)" if l.get("estados_diferentes") else ""
            linhas.append(f"| {t['nome']} | {z} | {_ROTULO_NAV.get(l['nav'], l['nav'])}{dif} | {l['paineis']}{' (lado a lado)' if l['paineis'] > 1 else ''} | "
                          f"{str(l['grade']) + ' colunas' if l['grade'] > 1 else '—'} | {_ROTULO_DOCK.get(l['dock'], l['dock'])} | {l.get('segue') or 'o próprio'} |")
    if not linhas and not notas:
        return ""
    out = ["\n**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; \"Protótipo que vale\" vem do "
           "`design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):\n"]
    if linhas:
        out += ["| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |", "|---|---|---|---|---|---|---|", *linhas]
    return "\n".join(out + ([""] if linhas and notas else []) + notas)


def secao_mapa_da_tela(comp: str, r: dict, saida: str, ctx: dict) -> str:
    """Mapa por stack (BKL-013): blocos e variantes do protótipo, nome no código, medidas próprias da tela e capturas."""
    st = mapa.stacks[comp]
    out = [f"\n**Mapa da tela para {st['rotulo']}** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; {st['medidas']}):\n",
           "| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |\n|---|---|---|---|---|"]
    locais = []
    for t in r["telas"]:
        if not t.get("prototipo"):
            continue
        m = mapa.tela(t["prototipo"], comp)
        for b in m["blocos"]:
            ex = {True: "✓", False: "falta", None: "—"}[b["existe"]]
            out.append(f"| {t['nome']} | `mfp-{b['bloco']}` | {', '.join(f'`{v}`' for v in b['variantes']) or '—'} | `{b['nome']}` | {ex} |")
        locais += [f"- {t['nome']}: {x}" for x in m["locais"]]
    out.append(f"\nVariante no código: {st['variante']}. Bloco que \"falta\" é implementado (ou estendido) no design system da plataforma antes da tela.")
    if locais:
        out.append("\n**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):\n")
        out += locais
    donos = sorted({t["modulo"] for t in r["telas"] if t.get("modulo")})   # a captura da tela fica no roteiro do dono
    caps = [c for m in [ctx["mod"], *donos] for c in mapa.capturas(m, r["id"], comp)]
    if caps:
        cp = st["capturas"]
        out.append(f"\n**Capturas esperadas** ({cp['ferramentas']}; arquivo `{cp['arquivo']}`; roteiro em {', '.join(f'`06-qualidade/auditorias-de-desenvolvimento/{m}/roteiro-de-captura.json`' for m in [ctx['mod'], *donos])}):\n")
        out.append("| Captura | Tela e estado | Tamanhos | Observação |\n|---|---|---|---|")
        for c in caps:
            obs = []
            if c["por_tamanho"]:
                obs.append("em " + ", ".join(f"{k} segue {v}" for k, v in c["por_tamanho"].items()))
            if c["so_evidencia"]:
                obs.append("só evidência, sem nota")
            if c["video"]:
                obs.append("com vídeo do fluxo")
            out.append(f"| `{c['id']}` | {c['tela']} `{c['estado'] or 'padrão'}` | {', '.join(c['tamanhos'])} | {'; '.join(obs) or '—'} |")
    return "\n".join(out)


def secao_ferramentas(r: dict, saida: str) -> str:
    if not r["tools"]:
        return "Nenhuma ferramenta do assistente cita este RF."
    l = ["| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação |", "|---|---|---|---|---|"]
    for f in r["tools"]:
        l.append(f"| `{f['nome']}` | {cel(f['tipo'])} | {cel(f['faz'])} | {cel(f['quem'])} | {cel(f['confirmacao'])} |")
    fonte = r["tools"][0]["fonte"]
    l.append(f"\nFonte: {link(fonte, saida, 'uso via assistente da capacidade')} (exemplos de pedido e limites). Avaliação: {link(AVALIACAO_IA, saida, 'avaliação do assistente')}.")
    return "\n".join(l)


def secao_regras(r: dict, saida: str, mod: str) -> str:
    if not r["rf"].get("regras"):
        return "Nenhuma regra de negócio cita este RF."
    p = f"{rr.PASTA_RF}/{mod}/capacidades/{r['cap']}/regras-de-negocio/README.md"
    l = ["| Regra | Texto |", "|---|---|"]
    for rn in r["rf"]["regras"]:
        l.append(f"| `{rn['id']}` | {cel(rn['texto'])} |")
    l.append(f"\nFonte: {link(p, saida, 'regras de negócio da capacidade')}.")
    return "\n".join(l)


def secao_qualidade(r: dict, saida: str, ctx: dict) -> str:
    out = []
    rnf_l = []
    for x in r["rnfs"]:
        p = localizar_rnf(x)
        rnf_l.append(link(p, saida, x) if p else f"`{x}`")
    transv = [x for x in ("RNF-SEG-008", "RNF-OBS-001", "RNF-OBS-003", "RNF-USAB-001", "RNF-USAB-003", "RNF-COMPAT-004") if x not in r["rnfs"]]
    out.append("- **RNF:** " + (", ".join(rnf_l) if rnf_l else "—") + f" (mais os transversais da matriz: {', '.join(transv)}).")
    itens = ctx["inv"]["itens"]
    adr_l = []
    for a in r["adrs"]:
        it = itens.get(f"ADR:{a}")
        adr_l.append(f"{link(it['fontes'][0], saida, a)} ({it['status_doc']})" if it else f"`{a}`")
    out.append("- **ADRs:** " + (", ".join(adr_l) if adr_l else "—") + ".")
    adi = [a for a in ctx["inv"].get("adiadas", []) if r["id"] in " ".join(a.values()) or r["cap"] in " ".join(a.values())]
    if adi:
        out.append("- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): " + "; ".join(f"`{a['id']}` {cel(a['item'])[:90]}" for a in adi) + ".")
    return "\n".join(out)


def secao_criterios(comp: str, r: dict, saida: str, mod: str) -> str:
    lado = "command-side"
    if comp in SERVICOS and r["contratos"] and all(c.startswith("QRY-") for c in r["contratos"]):
        lado = "query-side"
    nivel, teste = nivel_e_teste(comp, r, lado)
    cens = val.cenarios_texto(r["rf"]["historia"])
    # Casos de teste do RF (estratégia de testes §2.9): a camada declarada para este componente em cada cenário
    casos = {ln["id"]: ln["camadas"] for ln in rr.ler_casos(r["rf"].get("casos_bloco") or "")["linhas"]} if r["rf"].get("casos_bloco") else None
    ab = SIGLA.get(comp, comp)
    l = ["| Critério | Sugestão | " + ("Camada (casos de teste do RF)" if casos is not None else "Nível") + " | Teste esperado |", "|---|---|---|---|"]
    for i, (tit, txt) in enumerate(cens, 1):
        if casos is not None:
            cams = [rr.ROTULO_CAMADA[c] for c, comps in casos.get(f"C{i:02d}", {}).items() if ab in comps]
            niv = ", ".join(cams) or "— (sem caso neste componente: `N/A — motivo` no registro)"
        else:
            niv = nivel
        l.append(f"| C{i:02d} {cel(tit)} | {sugestao_criterio(comp, txt)} | {niv} | `{teste}` |")
    if casos is not None:
        for cid, cams_ in casos.items():
            if cid.startswith("T") and any(ab in comps for comps in cams_.values()):
                l.append(f"| {cid} (caso a mais) | — | " + ", ".join(rr.ROTULO_CAMADA[c] for c, comps in cams_.items() if ab in comps) + f" | `{teste}` |")
    if not cens:
        l.append("| (RF sem cenário Gherkin) | — | — | — |")
    reg = val.caminho_registro_rf(mod, r["cap"], r["id"])
    existe = os.path.exists(os.path.join(R, reg))
    siglas = ",".join(SIGLA.get(c, c) for c in r["comps"])
    p = PLAT["servico" if comp in SERVICOS else comp]
    txt = "\n".join(l)
    txt += (f"\n\n\"Sugestão\" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. "
            f"Cada teste se chama `[{r['id']}] <título do cenário>`, para `grep -r {r['id']} codigo/` achar todos.\n\n")
    txt += f"- **Níveis:** {p['niveis']}. Onde roda: {p['onde']} ({link(ESTRATEGIA, saida, 'estratégia de testes')}).\n"
    if casos is not None:
        txt += ("- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste "
                "nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.\n")
    txt += f"- **Verificar antes do PR:** {p['verificar']} ({link(COMANDOS, saida, 'comandos de verificação', 'comandos-de-verificação-o-mesmo-que-o-ci-roda')}).\n"
    txt += f"- **Registro de validação:** {link(reg, saida, os.path.basename(reg)) if existe else '`' + reg + '` (ainda não criado)'}. "
    txt += (f"Se não existir, o primeiro PR de código do RF cria com todos os componentes: "
            f"`python3 -I {val.PASTA_VAL}/_ferramentas/validacao.py novo {r['id']} --componentes {siglas}`. "
            f"Cada componente preenche as próprias linhas (`Componente` = `{SIGLA.get(comp, comp)}`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).\n")
    txt += f"- **Definition of Done:** {link(p['pr'], saida, 'template de PR do componente')}; marque esta spec como `implementada` com `especificacao.py status`."
    return txt


def gerar_spec(ctx: dict, r: dict, comp: str) -> tuple[str, str, bool]:
    mod = ctx["mod"]
    rid = r["id"]
    p = caminho_spec(mod, r["cap"], rid, comp)
    saida = os.path.dirname(p)
    base = base_da_spec(rid, comp, r["base_rf"], r["tools"])
    ant = ler_spec(p)
    status, resp, hist, difs = status_e_historico(ant, base, "gerada a partir do RF aprovado")
    pronto, cks = prontidao(ctx, r, comp)
    hist_dir = f"{rr.PASTA_RF}/{mod}/capacidades/{r['cap']}/historias-de-usuario"
    ancora = val.ancora_github(r["rf"]["historia"]) or rid.lower()
    secoes = [
        ("Pronta para implementar?", tabela_prontidao(cks) + (("\n\n**Pronta.**" if all(v for _, v, _ in cks) else "\n\n**Pronta**, depois de tratar os avisos ⚠️ acima.") if pronto else "\n\n**Bloqueada:** resolva os itens ⛔ antes de começar.")),
        ("Onde implementar", secao_onde(comp, r, saida, ctx)),
        ("Contratos", secao_contratos(comp, r, saida, ctx)),
    ]
    if comp in UI:
        secoes.append(("Interface: telas, design system e fluxos", secao_ui(comp, r, saida, ctx)))
    if comp == "api-agente":
        secoes.append(("Ferramentas do assistente", secao_ferramentas(r, saida)))
    secoes += [
        ("Regras de negócio", secao_regras(r, saida, mod)),
        ("Qualidade exigida", secao_qualidade(r, saida, ctx)),
        ("Critérios de aceite → testes", secao_criterios(comp, r, saida, mod)),
        ("Base desta spec", "Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.\n\n" + tabela_base(base)),
    ]
    corpo = (f"_Gerado por `{PASTA}/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em \"Notas de implementação\"._\n\n"
             f"**Requisito:** {link(hist_dir + '/README.md', saida, rid, ancora)} · capacidade `{r['cap']}` · "
             f"visão do RF: [README](README.md) · fila: {link(caminho_fila(mod, comp), saida, f'_por-componente/{comp}.md')}\n\n"
             f"> {cel(re.sub(r'^###.*', '', r['rf']['historia'].split(chr(10)+chr(10))[1] if chr(10)+chr(10) in r['rf']['historia'] else '', flags=re.M)).replace('**', '')}\n")
    for i, (t, s) in enumerate(secoes, 1):
        corpo += f"\n## {i}. {t}\n\n{s}\n"
    fm = [f"id: ESP-{rid}-{comp}", f"status: {status}   # {' | '.join(STATUS)}", f"prontidao: {'pronta' if pronto else 'bloqueada'}   # gerado",
          f"responsavel: {resp}", f"rf: {rid}", f"componente: {comp}",
          f"deriva_de: [{hist_dir}, 10-revisoes-de-requisitos/{mod}]", f"afeta: [{comp}]",
          f"base: {hash_base(base)}", f"atualizado: {(ant.get('fm', {}).get('atualizado') if ant and not difs else hoje())}"]
    txt = montar(fm, f"{rid} · {comp} — {r['rf']['titulo']}", corpo, ant.get("manual") if ant else None, hist)
    return p, txt, pronto


def spec_status(p: str) -> tuple[str, str]:
    s = ler_spec(p)
    return s.get("fm", {}).get("status", "?"), s.get("fm", {}).get("prontidao", "?")


# ------------------------------------------------------------------ geração: README do RF

def gerar_readme_rf(ctx: dict, r: dict) -> tuple[str, str]:
    mod = ctx["mod"]
    pasta = pasta_rf(mod, r["cap"], r["id"])
    hist = f"{rr.PASTA_RF}/{mod}/capacidades/{r['cap']}/historias-de-usuario/README.md"
    linhas = ["| Componente | Spec | Status | Prontidão |", "|---|---|---|---|"]
    for c in r["comps"]:
        st, pr = spec_status(caminho_spec(mod, r["cap"], r["id"], c))
        linhas.append(f"| `{c}` | [{c}.md]({c}.md) | {st} | {pr} |")
    sch = val.schemas()
    contr = []
    for c in r["contratos"]:
        ps = sch.get(c.split("-", 1)[1], [])
        contr.append(f"`{c}` ({', '.join(link(p, pasta, os.path.basename(p)) for p in ps) or 'sem schema'})")
    servico = [c for c in r["comps"] if c in SERVICOS]
    clientes = [c for c in r["comps"] if c not in SERVICOS]
    ordem = []
    if r["contratos"]:
        ordem.append("1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).")
        ordem.append(f"2. **Em paralelo:** {', '.join(f'`{c}`' for c in r['comps'])}. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.")
        if servico and clientes:
            ordem.append(f"3. **Integração:** quando `{servico[0]}` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).")
    else:
        ordem.append(f"Sem contrato: os componentes ({', '.join(f'`{c}`' for c in r['comps'])}) são independentes entre si.")
    reg = val.caminho_registro_rf(mod, r["cap"], r["id"])
    txt = (f"---\nid: ESP-{r['id']}\nstatus: gerado\nrf: {r['id']}\nderiva_de: [{rr.PASTA_RF}/{mod}/capacidades/{r['cap']}]\n"
           f"afeta: [{', '.join(r['comps'])}]\natualizado: {hoje()}\n---\n\n"
           f"# {r['id']} — {r['rf']['titulo']}\n\n"
           f"_Gerado por `{PASTA}/_ferramentas/especificacao.py`; não edite à mão._\n\n"
           f"Requisito: {link(hist, pasta, r['id'], val.ancora_github(r['rf']['historia']))} · capacidade `{r['cap']}` · "
           f"revisão: {r['sit'].get('decisao') or '—'} em {r['sit'].get('rodada') or '—'} · registro de validação: `{reg}`\n\n"
           f"## Specs por componente\n\n" + "\n".join(linhas) + "\n\n"
           f"## Contratos (costura entre componentes)\n\n" + (", ".join(contr) if contr else cel(r["linha"].get("contratos", "—")) or "—") + "\n\n"
           f"## Ordem e paralelismo\n\n" + "\n".join(ordem) + "\n\n"
           f"## Design\n\n" + (", ".join(link(t["fontes"][0], pasta, t["nome"]) for t in r["telas"]) or "Sem tela.") +
           (" · fluxos: " + ", ".join(link(f["fontes"][0], pasta, f["nome"]) for f in r["fluxos"]) if r["fluxos"] else "") +
           (" · componentes do design system: " + ", ".join(r["ds"]) if r["ds"] else "") + "\n")
    return f"{pasta}/README.md", txt


# ------------------------------------------------------------------ geração: design system por plataforma

def ds_existe(comp_ds: str, plat: str) -> str:
    p = PLAT[plat]
    arq = p["ds_arquivo"].format(C=comp_ds)
    full = os.path.join(R, arq)
    if not os.path.exists(full):
        return ""
    if plat == "app-android":
        return arq
    txt = ler(arq)
    padrao = rf"\b(struct|func|class)\s+Mfp{comp_ds}\b" if plat == "app-ios" else rf"export\s+(function|const)\s+{comp_ds}\b"
    return arq if re.search(padrao, txt) else ""


def gerar_ds(ctx_list: list[dict], comp_ds: str, plat: str, uso: dict) -> tuple[str, str]:
    p = caminho_ds(comp_ds, plat)
    saida = os.path.dirname(p)
    info = None
    for ctx in ctx_list:
        it = ctx["inv"]["itens"].get(f"COMP:{comp_ds}")
        if it:
            info = it
            break
    etapa = info["etapa"] if info else "?"
    base = {("Componente", comp_ds): info["hash"]} if info else {}
    ant = ler_spec(p)
    status, resp, hist, difs = status_e_historico(ant, base, "gerada a partir do componente do design system")
    existe = ds_existe(comp_ds, plat)
    pronto = etapa == "3-aprovado"
    alvo = PLAT[plat]["ds_alvo"].format(C=comp_ds)
    telas = sorted(uso["telas"])
    rfs = sorted(uso["rfs"])
    l = [
        f"_Gerado por `{PASTA}/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em \"Notas de implementação\"._\n",
        "## 1. Pronta para implementar?\n",
        "| Verificação | Situação | Detalhe |\n|---|---|---|",
        f"| Componente em `3-aprovado` | {ok(pronto)} | etapa atual: {etapa} |",
        f"| Já existe no código | {'⚠️' if existe else '—'} | {('`' + existe + '`: confira contra o README aprovado e complete variantes e estados') if existe else 'não'} |",
        "",
        "## 2. O que implementar\n",
        f"- **Alvo:** {alvo} ({link(info['fontes'][0], saida, 'README aprovado do componente') if info else 'sem README'}"
        + (f", {link(info['preview'], saida, 'preview')}" if info and info.get("preview") else "") + ").",
        f"- **Tokens e mapeamento por plataforma:** {link(PLATAFORMAS_DS, saida, 'plataformas.md')}; tamanhos e adaptatividade em {link(ADAPT_DS, saida, 'adaptatividade.md')}.",
        f"- **Arquivo sugerido:** `{PLAT[plat]['ds_arquivo'].format(C=comp_ds)}`.",
        "",
        "**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):\n",
        *([f"- {x}" for x in mapa.medidas_do_componente(comp_ds)] or ["- Sem regra de medida no CSS do design system."]),
        "",
        "## 3. Quem depende\n",
        f"- **Telas:** {', '.join(telas) or '—'}.",
        f"- **RFs:** {', '.join(rfs) or '—'}. As specs de tela desses RFs em `{plat}` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).",
        "",
        "## 4. Verificação\n",
        f"- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).",
        f"- Teste de componente ou preview com captura no PR ({PLAT[plat]['niveis']}).",
        f"- {PLAT[plat]['verificar']}.",
        "",
        "## 5. Base desta spec\n",
        tabela_base(base),
    ]
    fm = [f"id: ESP-DS-{comp_ds}-{plat}", f"status: {status}   # {' | '.join(STATUS)}", f"prontidao: {'pronta' if pronto else 'bloqueada'}   # gerado",
          f"responsavel: {resp}", f"componente_ds: {comp_ds}", f"componente: {plat}",
          f"deriva_de: [{info['pasta'] if info else ''}]", f"afeta: [{plat}]", f"base: {hash_base(base)}",
          f"atualizado: {(ant.get('fm', {}).get('atualizado') if ant and not difs else hoje())}"]
    return p, montar(fm, f"{comp_ds} · {plat}", "\n".join(l), ant.get("manual") if ant else None, hist)


# ------------------------------------------------------------------ índices

def gerar_fila(ctx: dict, comp: str) -> tuple[str, str]:
    mod = ctx["mod"]
    p = caminho_fila(mod, comp)
    saida = os.path.dirname(p)
    out = [f"---\nid: ESP-FILA-{SIGLA.get(comp, comp).upper()}-{ctx['inv']['sigla']}\nstatus: gerado\nafeta: [{comp}]\n---\n",
           f"# Fila de `{comp}` — {mod}\n",
           f"_Gerado por `{PASTA}/_ferramentas/especificacao.py`; não edite à mão._\n",
           f"Tudo o que `{comp}` precisa implementar neste módulo, na ordem sugerida. Pegue a primeira spec `a fazer` e `pronta`, "
           f"marque `em implementação` com o seu nome (`especificacao.py status <RF> {comp} \"em implementação\" --responsavel <quem>`) e siga a spec.\n"]
    pre = ctx["cfg"]["prerequisitos"].get(comp, [])
    if pre:
        out.append("## Pré-requisitos\n\n" + "\n".join(f"- {x}" for x in pre) + "\n")
    if comp in PLATAFORMAS_DS_ALVO or comp in USAM_UI_DO_WEB:
        plat = comp if comp in PLATAFORMAS_DS_ALVO else "web-app"
        usados = sorted({c for r in ctx["rfs"] if comp in r["comps"] for c in r["ds"]})
        if usados:
            out.append(f"## Design system ({plat})\n\nImplemente antes das telas que os usam (podem ser feitos em paralelo entre si).\n")
            out.append("| Componente | Spec | Status | Prontidão |\n|---|---|---|---|")
            for c in usados:
                sp = caminho_ds(c, plat)
                st, pr = spec_status(sp)
                out.append(f"| {c} | {link(sp, saida, f'{c}/{plat}.md')} | {st} | {pr} |")
            out.append("")
    out.append("## Requisitos\n")
    out.append("| # | RF | Título | Spec | Status | Prontidão | Responsável |\n|---|---|---|---|---|---|---|")
    n = 0
    for r in ctx["rfs"]:
        if comp not in r["comps"]:
            continue
        n += 1
        sp = caminho_spec(mod, r["cap"], r["id"], comp)
        s = ler_spec(sp).get("fm", {})
        out.append(f"| {n} | {r['id']} | {cel(r['rf']['titulo'])} | {link(sp, saida, 'spec')} | {s.get('status', '?')} | {s.get('prontidao', '?')} | {s.get('responsavel', '')} |")
    return p, "\n".join(out) + "\n"


def gerar_indice_modulo(ctx: dict) -> tuple[str, str]:
    mod = ctx["mod"]
    p = f"{PASTA}/{mod}/README.md"
    comps = [c for c in ORDEM_COMP if any(c in r["comps"] for r in ctx["rfs"])]
    cab = "| RF | Título | " + " | ".join(f"`{SIGLA.get(c, c)}`" for c in comps) + " |"
    sep = "|---|---|" + "---|" * len(comps)
    linhas = [cab, sep]
    tot = {"spec": 0, "pronta": 0}
    por_status: dict[str, int] = {}
    for r in ctx["rfs"]:
        cels = []
        for c in comps:
            if c not in r["comps"]:
                cels.append("")
                continue
            sp = caminho_spec(mod, r["cap"], r["id"], c)
            s = ler_spec(sp).get("fm", {})
            tot["spec"] += 1
            tot["pronta"] += s.get("prontidao") == "pronta"
            por_status[s.get("status", "?")] = por_status.get(s.get("status", "?"), 0) + 1
            marca = "" if s.get("prontidao") == "pronta" else " ⛔"
            cels.append(f"[{SIGLA_STATUS.get(s.get('status', ''), '?')}{marca}]({rr.rel_link(sp, os.path.dirname(p))})")
        linhas.append(f"| [{r['id']}]({r['cap']}/{r['id']}/README.md) | {cel(r['rf']['titulo'])} | " + " | ".join(cels) + " |")
    filas = " · ".join(f"[`{c}`](_por-componente/{c}.md)" for c in comps)
    resumo = ", ".join(f"{v} {k}" for k, v in sorted(por_status.items()))
    txt = (f"---\nid: ESP-{ctx['inv']['sigla']}\nstatus: gerado\nderiva_de: [{rr.PASTA_RF}/{mod}, 10-revisoes-de-requisitos/{mod}]\n"
           f"afeta: [{', '.join(comps)}]\n---\n\n"
           f"# Specs de implementação — {mod}\n\n"
           f"_Gerado por `{PASTA}/_ferramentas/especificacao.py gerar {mod}`; não edite à mão. Ajustes de mapeamento em [`config.json`](config.json)._\n\n"
           f"**{tot['spec']} specs** em {len(ctx['rfs'])} RFs, **{tot['pronta']} prontas** para implementar ({resumo}).\n\n"
           f"**Filas por componente:** {filas} · design system: [`00-design-system`](../00-design-system/README.md)\n\n"
           f"Legenda: `AF` a fazer, `EI` em implementação, `OK` implementada, `AT` a atualizar (base mudou depois de começar), `OB` obsoleta; ⛔ = bloqueada. "
           f"Colunas: " + ", ".join(f"`{SIGLA.get(c, c)}` = `{c}`" for c in comps) + ".\n\n" + "\n".join(linhas) + "\n")
    return p, txt


def gerar_indice_ds(entradas: list[tuple[str, str]]) -> tuple[str, str]:
    p = f"{DS_PASTA}/README.md"
    comps = sorted({c for c, _ in entradas})
    linhas = ["| Componente | " + " | ".join(f"`{x}`" for x in PLATAFORMAS_DS_ALVO) + " |", "|---|" + "---|" * len(PLATAFORMAS_DS_ALVO)]
    for c in comps:
        cels = []
        for plat in PLATAFORMAS_DS_ALVO:
            sp = caminho_ds(c, plat)
            if (c, plat) in entradas:
                s = ler_spec(sp).get("fm", {})
                cels.append(f"[{SIGLA_STATUS.get(s.get('status', ''), '?')}{'' if s.get('prontidao') == 'pronta' else ' ⛔'}]({c}/{plat}.md)")
            else:
                cels.append("")
        linhas.append(f"| {c} | " + " | ".join(cels) + " |")
    txt = (f"---\nid: ESP-DS\nstatus: gerado\nderiva_de: [05-design/design-system/componentes]\nafeta: [{', '.join(PLATAFORMAS_DS_ALVO)}]\n---\n\n"
           f"# Specs de implementação — design system\n\n_Gerado por `{PASTA}/_ferramentas/especificacao.py`; não edite à mão._\n\n"
           f"Uma spec por componente do design system usado pelas telas dos módulos gerados, por plataforma: `:core:designsystem` (Android), "
           f"`MFPDesignSystem` (iOS) e `@mfp/ui` (web-app, landing-page e web-admin-app). São pré-requisito das specs de tela e podem ser feitas em paralelo entre si.\n\n"
           f"Legenda: `AF` a fazer, `EI` em implementação, `OK` implementada, `AT` a atualizar; ⛔ = componente ainda não aprovado no design.\n\n" + "\n".join(linhas) + "\n")
    return p, txt


# ------------------------------------------------------------------ comandos

def modulos_gerados() -> list[str]:
    base = os.path.join(R, PASTA)
    return sorted(d for d in os.listdir(base) if re.match(r"^\d\d-", d) and d != "00-design-system" and os.path.isdir(os.path.join(base, d)))


def todas_ds(ctxs: list[dict]) -> dict:
    uso: dict = {}
    for ctx in ctxs:
        for c, u in ctx["ds"].items():
            d = uso.setdefault(c, {"telas": set(), "rfs": set(), "plats": set()})
            d["telas"] |= u["telas"]
            d["rfs"] |= u["rfs"]
        for r in ctx["rfs"]:
            for c in r["ds"]:
                for comp in r["comps"]:
                    if comp in PLATAFORMAS_DS_ALVO:
                        uso[c]["plats"].add(comp)
                    elif comp in USAM_UI_DO_WEB:
                        uso[c]["plats"].add("web-app")
    return uso


def gravar_indices_modulo(ctx: dict) -> int:
    """Filas por componente e índice do módulo, fora do git (DEC-1360)."""
    paginas = [gerar_fila(ctx, c) for c in ORDEM_COMP if any(c in r["comps"] for r in ctx["rfs"])]
    paginas.append(gerar_indice_modulo(ctx))
    return sum(escrever(p, txt) for p, txt in paginas)


def cmd_indices(a) -> None:
    """Só os índices e as filas, lidos das specs que já existem: nenhuma spec é reescrita."""
    ctxs = [contexto(m) for m in modulos_gerados()]
    gravados = sum(gravar_indices_modulo(ctx) for ctx in ctxs)
    entradas = [(c, plat) for c, u in sorted(todas_ds(ctxs).items()) for plat in sorted(u["plats"])]
    gravados += escrever(*gerar_indice_ds(entradas))
    print(f"{len(ctxs)} módulo(s) e o design system: {gravados} índice(s) gravado(s).")


def cmd_gerar(a) -> None:
    mod = rr.resolver_modulo(a.modulo)
    ctx = contexto(mod)
    gravados = 0
    for r in ctx["rfs"]:
        if a.rf and r["id"] != a.rf:
            continue
        for comp in r["comps"]:
            p, txt, _ = gerar_spec(ctx, r, comp)
            gravados += escrever(p, txt)
    # design system: considera todos os módulos já gerados, para o uso ficar completo
    ctxs = [ctx] + [contexto(m) for m in modulos_gerados() if m != mod]
    uso = todas_ds(ctxs)
    entradas = []
    for c, u in sorted(uso.items()):
        for plat in sorted(u["plats"]):
            p, txt = gerar_ds(ctxs, c, plat, u)
            gravados += escrever(p, txt)
            entradas.append((c, plat))
    for r in ctx["rfs"]:
        p, txt = gerar_readme_rf(ctx, r)
        gravados += escrever(p, txt)
    gravados += gravar_indices_modulo(ctx)
    p, txt = gerar_indice_ds(entradas)
    gravados += escrever(p, txt)
    print(f"{mod}: {sum(len(r['comps']) for r in ctx['rfs'])} specs de RF, {len(entradas)} specs de design system; {gravados} arquivo(s) gravado(s).")
    for sigla, n in sorted(siglas_sem_spec(ctx).items()):
        print(f"aviso: {n} RF(s) citam o componente `{sigla}`, que o gerador ainda não conhece: fica sem spec.")


def cmd_verificar(a) -> None:
    mods = modulos_gerados() if a.modulo == "todos" else [rr.resolver_modulo(a.modulo)]
    erros, avisos = [], []
    for mod in mods:
        ctx = contexto(mod)
        esperados = set()
        for r in ctx["rfs"]:
            for comp in r["comps"]:
                p = caminho_spec(mod, r["cap"], r["id"], comp)
                esperados.add(p)
                s = ler_spec(p)
                if not s:
                    erros.append(f"{p}: spec faltando (rode `gerar {mod}`)")
                    continue
                st = s["fm"].get("status", "")
                if st not in STATUS:
                    erros.append(f"{p}: status inválido `{st}`")
                pronto, _ = prontidao(ctx, r, comp)
                if st in STATUS_ATIVOS and not pronto:
                    erros.append(f"{p}: `{st}` mas o RF não está pronto para implementar")
                difs = mudancas(s["base"], base_da_spec(r["id"], comp, r["base_rf"], r["tools"]))
                if difs:
                    (erros if a.estrito else avisos).append(f"{p}: desatualizada ({'; '.join(difs)})")
                if st == "a atualizar":
                    avisos.append(f"{p}: a atualizar (o código precisa acompanhar a mudança da base)")
        pasta = os.path.join(R, PASTA, mod)
        for d, _, arqs in os.walk(pasta):
            for x in arqs:
                rel = os.path.relpath(os.path.join(d, x), R)
                if x.endswith(".md") and x != "README.md" and "_por-componente" not in rel and rel not in esperados:
                    avisos.append(f"{rel}: spec sem RF ou componente correspondente (marque `obsoleta` ou apague)")
    for x in avisos:
        print(f"aviso: {x}")
    for x in erros:
        print(f"ERRO: {x}")
    print(f"{len(erros)} erro(s), {len(avisos)} aviso(s).")
    sys.exit(1 if erros else 0)


def cmd_status(a) -> None:
    if a.alvo.startswith("ds:"):
        p = caminho_ds(a.alvo[3:], a.componente)
    else:
        mod, rf = val.localizar_rf(a.alvo.upper())
        p = caminho_spec(mod, rf["capacidade"], a.alvo.upper(), a.componente)
    if a.status not in STATUS:
        sys.exit(f"Status inválido: {a.status}. Use: {', '.join(STATUS)}")
    s = ler_spec(p)
    if not s:
        sys.exit(f"Spec não encontrada: {p}")
    txt = s["txt"]
    antigo = s["fm"].get("status", "")
    txt = re.sub(r"^status: .*$", f"status: {a.status}   # {' | '.join(STATUS)}", txt, count=1, flags=re.M)
    if a.responsavel is not None:
        txt = re.sub(r"^responsavel:.*$", f"responsavel: {a.responsavel}", txt, count=1, flags=re.M)
    txt = re.sub(r"^atualizado: .*$", f"atualizado: {hoje()}", txt, count=1, flags=re.M)
    txt = txt.rstrip("\n") + f"\n| {hoje()} | status {antigo} → {a.status} | {cel(a.responsavel or '')} |\n"
    escrever(p, txt)
    print(f"{p}: {antigo} → {a.status}. Rode `gerar` para atualizar a fila e o índice.")


def main() -> None:
    global R
    R = raiz()
    carregar_modulos()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("gerar", help="gera ou atualiza as specs, filas e índices de um módulo")
    s.add_argument("modulo")
    s.add_argument("--rf", default="", help="só as specs deste RF (índices e filas são sempre regerados)")
    s.set_defaults(f=cmd_gerar)
    s = sub.add_parser("indices", help="só os índices e as filas de todos os módulos (fora do git), sem mexer nas specs")
    s.set_defaults(f=cmd_indices)
    s = sub.add_parser("verificar", help="confere specs faltando, status, prontidão e base")
    s.add_argument("modulo", nargs="?", default="todos")
    s.add_argument("--estrito", action="store_true", help="spec desatualizada também é erro")
    s.set_defaults(f=cmd_verificar)
    s = sub.add_parser("status", help="muda o status (e o responsável) de uma spec")
    s.add_argument("alvo", help="RF-ID ou ds:<Componente>")
    s.add_argument("componente", help="app-android, app-ios, web-app, servico-identidade-familia...")
    s.add_argument("status")
    s.add_argument("--responsavel", default=None)
    s.set_defaults(f=cmd_status)
    a = ap.parse_args()
    a.f(a)


if __name__ == "__main__":
    main()
