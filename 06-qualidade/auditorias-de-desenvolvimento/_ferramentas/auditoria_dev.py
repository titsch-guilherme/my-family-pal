#!/usr/bin/env python3
"""Auditoria de desenvolvimento: um relatório holístico por módulo com a prova de que cada RF está implementado.

A auditoria de requisitos (`10-revisoes-de-requisitos`) mostra se o RF está pronto para
desenvolvimento. Esta mostra se o desenvolvimento dele está **completo**, juntando num único
HTML, por RF e por história de usuário:

- a prontidão do requisito (mesma auditoria de `revisao_requisitos.py`);
- o status das specs por componente (`11-especificacoes`);
- o registro de validação (`06-qualidade/validacoes`): critérios, testes, execuções, base e
  a marca "a revalidar" (`validacao.py`);
- os **resultados dos testes executados** (JUnit XML de Vitest, Gradle e `swift test`), ligados
  ao RF pelo ID que cada teste cita no nome;
- a **coleção de capturas e vídeos** por RF, tela e plataforma (web, Android, iOS).

O que fica no repositório: o roteiro de captura, o manifesto das capturas (`capturas.json`),
o relatório (`AAAA-MM-DD-auditoria-dev.html` e `.json`) e o histórico no README do módulo.
Imagens, vídeos e XML de testes ficam em `<modulo>/_local/` (ignorado pelo git; ADR-0036 §7 e
ADR-0043) e seguem no PR e na publicação do relatório (`--publicar`).

Uso (a partir da raiz do repositório; só biblioteca padrão, Python 3.9+):

    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py testes <modulo> [--executar] [--componentes web-app,...]
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py capturas <modulo>
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py registrar-captura <modulo> --arquivo <caminho> \\
        --plataforma and|ios|web --tela <Tela> [--estado <estado>] --rfs RF-..,RF-.. [--criterios C01,..] [--tamanho compact] [--descricao "..."]
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py auditar <modulo> [--publicar <pasta>]

`testes --executar` roda as suítes da `config.json` do módulo que existem nesta máquina e grava o
JUnit em `_local/testes/<componente>__<suite>.xml`; XML de outra máquina (ex.: Android e iOS no Mac)
entra copiando para a mesma pasta com o mesmo nome. `capturas` confere o manifesto contra o roteiro
e os arquivos. `auditar` gera o relatório; com `--publicar`, copia o HTML (como `index.html`) e as
mídias para uma pasta pronta para publicar ou anexar ao PR.
"""
from __future__ import annotations

import argparse
import copy
import datetime as dt
import glob
import html
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET

PASTA = "06-qualidade/auditorias-de-desenvolvimento"
ESPECIFICACAO_PY = "11-especificacoes/_ferramentas/especificacao.py"
LOCAL = "_local"                     # ignorado pelo git: mídias e XML de testes
PLATAFORMAS_UI = {"web-app": "web", "app-android": "and", "app-ios": "ios"}
ROTULO_PLAT = {"web": "Web", "and": "Android", "ios": "iOS"}
ROTULO_COMP = {"servico-identidade-familia": "Serviço", "web-app": "Web", "app-android": "Android", "app-ios": "iOS",
               "landing-page": "Landing", "web-admin-app": "Backoffice", "api-agente": "Assistente"}
OK, AVISO, FALHA, NA = "ok", "aviso", "falha", "na"
RF_ID = re.compile(r"RF-[A-Z]+-[A-Z]+-\d{3}")

R = ""
esp = val = rr = None


# ------------------------------------------------------------------ utilidades

def raiz() -> str:
    out = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True, check=True)
    return out.stdout.strip()


def carregar_modulos() -> None:
    global esp, val, rr
    spec = importlib.util.spec_from_file_location("especificacao", os.path.join(R, ESPECIFICACAO_PY))
    esp = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(esp)
    esp.R = R
    esp.carregar_modulos()
    val, rr = esp.val, esp.rr


def agora() -> str:
    return dt.datetime.now().replace(microsecond=0).isoformat()


def hoje() -> str:
    return dt.date.today().isoformat()


def sha_atual() -> str:
    out = subprocess.run(["git", "rev-parse", "--short", "HEAD"], capture_output=True, text=True, cwd=R)
    return out.stdout.strip()


def ler_json(p: str, padrao):
    caminho = os.path.join(R, p)
    if not os.path.exists(caminho):
        return padrao
    with open(caminho, encoding="utf-8") as f:
        return json.load(f)


def gravar_json(p: str, dados) -> None:
    rr.escrever(p, json.dumps(dados, ensure_ascii=False, indent=2) + "\n")


def esc(x) -> str:
    return html.escape(str(x if x is not None else ""), quote=True)


def pasta_mod(mod: str) -> str:
    return f"{PASTA}/{mod}"


def config(mod: str) -> dict:
    cfg = ler_json(f"{pasta_mod(mod)}/config.json", {})
    cfg.setdefault("suites", [])
    return cfg


# ------------------------------------------------------------------ testes (JUnit)

def cmd_testes(a) -> None:
    mod = rr.resolver_modulo(a.modulo)
    cfg = config(mod)
    destino = os.path.join(R, pasta_mod(mod), LOCAL, "testes")
    os.makedirs(destino, exist_ok=True)
    if a.executar:
        so = set(a.componentes.split(",")) if a.componentes else None
        for s in cfg["suites"]:
            if so and s["componente"] not in so:
                continue
            req = s.get("requer") or []
            req = [req] if isinstance(req, str) else req
            if req and not any(disponivel(x, os.path.join(R, s["pasta"])) for x in req):
                print(f"– {s['componente']}/{s['nome']}: pulado (falta {' ou '.join(req)} nesta máquina)")
                continue
            arq = os.path.join(destino, f"{s['componente']}__{s['nome']}.xml")
            if s.get("resultados"):   # resultados antigos não entram na execução nova
                for velho in glob.glob(os.path.join(R, s["pasta"], s["resultados"]), recursive=True):
                    os.remove(velho)
            cmd = s["comando"].replace("{saida}", arq)
            print(f"▶ {s['componente']}/{s['nome']}: {cmd}")
            r = subprocess.run(cmd, shell=True, cwd=os.path.join(R, s["pasta"]), capture_output=True, text=True)
            if s.get("resultados"):   # Gradle: vários XML; junta num só
                juntar_junit(glob.glob(os.path.join(R, s["pasta"], s["resultados"]), recursive=True), arq)
            meta = {"sha": sha_atual(), "data": agora(), "comando": cmd, "codigo_saida": r.returncode,
                    "maquina": os.uname().sysname}
            with open(arq + ".meta.json", "w", encoding="utf-8") as f:
                json.dump(meta, f, ensure_ascii=False, indent=2)
            tot = resumo_junit([arq])
            print(f"  {tot['passou']} passou / {tot['falhou']} falhou / {tot['pulou']} pulou (saída {r.returncode})")
            if r.returncode and not tot["total"]:
                print("  " + (r.stderr or r.stdout)[-800:].replace("\n", "\n  "))
    xs = sorted(glob.glob(os.path.join(destino, "*.xml")))
    print(f"\nResultados em {os.path.relpath(destino, R)}: {len(xs)} arquivo(s)")
    for x in xs:
        t = resumo_junit([x])
        print(f"  {os.path.basename(x)}: {t['passou']} passou / {t['falhou']} falhou / {t['pulou']} pulou")


def disponivel(req: str, pasta: str) -> bool:
    """`$VAR`: variável de ambiente definida; senão, comando no PATH ou arquivo na pasta da suíte."""
    if req.startswith("$"):
        return bool(os.environ.get(req[1:]))
    return bool(shutil.which(req)) or os.path.exists(os.path.join(pasta, req))


def juntar_junit(arquivos: list[str], saida: str) -> None:
    raiz_xml = ET.Element("testsuites")
    for a in sorted(arquivos):
        try:
            r = ET.parse(a).getroot()
        except ET.ParseError:
            continue
        for s in ([r] if r.tag == "testsuite" else r.findall("testsuite")):
            raiz_xml.append(s)
    ET.ElementTree(raiz_xml).write(saida, encoding="utf-8", xml_declaration=True)


def casos_junit(arq: str) -> list[dict]:
    try:
        r = ET.parse(arq).getroot()
    except (ET.ParseError, FileNotFoundError):
        return []
    out = []
    for tc in r.iter("testcase"):
        if tc.find("failure") is not None or tc.find("error") is not None:
            st = "falhou"
        elif tc.find("skipped") is not None:
            st = "pulou"
        else:
            st = "passou"
        nome = tc.get("name", "")
        classe = tc.get("classname", "")
        out.append({"nome": nome, "classe": classe, "status": st, "tempo": tc.get("time", "")})
    return out


def resumo_junit(arqs: list[str]) -> dict:
    t = {"passou": 0, "falhou": 0, "pulou": 0, "total": 0}
    for a in arqs:
        for c in casos_junit(a):
            t[c["status"]] += 1
            t["total"] += 1
    return t


def nomes_swift() -> dict[str, str]:
    """Nome da função -> nome de exibição do @Test("...") nos testes do app iOS.

    O XML do `swift test` traz o nome da função, não o texto do @Test; o ID do RF fica no texto.
    """
    out: dict[str, str] = {}
    pat = re.compile(r'@Test\(\s*"((?:[^"\\]|\\.)*)"[^)]*\)\s*(?:@\w+(?:\([^)]*\))?\s*)*(?:(?:private|internal|public|static|mutating|nonisolated|async|throws)\s+)*func\s+(\w+)', re.S)
    for arq in glob.glob(os.path.join(R, "codigo/apps/app-ios/**/Tests/**/*.swift"), recursive=True):
        with open(arq, encoding="utf-8") as f:
            for m in pat.finditer(f.read()):
                out.setdefault(m.group(2), m.group(1))
    return out


def carregar_testes(mod: str) -> dict:
    """{'suites': [...], 'por_rf': {rid: {componente: [casos]}}}"""
    pasta = os.path.join(R, pasta_mod(mod), LOCAL, "testes")
    suites, por_rf = [], {}
    for x in sorted(glob.glob(os.path.join(pasta, "*.xml"))):
        base = os.path.basename(x)[:-4]
        comp, _, nome = base.partition("__")
        meta = {}
        if os.path.exists(x + ".meta.json"):
            with open(x + ".meta.json", encoding="utf-8") as f:
                meta = json.load(f)
        casos = casos_junit(x)
        if comp == "app-ios":
            mapa = nomes_swift()
            for c in casos:
                func = re.sub(r"\(.*$", "", c["nome"]).split(".")[-1].split("/")[-1]
                if not RF_ID.search(c["nome"]) and func in mapa:
                    c["nome"] = f"{mapa[func]} ({func})"
        tot = resumo_junit([x])
        suites.append({"componente": comp, "nome": nome or comp, "arquivo": os.path.relpath(x, R), **tot, **meta})
        for c in casos:
            texto = f"{c['classe']} {c['nome']}"
            ids = set(RF_ID.findall(texto))
            if not ids:
                continue
            crit = re.findall(r"\bC(\d{2})\b", c["nome"])
            for rid in ids:
                por_rf.setdefault(rid, {}).setdefault(comp, []).append({**c, "criterios": [f"C{n}" for n in crit]})
    return {"suites": suites, "por_rf": por_rf}


# ------------------------------------------------------------------ capturas

def roteiro(mod: str) -> dict:
    return ler_json(f"{pasta_mod(mod)}/roteiro-de-captura.json", {"capturas": []})


def manifesto(mod: str) -> dict:
    return ler_json(f"{pasta_mod(mod)}/capturas.json", {"modulo": mod, "capturas": []})


def caminho_midia(mod: str, arquivo: str) -> str:
    return os.path.join(R, pasta_mod(mod), LOCAL, "midia", arquivo)


def cmd_registrar_captura(a) -> None:
    mod = rr.resolver_modulo(a.modulo)
    origem = os.path.abspath(a.arquivo)
    if not os.path.exists(origem):
        sys.exit(f"arquivo não encontrado: {a.arquivo}")
    nome = os.path.basename(origem)
    dest = caminho_midia(mod, nome)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if os.path.abspath(dest) != origem:
        shutil.copy2(origem, dest)
    man = manifesto(mod)
    man["capturas"] = [c for c in man["capturas"] if c["arquivo"] != nome]
    tipo = "video" if nome.lower().endswith((".mp4", ".webm", ".mov")) else "imagem"
    man["capturas"].append({
        "arquivo": nome, "tipo": tipo, "plataforma": a.plataforma, "tela": a.tela, "estado": a.estado or "",
        "rfs": [x.strip() for x in a.rfs.split(",") if x.strip()],
        "criterios": [x.strip() for x in (a.criterios or "").split(",") if x.strip()],
        "tamanho": a.tamanho or "", "tema": a.tema or "claro", "descricao": a.descricao or "",
        "roteiro": a.roteiro or "", "dados": a.dados or "", "sha": sha_atual(), "capturado_em": agora(),
        "origem": a.origem or "manual",
    })
    man["capturas"].sort(key=lambda c: (c["plataforma"], c["tela"], c["arquivo"]))
    man["atualizado"] = agora()
    gravar_json(f"{pasta_mod(mod)}/capturas.json", man)
    print(f"registrada: {nome} ({a.plataforma}, {a.tela}, {a.rfs})")


def cmd_capturas(a) -> None:
    mod = rr.resolver_modulo(a.modulo)
    rot, man = roteiro(mod), manifesto(mod)
    feitas = {(c.get("roteiro"), c["plataforma"]) for c in man["capturas"]}
    faltam = 0
    for c in rot["capturas"]:
        for plat in c.get("plataformas", []):
            if (c["id"], plat) not in feitas:
                faltam += 1
                print(f"falta: {c['id']} ({ROTULO_PLAT.get(plat, plat)}) — {c.get('descricao', '')}")
    sem_arquivo = [c["arquivo"] for c in man["capturas"] if not os.path.exists(caminho_midia(mod, c["arquivo"]))]
    for s in sem_arquivo:
        print(f"no manifesto, mas sem o arquivo em _local/midia: {s}")
    print(f"\n{len(man['capturas'])} capturas no manifesto; {faltam} do roteiro por fazer; {len(sem_arquivo)} sem arquivo local.")


# ------------------------------------------------------------------ coleta

def nivel_status(checks: list[dict]) -> str:
    sts = [c["status"] for c in checks if c["status"] != NA]
    if not sts:
        return NA
    if all(s == OK for s in sts):
        return OK
    return FALHA if FALHA in sts else AVISO


def coletar(mod: str) -> dict:
    ctx = esp.contexto(mod)
    inv = ctx["inv"]
    testes = carregar_testes(mod)
    man = manifesto(mod)
    rot = roteiro(mod)
    regs = {os.path.basename(p)[:-3]: p for p in val.registros_do_modulo(mod)}
    rfs = []
    for r in ctx["rfs"]:
        rid, rf = r["id"], r["rf"]
        comps = r["comps"]
        plats_ui = [PLATAFORMAS_UI[c] for c in comps if c in PLATAFORMAS_UI]
        checks = []

        # 1. Requisito pronto para desenvolvimento
        aud_checks = r["aud"].get("checks", [])
        falhas_req = [c["rotulo"] for c in aud_checks if c["status"] == FALHA]
        checks.append({"chave": "requisito", "rotulo": "Requisito pronto para desenvolvimento",
                       "status": OK if r["aud"].get("pronto") or (aud_checks and not falhas_req) else FALHA,
                       "detalhe": "auditoria de requisitos sem falhas" if not falhas_req else "; ".join(falhas_req)})

        # 2. Specs por componente
        specs = []
        for c in comps:
            p = esp.caminho_spec(mod, r["cap"], rid, c)
            st, pr = esp.spec_status(p) if os.path.exists(os.path.join(R, p)) else ("ausente", "")
            specs.append({"componente": c, "caminho": p, "status": st, "prontidao": pr})
        nao_impl = [f"{ROTULO_COMP.get(s['componente'], s['componente'])}: {s['status']}" for s in specs if s["status"] != "implementada"]
        checks.append({"chave": "specs", "rotulo": "Specs implementadas em todos os componentes",
                       "status": NA if not specs else (OK if not nao_impl else (FALHA if any("ausente" in x or "a fazer" in x for x in nao_impl) else AVISO)),
                       "detalhe": "; ".join(nao_impl) or f"{len(specs)} spec(s) `implementada`"})

        # 3-6. Registro de validação
        reg_p = regs.get(rid)
        reg, erros, avisos, resumo = None, [], [], {}
        if reg_p:
            erros, avisos, resumo = val.checar_registro(reg_p)
            reg = val.ler_registro(reg_p)
        checks.append({"chave": "registro", "rotulo": "Registro de validação consistente (`validacao.py verificar`)",
                       "status": FALHA if not reg_p or erros else (AVISO if avisos else OK),
                       "detalhe": "sem registro" if not reg_p else ("; ".join(erros[:4]) or "; ".join(avisos[:3]) or "sem erros")})
        crit = reg["criterios"] if reg else []
        cobertos = sum(1 for c in crit if c["teste"].strip("` ") and (c["resultado"].lower().startswith("passou") or c["teste"].upper().startswith("N/A")))
        checks.append({"chave": "criterios", "rotulo": "Critérios de aceite com teste passando (todas as plataformas)",
                       "status": NA if not reg else (OK if crit and cobertos == len(crit) else (AVISO if cobertos else FALHA)),
                       "detalhe": f"{cobertos}/{len(crit)} linhas critério × componente"})
        st_teste = (reg or {}).get("fm", {}).get("status_teste", "não iniciado").split("#")[0].strip() if reg else "não iniciado"
        checks.append({"chave": "status_teste", "rotulo": "Status de teste `automatizado` ou acima",
                       "status": OK if st_teste in val.STATUS_PROVADOS else (FALHA if st_teste in ("não iniciado", "regrediu") else AVISO),
                       "detalhe": st_teste})
        reval = resumo.get("revalidar") or []
        checks.append({"chave": "base", "rotulo": "Base validada fechada e sem mudança depois (sem ⚠ revalidar)",
                       "status": NA if not reg else (FALHA if reval else (OK if val.base_fechada(reg) else AVISO)),
                       "detalhe": ("a revalidar: " + "; ".join(val.descrever_dif(d) for d in reval[:3])) if reval
                       else ("fechada" if reg and val.base_fechada(reg) else "base ainda não fechada (`revalidar --execucao`)")})

        # 7. Testes executados nesta auditoria
        exec_rf = testes["por_rf"].get(rid, {})
        plat_sem = [ROTULO_COMP.get(c, c) for c in comps if not exec_rf.get(c)]
        falhos = [f"{ROTULO_COMP.get(c, c)}: {t['nome'][:70]}" for c, ts in exec_rf.items() for t in ts if t["status"] == "falhou"]
        n_exec = sum(len(v) for v in exec_rf.values())
        checks.append({"chave": "execucao", "rotulo": "Testes que citam o RF executados e passando, em cada componente",
                       "status": FALHA if falhos or not n_exec else (AVISO if plat_sem else OK),
                       "detalhe": ("falhou: " + "; ".join(falhos[:3])) if falhos else
                       (f"{n_exec} teste(s) passaram" + (f"; sem resultado de: {', '.join(plat_sem)}" if plat_sem else ""))})

        # 8. Evidência visual
        caps = [c for c in man["capturas"] if rid in c.get("rfs", [])]
        telas = [t["nome"] for t in r["telas"]]
        faltando = []
        for plat in plats_ui:
            if telas:
                for t in telas:
                    if not any(c["plataforma"] == plat and c["tela"] == t for c in caps):
                        faltando.append(f"{t} ({ROTULO_PLAT[plat]})")
            elif not any(c["plataforma"] == plat for c in caps):
                faltando.append(f"qualquer tela ({ROTULO_PLAT[plat]})")
        checks.append({"chave": "visual", "rotulo": "Capturas de cada tela do RF em cada plataforma",
                       "status": NA if not plats_ui else (OK if not faltando else (AVISO if caps else FALHA)),
                       "detalhe": (f"{len(caps)} captura(s)" + (f"; faltam: {', '.join(faltando[:6])}" + ("…" if len(faltando) > 6 else "") if faltando else ""))})

        # Cenários: critérios do registro + testes executados + capturas, por cenário
        cens = []
        for i, (titulo, texto) in enumerate(val.cenarios_texto(rf.get("historia", "")), 1):
            cid = f"C{i:02d}"
            linhas = [c for c in crit if val.normalizar_titulo(c["criterio"]) == val.normalizar_titulo(titulo)]
            ok_l = [l for l in linhas if l["teste"].strip("` ") and (l["resultado"].lower().startswith("passou") or l["teste"].upper().startswith("N/A"))]
            caps_c = [c["arquivo"] for c in caps if cid in c.get("criterios", [])]
            cens.append({"id": cid, "titulo": titulo, "gherkin": texto.strip(), "linhas": linhas,
                         "status": OK if linhas and len(ok_l) == len(linhas) else (AVISO if ok_l else FALHA),
                         "capturas": caps_c})

        veredito = nivel_status(checks)
        rfs.append({
            "id": rid, "titulo": rf["titulo"], "capacidade": r["cap"], "historia": rf.get("historia", ""),
            "componentes": comps, "plataformas_ui": plats_ui, "telas": telas, "specs": specs,
            "registro": reg_p, "status_teste": st_teste, "execucoes": list((reg or {}).get("execucoes", {}).values()),
            "erros_registro": erros, "avisos_registro": avisos, "testes": exec_rf, "capturas": [c["arquivo"] for c in caps],
            "cenarios": cens, "checks": checks,
            "veredito": "completo" if veredito == OK else ("não iniciado" if st_teste == "não iniciado" and not n_exec else "parcial"),
        })
    resumo = {
        "total": len(rfs), "completos": sum(1 for r in rfs if r["veredito"] == "completo"),
        "parciais": sum(1 for r in rfs if r["veredito"] == "parcial"),
        "nao_iniciados": sum(1 for r in rfs if r["veredito"] == "não iniciado"),
        "cenarios": sum(len(r["cenarios"]) for r in rfs),
        "cenarios_ok": sum(1 for r in rfs for c in r["cenarios"] if c["status"] == OK),
        "por_check": {},
    }
    for r in rfs:
        for c in r["checks"]:
            d = resumo["por_check"].setdefault(c["chave"], {"rotulo": c["rotulo"], OK: 0, AVISO: 0, FALHA: 0, NA: 0})
            d[c["status"]] += 1
    return {"modulo": mod, "titulo": inv.get("titulo", mod), "gerado_em": agora(), "sha": sha_atual(),
            "rfs": rfs, "caps": inv["caps"], "resumo": resumo, "suites": testes["suites"],
            "capturas": man["capturas"], "roteiro": rot.get("capturas", []), "ambiente": man.get("ambiente", {})}


# ------------------------------------------------------------------ HTML

CSS_DEV = r"""
.wrap{max-width:1280px;margin:0 auto;padding:24px 20px 80px}
div.top h1{font-family:Fraunces,Georgia,serif;font-size:30px;margin:0 0 4px}
div.top p{color:var(--muted);margin:2px 0}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:18px 0}
.kpi{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:12px 14px}
.kpi b{display:block;font-size:26px}.kpi span{color:var(--muted);font-size:13px}
.tabs{display:flex;gap:6px;flex-wrap:wrap;margin:18px 0 10px;position:sticky;top:0;background:var(--bg);padding:8px 0;z-index:5}
.tabs button,.filtros button{border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:6px 12px;cursor:pointer;font:inherit;font-size:13.5px}
.tabs button.on,.filtros button.on{background:var(--brand);color:#fff;border-color:var(--brand)}
section.aba{display:none}section.aba.on{display:block}
.filtros{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 14px;align-items:center}
.filtros input{border:1px solid var(--line);border-radius:999px;padding:6px 12px;font:inherit;font-size:13.5px;min-width:220px;background:var(--surface);color:var(--ink)}
table.mx{width:100%;border-collapse:collapse;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;font-size:13.5px}
table.mx th,table.mx td{padding:7px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
table.mx td code{white-space:nowrap}table.mx th{background:var(--na-soft);font-size:12px;text-transform:uppercase;letter-spacing:.03em;color:var(--muted)}
td.c{text-align:center}
.dot{display:inline-block;width:12px;height:12px;border-radius:50%}
.dot.ok{background:var(--ok)}.dot.aviso{background:var(--warn)}.dot.falha{background:var(--fail)}.dot.na{background:var(--line)}
.ver{font-weight:700;border-radius:999px;padding:2px 10px;font-size:12.5px;white-space:nowrap}
.ver.completo{background:var(--ok-soft);color:var(--ok)}.ver.parcial{background:var(--warn-soft);color:var(--warn)}.ver.nao{background:var(--fail-soft);color:var(--fail)}
details.rf{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);margin:10px 0;padding:0}
details.rf>summary{cursor:pointer;padding:12px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;list-style:none}
details.rf>summary::-webkit-details-marker{display:none}
details.rf>summary .id{font-weight:700;font-family:ui-monospace,Menlo,monospace;font-size:13px}
details.rf .corpo{padding:0 16px 16px;border-top:1px solid var(--line)}
.historia{background:var(--brand-soft);border-radius:10px;padding:10px 14px;margin:12px 0}
.historia p{margin:4px 0}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media(max-width:900px){.grid2{grid-template-columns:1fr}}
ul.checks{list-style:none;padding:0;margin:8px 0}ul.checks li{display:flex;gap:8px;align-items:flex-start;padding:4px 0;font-size:13.5px}
ul.checks li .dot{margin-top:4px;flex:none}ul.checks small{color:var(--muted);display:block}
.cen{border:1px solid var(--line);border-radius:10px;margin:8px 0;padding:8px 12px}
.cen summary{cursor:pointer;font-size:14px}
.cen pre{white-space:pre-wrap;font-size:12.5px;background:var(--na-soft);padding:8px 10px;border-radius:8px;margin:8px 0}
.galeria{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:8px 0}
.galeria.grande{grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
figure.cap{margin:0;background:var(--surface);border:1px solid var(--line);border-radius:10px;overflow:hidden;cursor:zoom-in}
figure.cap img,figure.cap video{width:100%;height:260px;object-fit:contain;object-position:top;background:var(--na-soft);display:block}
figure.cap figcaption{font-size:12px;padding:6px 8px;color:var(--muted)}
figure.cap figcaption b{color:var(--ink)}
figure.cap .falta{height:260px;display:flex;align-items:center;justify-content:center;text-align:center;padding:10px;color:var(--muted);font-size:12px;background:var(--na-soft)}
.tag{display:inline-block;border:1px solid var(--line);border-radius:6px;padding:0 6px;font-size:11.5px;margin:1px 2px 1px 0;color:var(--muted)}
.tag.web{border-color:#6c8ebf}.tag.and{border-color:#3ddc84}.tag.ios{border-color:#999}
#lb{position:fixed;inset:0;background:rgba(0,0,0,.85);display:none;align-items:center;justify-content:center;z-index:50;flex-direction:column;gap:8px}
#lb.on{display:flex}#lb img,#lb video{max-width:94vw;max-height:86vh;border-radius:8px;background:#fff}
#lb p{color:#fff;font-size:13px;margin:0;max-width:90vw;text-align:center}
.muted{color:var(--muted)}code{font-size:12.5px}
.testes li{font-size:12.5px}.testes li.falhou{color:var(--fail)}.testes li.pulou{color:var(--warn)}
"""

JS_DEV = r"""
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
$$('.tabs button').forEach(b=>b.onclick=()=>{$$('.tabs button').forEach(x=>x.classList.toggle('on',x===b));$$('section.aba').forEach(s=>s.classList.toggle('on',s.id===b.dataset.aba));history.replaceState(null,'','#'+b.dataset.aba)});
const h=location.hash.slice(1);if(h){const b=$(`.tabs button[data-aba="${h}"]`);if(b)b.click();else{const t=document.getElementById(h);if(t){$('.tabs button[data-aba="rfs"]').click();t.open=true;t.scrollIntoView()}}}
function filtrar(){const q=($('#q')||{}).value?.toLowerCase()||'';const v=($('.filtros button.on[data-v]')||{}).dataset?.v||'todos';
 $$('details.rf').forEach(d=>{const okv=v==='todos'||d.dataset.v===v;const okq=!q||d.textContent.toLowerCase().includes(q);d.style.display=okv&&okq?'':'none'})}
$$('.filtros button[data-v]').forEach(b=>b.onclick=()=>{$$('.filtros button[data-v]').forEach(x=>x.classList.toggle('on',x===b));filtrar()});
const q=$('#q');if(q)q.oninput=filtrar;
function filtrarGal(){const p=($('.filtros button.on[data-p]')||{}).dataset?.p||'todas';$$('#galeria figure.cap').forEach(f=>f.style.display=p==='todas'||f.dataset.p===p?'':'none')}
$$('.filtros button[data-p]').forEach(b=>b.onclick=()=>{$$('.filtros button[data-p]').forEach(x=>x.classList.toggle('on',x===b));filtrarGal()});
const lb=$('#lb');
document.addEventListener('click',e=>{const f=e.target.closest('figure.cap');if(!f||!f.dataset.src)return;
 const v=f.dataset.tipo==='video';lb.innerHTML=(v?`<video src="${f.dataset.src}" controls autoplay></video>`:`<img src="${f.dataset.src}">`)+`<p>${f.dataset.leg}</p>`;lb.classList.add('on')});
lb.onclick=e=>{if(e.target===lb){lb.classList.remove('on');lb.innerHTML=''}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){lb.classList.remove('on');lb.innerHTML=''}});
"""


CAPS_ARQ: dict = {}


def figura(c: dict, href: str) -> str:
    leg = f"{c['tela']}{(' · ' + c['estado']) if c.get('estado') else ''} · {ROTULO_PLAT.get(c['plataforma'], c['plataforma'])}" \
          f"{(' · ' + c['tamanho']) if c.get('tamanho') else ''}"
    desc = c.get("descricao", "")
    dados = c.get("dados", "")
    titulo = f"{leg} — {desc} ({', '.join(c.get('rfs', []))}; {c.get('sha', '')}{'; ' + dados if dados else ''})"
    if c["tipo"] == "video":
        poster = re.sub(r"\.(webm|mp4|mov)$", ".png", href)
        tem_poster = re.sub(r"\.(webm|mp4|mov)$", ".png", c["arquivo"]) in CAPS_ARQ
        midia = (f'<video src="{esc(href)}" poster="{esc(poster)}" muted preload="none"></video>' if tem_poster
                 else f'<video src="{esc(href)}#t=1" muted preload="metadata"></video>')
    else:
        midia = f'<img loading="lazy" src="{esc(href)}" alt="{esc(leg)}" onerror="this.outerHTML=\'<div class=falta>arquivo fora do repositório:<br>{esc(c["arquivo"])}</div>\'">'
    return (f'<figure class="cap" data-p="{esc(c["plataforma"])}" data-src="{esc(href)}" data-tipo="{c["tipo"]}" data-leg="{esc(titulo)}">'
            f'{midia}<figcaption><b>{esc(leg)}</b>{" ▶ vídeo" if c["tipo"] == "video" else ""}<br>{esc(desc)}</figcaption></figure>')


def dot(st: str) -> str:
    return f'<span class="dot {st}" title="{ {OK: "ok", AVISO: "parcial", FALHA: "falta", NA: "não se aplica"}[st] }"></span>'


def classe_ver(v: str) -> str:
    return {"completo": "completo", "parcial": "parcial"}.get(v, "nao")


def html_relatorio(d: dict, saida_dir: str, midia_rel: str) -> str:
    mod = d["modulo"]
    res = d["resumo"]
    caps_por_arq = {c["arquivo"]: c for c in d["capturas"]}
    CAPS_ARQ.clear()
    CAPS_ARQ.update(caps_por_arq)
    href = lambda arq: f"{midia_rel}/{arq}"
    chaves = [c["chave"] for c in d["rfs"][0]["checks"]] if d["rfs"] else []
    rot_curto = {"requisito": "Requisito", "specs": "Specs", "registro": "Registro", "criterios": "Critérios",
                 "status_teste": "Status", "base": "Base", "execucao": "Testes", "visual": "Capturas"}

    out = [f'<div class="wrap"><div class="top"><h1>Auditoria de desenvolvimento — {esc(mod)}</h1>',
           f'<p>Gerada em {esc(d["gerado_em"].replace("T", " "))} no commit <code>{esc(d["sha"])}</code>. '
           f'Por RF e por história: requisito, specs, registro de validação, testes executados e capturas.</p>',
           f'<p class="muted">Ferramenta: <code>{PASTA}/_ferramentas/auditoria_dev.py</code> · critérios em '
           f'<code>{PASTA}/README.md</code> · ADR-0043.</p></div>']
    tot_t = {"passou": sum(s["passou"] for s in d["suites"]), "falhou": sum(s["falhou"] for s in d["suites"]),
             "pulou": sum(s["pulou"] for s in d["suites"])}
    out.append('<div class="kpis">'
               f'<div class="kpi"><b>{res["completos"]}/{res["total"]}</b><span>RFs com desenvolvimento completo</span></div>'
               f'<div class="kpi"><b>{res["parciais"]}</b><span>RFs parciais</span></div>'
               f'<div class="kpi"><b>{res["nao_iniciados"]}</b><span>RFs não iniciados</span></div>'
               f'<div class="kpi"><b>{res["cenarios_ok"]}/{res["cenarios"]}</b><span>cenários Gherkin com teste passando em todas as plataformas</span></div>'
               f'<div class="kpi"><b>{tot_t["passou"]}</b><span>testes passaram ({tot_t["falhou"]} falharam, {tot_t["pulou"]} pulados) em {len(d["suites"])} suítes</span></div>'
               f'<div class="kpi"><b>{len(d["capturas"])}</b><span>capturas e vídeos ({", ".join(f"{ROTULO_PLAT[p]} {sum(1 for c in d["capturas"] if c["plataforma"] == p)}" for p in ROTULO_PLAT)})</span></div>'
               '</div>')
    out.append('<nav class="tabs"><button class="on" data-aba="matriz">Visão geral</button><button data-aba="rfs">RFs e histórias</button>'
               '<button data-aba="galeria-aba">Capturas e vídeos</button><button data-aba="testes">Execuções de teste</button>'
               '<button data-aba="como">Como ler</button></nav>')

    # --- Visão geral
    out.append('<section class="aba on" id="matriz"><h2>O que falta, por verificação</h2><table class="mx"><tr><th>Verificação</th>'
               '<th class="c">ok</th><th class="c">parcial</th><th class="c">falta</th><th class="c">n/a</th></tr>')
    for k, v in res["por_check"].items():
        out.append(f'<tr><td>{esc(v["rotulo"])}</td><td class="c">{v[OK]}</td><td class="c">{v[AVISO]}</td><td class="c">{v[FALHA]}</td><td class="c">{v[NA]}</td></tr>')
    out.append('</table><h2>Matriz RF × verificação</h2><table class="mx"><tr><th>RF</th><th>Título</th><th>Veredito</th>')
    out += [f'<th class="c">{rot_curto.get(k, k)}</th>' for k in chaves]
    out.append('<th>Status de teste</th><th class="c">Cenários</th><th class="c">Capturas</th></tr>')
    cap_atual = None
    for r in d["rfs"]:
        if r["capacidade"] != cap_atual:
            cap_atual = r["capacidade"]
            out.append(f'<tr><th colspan="{len(chaves) + 6}">{esc(cap_atual)}</th></tr>')
        cok = sum(1 for c in r["cenarios"] if c["status"] == OK)
        out.append(f'<tr><td><a href="#{r["id"]}" onclick="$(\'.tabs button[data-aba=rfs]\').click();document.getElementById(\'{r["id"]}\').open=true">'
                   f'<code>{r["id"]}</code></a></td><td>{esc(r["titulo"])}</td><td><span class="ver {classe_ver(r["veredito"])}">{esc(r["veredito"])}</span></td>')
        out += [f'<td class="c">{dot(c["status"])}</td>' for c in r["checks"]]
        out.append(f'<td>{esc(r["status_teste"])}</td><td class="c">{cok}/{len(r["cenarios"])}</td><td class="c">{len(r["capturas"])}</td></tr>')
    out.append('</table></section>')

    # --- RFs e histórias
    out.append('<section class="aba" id="rfs"><div class="filtros"><input id="q" placeholder="Filtrar por ID, título, tela, teste…">'
               '<button class="on" data-v="todos">Todos</button><button data-v="completo">Completos</button>'
               '<button data-v="parcial">Parciais</button><button data-v="não iniciado">Não iniciados</button></div>')
    cap_atual = None
    for r in d["rfs"]:
        if r["capacidade"] != cap_atual:
            cap_atual = r["capacidade"]
            out.append(f'<h2>{esc(cap_atual)}</h2>')
        out.append(f'<details class="rf" id="{r["id"]}" data-v="{esc(r["veredito"])}"><summary><span class="ver {classe_ver(r["veredito"])}">{esc(r["veredito"])}</span>'
                   f'<span class="id">{r["id"]}</span><span>{esc(r["titulo"])}</span>'
                   f'<span class="muted" style="margin-left:auto">{" ".join(dot(c["status"]) for c in r["checks"])}</span></summary><div class="corpo">')
        # história (só o parágrafo "Como… quero… para…")
        hist = r["historia"]
        m = re.search(r"\*\*Como\*\*.*?(?:\n\n|$)", hist, re.S)
        if m:
            out.append(f'<div class="historia">{rr.md_html(m.group(0), "", saida_dir)}</div>')
        out.append('<div class="grid2"><div><h3>Evidências de que o desenvolvimento está completo</h3><ul class="checks">')
        for c in r["checks"]:
            out.append(f'<li>{dot(c["status"])}<span>{esc(c["rotulo"])}<small>{rr.md_inline(esc(c["detalhe"]), {"fonte": "", "saida": saida_dir}) if c["detalhe"] else ""}</small></span></li>')
        out.append('</ul></div><div><h3>Componentes e specs</h3><table class="mx"><tr><th>Componente</th><th>Spec</th><th>Testes executados</th></tr>')
        for s in r["specs"]:
            ts = r["testes"].get(s["componente"], [])
            ok_t = sum(1 for t in ts if t["status"] == "passou")
            link = rr.rel_link(s["caminho"], saida_dir)
            out.append(f'<tr><td>{esc(ROTULO_COMP.get(s["componente"], s["componente"]))}</td><td><a href="{esc(link)}">{esc(s["status"])}</a></td>'
                       f'<td>{f"{ok_t}/{len(ts)} passaram" if ts else "sem resultado nesta auditoria"}</td></tr>')
        out.append('</table>')
        if r["registro"]:
            out.append(f'<p>Registro: <a href="{esc(rr.rel_link(r["registro"], saida_dir))}"><code>{esc(os.path.basename(r["registro"]))}</code></a> · '
                       f'status <b>{esc(r["status_teste"])}</b></p>')
            if r["execucoes"]:
                out.append('<table class="mx"><tr><th>Execução</th><th>Data</th><th>SHA</th><th>Onde</th><th>Resultado</th><th>Evidência</th></tr>')
                for e in r["execucoes"]:
                    out.append(f'<tr><td>{esc(e["id"])}</td><td>{esc(e["data"])}</td><td><code>{esc(e["sha"])}</code></td><td>{esc(e["onde"])}</td>'
                               f'<td>{esc(e["resultado"])}</td><td>{esc(e["evidencia"])}</td></tr>')
                out.append('</table>')
        out.append('</div></div>')
        # cenários
        out.append(f'<h3>Critérios de aceite ({sum(1 for c in r["cenarios"] if c["status"] == OK)}/{len(r["cenarios"])} completos)</h3>')
        for c in r["cenarios"]:
            out.append(f'<details class="cen"><summary>{dot(c["status"])} <b>{c["id"]}</b> {esc(c["titulo"])}</summary><pre>{esc(c["gherkin"])}</pre>')
            if c["linhas"]:
                out.append('<table class="mx"><tr><th>Componente</th><th>Nível</th><th>Teste</th><th>Onde</th><th>Execução</th><th>Resultado</th></tr>')
                for l in c["linhas"]:
                    out.append(f'<tr><td>{esc(l["componente"])}</td><td>{esc(l["nivel"])}</td><td><code>{esc(l["teste"].strip("`"))}</code></td>'
                               f'<td>{esc(l["onde"])}</td><td>{esc(l["execucao"])}</td><td>{esc(l["resultado"] or "sem teste")}</td></tr>')
                out.append('</table>')
            else:
                out.append('<p class="muted">Sem linha no registro de validação.</p>')
            if c["capturas"]:
                out.append('<div class="galeria">' + "".join(figura(caps_por_arq[a], href(a)) for a in c["capturas"] if a in caps_por_arq) + '</div>')
            out.append('</details>')
        # testes executados
        if r["testes"]:
            out.append('<h3>Testes executados que citam o RF</h3>')
            for comp, ts in r["testes"].items():
                out.append(f'<p><b>{esc(ROTULO_COMP.get(comp, comp))}</b> — {sum(1 for t in ts if t["status"] == "passou")}/{len(ts)} passaram</p><ul class="testes">')
                out += [f'<li class="{t["status"]}">{"✓" if t["status"] == "passou" else ("✗" if t["status"] == "falhou" else "–")} {esc(t["nome"])}</li>' for t in ts]
                out.append('</ul>')
        # capturas do RF
        caps = [caps_por_arq[a] for a in r["capturas"] if a in caps_por_arq]
        out.append(f'<h3>Capturas e vídeos ({len(caps)})</h3>')
        if caps:
            out.append('<div class="galeria">' + "".join(figura(c, href(c["arquivo"])) for c in caps) + '</div>')
        else:
            out.append('<p class="muted">Nenhuma captura ligada a este RF.</p>')
        out.append('</div></details>')
    out.append('</section>')

    # --- Galeria
    out.append('<section class="aba" id="galeria-aba"><div class="filtros"><button class="on" data-p="todas">Todas</button>'
               + "".join(f'<button data-p="{p}">{r}</button>' for p, r in ROTULO_PLAT.items()) + '</div>')
    amb = d.get("ambiente") or {}
    if amb:
        out.append('<p class="muted">' + " · ".join(f"<b>{esc(ROTULO_PLAT.get(k, k))}</b>: {esc(v)}" for k, v in amb.items()) + '</p>')
    telas = sorted({c["tela"] for c in d["capturas"]})
    out.append('<div id="galeria">')
    for t in telas:
        cs = [c for c in d["capturas"] if c["tela"] == t]
        rfs_t = sorted({x for c in cs for x in c.get("rfs", [])})
        out.append(f'<h3>{esc(t)} <span class="muted" style="font-weight:400;font-size:13px">{esc(", ".join(rfs_t))}</span></h3>'
                   f'<div class="galeria grande">' + "".join(figura(c, href(c["arquivo"])) for c in cs) + '</div>')
    faltam = [(c, p) for c in d["roteiro"] for p in c.get("plataformas", [])
              if not any(x.get("roteiro") == c["id"] and x["plataforma"] == p for x in d["capturas"])]
    if faltam:
        out.append(f'<h3>Previstas no roteiro e ainda não capturadas ({len(faltam)})</h3><table class="mx"><tr><th>Captura</th><th>Plataforma</th><th>Tela</th><th>RFs</th></tr>')
        out += [f'<tr><td>{esc(c["id"])}</td><td>{esc(ROTULO_PLAT.get(p, p))}</td><td>{esc(c.get("tela", ""))}</td><td>{esc(", ".join(c.get("rfs", [])))}</td></tr>' for c, p in faltam]
        out.append('</table>')
    out.append('</div></section>')

    # --- Execuções
    out.append('<section class="aba" id="testes"><h2>Suítes executadas para esta auditoria</h2><table class="mx"><tr><th>Componente</th><th>Suíte</th>'
               '<th class="c">Passou</th><th class="c">Falhou</th><th class="c">Pulou</th><th>Commit</th><th>Quando</th><th>Máquina</th></tr>')
    for s in d["suites"]:
        out.append(f'<tr><td>{esc(ROTULO_COMP.get(s["componente"], s["componente"]))}</td><td>{esc(s["nome"])}</td><td class="c">{s["passou"]}</td>'
                   f'<td class="c">{s["falhou"]}</td><td class="c">{s["pulou"]}</td><td><code>{esc(s.get("sha", ""))}</code></td>'
                   f'<td>{esc(s.get("data", "").replace("T", " "))}</td><td>{esc(s.get("maquina", ""))}</td></tr>')
    if not d["suites"]:
        out.append('<tr><td colspan="8" class="muted">Nenhum resultado em <code>_local/testes</code>: rode <code>auditoria_dev.py testes &lt;modulo&gt; --executar</code>.</td></tr>')
    out.append('</table><p class="muted">Os XML JUnit ficam em <code>_local/testes/</code> (fora do git) e seguem como anexo do PR. '
               'Um teste conta para o RF quando cita o ID no nome (<code>[RF-…]</code>), como pede <code>06-qualidade/validacoes</code>.</p></section>')

    # --- Como ler
    out.append('<section class="aba" id="como"><h2>Como ler</h2><p>Um RF tem o <b>desenvolvimento completo</b> quando todas as verificações estão ok:</p><ol>'
               '<li><b>Requisito</b>: a auditoria de requisitos (10-revisoes-de-requisitos) não aponta falha.</li>'
               '<li><b>Specs</b>: a spec de cada componente em 11-especificacoes está <code>implementada</code>.</li>'
               '<li><b>Registro</b>: o registro em 06-qualidade/validacoes passa no <code>validacao.py verificar</code>.</li>'
               '<li><b>Critérios</b>: cada cenário Gherkin tem, em cada componente, teste com resultado <code>passou</code> (ou <code>N/A — motivo</code>).</li>'
               '<li><b>Status</b>: <code>status_teste</code> é <code>automatizado</code> ou acima.</li>'
               '<li><b>Base</b>: a base validada está fechada e nada mudou depois (sem ⚠ revalidar).</li>'
               '<li><b>Testes</b>: nesta auditoria, os testes que citam o RF rodaram em cada componente e passaram.</li>'
               '<li><b>Capturas</b>: cada tela do RF tem captura em cada plataforma de interface do RF.</li></ol>'
               '<p>Verde: ok · amarelo: parcial · vermelho: falta · cinza: não se aplica. “Não iniciado”: sem registro e sem teste executado.</p>'
               '<p>As capturas vêm do roteiro versionado (<code>roteiro-de-captura.json</code>) e do manifesto (<code>capturas.json</code>), '
               'com o commit e os dados usados. Dados sempre sintéticos.</p></section>')
    out.append('<div id="lb"></div></div>')
    return rr.pagina(f"Auditoria de desenvolvimento — {mod}", "".join(out), rr.CSS_REV.split(".layout")[0] + CSS_DEV, JS_DEV)


def atualizar_readme(mod: str, d: dict, html_p: str) -> None:
    p = f"{pasta_mod(mod)}/README.md"
    hist = ler_json(f"{pasta_mod(mod)}/historico.json", [])
    hist = [h for h in hist if h["data"] != hoje()] + [{
        "data": hoje(), "sha": d["sha"], "completos": d["resumo"]["completos"], "total": d["resumo"]["total"],
        "cenarios_ok": d["resumo"]["cenarios_ok"], "cenarios": d["resumo"]["cenarios"], "capturas": len(d["capturas"]),
        "relatorio": os.path.basename(html_p)}]
    gravar_json(f"{pasta_mod(mod)}/historico.json", hist)
    linhas = ["---", f"id: AUD-DEV-{mod}", "status: gerado", f"deriva_de: [{PASTA}/README.md, 06-qualidade/validacoes/{mod}, 11-especificacoes/{mod}]",
              f"atualizado: {hoje()}", "---", "", f"# Auditoria de desenvolvimento — {mod}", "",
              f"Gerado por `auditoria_dev.py auditar {mod}` (não edite à mão). Processo e critérios: [`{PASTA}`](../README.md).", "",
              "| Data | Commit | RFs completos | Cenários ok | Capturas | Relatório |", "|---|---|---|---|---|---|"]
    for h in sorted(hist, key=lambda x: x["data"], reverse=True):
        linhas.append(f"| {h['data']} | `{h['sha']}` | {h['completos']}/{h['total']} | {h['cenarios_ok']}/{h['cenarios']} | {h['capturas']} | "
                      f"[{h['relatorio']}]({h['relatorio']}) |")
    linhas += ["", "Arquivos: `config.json` (suítes de teste), `roteiro-de-captura.json` (o que capturar), `capturas.json` (manifesto do que foi capturado), "
               "`historico.json`. Mídias e XML de testes ficam em `_local/` (fora do git; ADR-0043).", ""]
    rr.escrever(p, "\n".join(linhas))


def cmd_auditar(a) -> None:
    mod = rr.resolver_modulo(a.modulo)
    d = coletar(mod)
    saida = pasta_mod(mod)
    html_p = f"{saida}/{hoje()}-auditoria-dev.html"
    rr.escrever(html_p, html_relatorio(d, saida, f"{LOCAL}/midia"))
    leve = copy.deepcopy({k: v for k, v in d.items() if k not in ("roteiro",)})
    for r in leve["rfs"]:
        r.pop("historia", None)
        for c in r["cenarios"]:
            c.pop("gherkin", None)
    gravar_json(f"{saida}/{hoje()}-auditoria-dev.json", leve)
    atualizar_readme(mod, d, html_p)
    res = d["resumo"]
    print(f"Auditoria de desenvolvimento — {mod} ({d['sha']})")
    print(f"  RFs completos: {res['completos']}/{res['total']} · parciais: {res['parciais']} · não iniciados: {res['nao_iniciados']}")
    print(f"  Cenários com teste passando em todas as plataformas: {res['cenarios_ok']}/{res['cenarios']}")
    print(f"  Suítes: {len(d['suites'])} · capturas: {len(d['capturas'])}")
    for k, v in res["por_check"].items():
        print(f"  - {v['rotulo']}: ok {v[OK]} · parcial {v[AVISO]} · falta {v[FALHA]} · n/a {v[NA]}")
    print(f"\nRelatório: {html_p}")
    if a.publicar:
        dest = os.path.abspath(a.publicar)
        os.makedirs(os.path.join(dest, "midia"), exist_ok=True)
        with open(os.path.join(dest, "index.html"), "w", encoding="utf-8") as f:
            pub = html_relatorio(d, saida, "midia")
            busca = ("Relatório de auditoria de desenvolvimento de um módulo do app: por requisito funcional e história de usuário, "
                     "mostra se a implementação está completa, com specs, registro de validação, testes executados e uma galeria de "
                     "capturas e vídeos por tela e plataforma. Matriz de rastreabilidade com semáforo por verificação.")
            f.write(pub.replace("</title>", f'</title><meta name="claude:search" content="{esc(busca)}">', 1))
        n = 0
        for c in d["capturas"]:
            src = caminho_midia(mod, c["arquivo"])
            if os.path.exists(src):
                shutil.copy2(src, os.path.join(dest, "midia", c["arquivo"]))
                n += 1
        print(f"Publicação: {dest}/index.html + {n} mídia(s) em midia/")


def main() -> None:
    global R
    R = raiz()
    carregar_modulos()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    t = sub.add_parser("testes", help="roda as suítes do módulo (JUnit em _local/testes) e mostra os resultados")
    t.add_argument("modulo")
    t.add_argument("--executar", action="store_true")
    t.add_argument("--componentes", help="só estes componentes (ex.: web-app,servico-identidade-familia)")
    t.set_defaults(f=cmd_testes)
    c = sub.add_parser("capturas", help="confere o manifesto contra o roteiro e os arquivos")
    c.add_argument("modulo")
    c.set_defaults(f=cmd_capturas)
    g = sub.add_parser("registrar-captura", help="copia uma captura para _local/midia e registra no manifesto")
    g.add_argument("modulo")
    g.add_argument("--arquivo", required=True)
    g.add_argument("--plataforma", required=True, choices=sorted(ROTULO_PLAT))
    g.add_argument("--tela", required=True)
    g.add_argument("--estado")
    g.add_argument("--rfs", required=True)
    g.add_argument("--criterios")
    g.add_argument("--tamanho")
    g.add_argument("--tema")
    g.add_argument("--descricao")
    g.add_argument("--roteiro", help="id da captura no roteiro-de-captura.json")
    g.add_argument("--dados", help="de onde vieram os dados (ex.: adaptadores simulados, seed do ambiente local)")
    g.add_argument("--origem", help="ferramenta que capturou (playwright, adb, simctl, manual)")
    g.set_defaults(f=cmd_registrar_captura)
    u = sub.add_parser("auditar", help="gera o relatório HTML e JSON do módulo")
    u.add_argument("modulo")
    u.add_argument("--publicar", help="pasta onde copiar index.html + midia/ para publicar ou anexar ao PR")
    u.set_defaults(f=cmd_auditar)
    a = ap.parse_args()
    a.f(a)


if __name__ == "__main__":
    main()
