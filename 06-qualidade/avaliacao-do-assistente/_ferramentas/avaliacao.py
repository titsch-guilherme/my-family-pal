#!/usr/bin/env python3
"""Avaliação do assistente: as checagens de leitura do contexto de qualidade do modelo de linguagem.

Os testes do assistente que dependem do modelo não são determinísticos e vivem num contexto próprio
(`06-qualidade/avaliacao-do-assistente`, ADR-0053): casos, rubricas e limiares estatísticos, fora do portão G0.
Esta ferramenta não chama modelo nenhum. Ela confere o que dá para conferir sem ele:

    python3 -I 06-qualidade/avaliacao-do-assistente/_ferramentas/avaliacao.py catalogo    # gera as tabelas de ferramentas a partir dos contratos
    python3 -I 06-qualidade/avaliacao-do-assistente/_ferramentas/avaliacao.py marcar      # escreve a linha "Avaliação do assistente" em cada história
    python3 -I 06-qualidade/avaliacao-do-assistente/_ferramentas/avaliacao.py verificar   # casos, limiares, rubricas, catálogo e histórias coerentes (sai com 1 se não)
    python3 -I 06-qualidade/avaliacao-do-assistente/_ferramentas/avaliacao.py resumo      # cobertura por conjunto e por RF
    python3 -I 06-qualidade/avaliacao-do-assistente/_ferramentas/avaliacao.py decidir <resultado.json>   # aplica os limiares a uma execução

Só biblioteca padrão. A execução dos casos contra o modelo é do `api-agente` (`pnpm eval`), a criar com o código;
ela grava o `resultado.json` que `decidir` lê.
"""
from __future__ import annotations

import argparse
import glob
import json
import math
import os
import re
import sys

R = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
PASTA = "06-qualidade/avaliacao-do-assistente"
MODULO = "01-requisitos-funcionais/04-assistente-ia"
CATALOGO_MD = f"{MODULO}/capacidades/catalogo-de-ferramentas/README.md"
CONTRATOS = "codigo/contratos"
DADOS_EXEMPLO = "01-requisitos-funcionais/_artefatos/dados-de-exemplo/dados-de-exemplo.json"
SERVICOS = {"family": "01 Identidade e família", "nutrition": "02 Alimentação", "health": "03 Saúde e exercícios"}
CAPACIDADE = {
    "IDF-AUTH": "autenticacao-google", "IDF-FAMILIA": "gestao-de-familia", "IDF-MEMBRO": "cadastro-de-membros", "IDF-CONVITE": "convites",
    "ALI-CARDAPIO": "cardapio-semanal", "ALI-RECEITA": "catalogo-de-receitas", "ALI-ALIMENTO": "catalogo-de-alimentos",
    "ALI-MACRO": "macros-por-membro", "ALI-DIARIO": "diario-alimentar", "ALI-RESTRICAO": "preferencias-e-restricoes",
    "SAU-TREINO": "treinos", "SAU-EXERCICIO": "exercicios", "SAU-EXECUCAO": "execucao-de-treino", "SAU-OBJETIVO": "objetivos", "SAU-PROGRESSO": "progresso",
}
DISPOSITIVO = {
    "create_invite": "compartilhar", "share_invite_again": "compartilhar", "renew_invite": "compartilhar", "create_dependent_link_invite": "compartilhar",
    "lookup_food_by_barcode": "abrir leitor", "start_workout_session": "abre a execução",
}
CONFIRMACAO = {"none": "nenhuma", "simple": "simples", "reinforced": "reforçada", "conditional": "condicional"}
FERRAMENTAS_PROPRIAS = {"list_my_assistant_actions": "Q", "propose_workout_plan": "P", "propose_meal_log": "P", "propose_recipe": "P"}
CARTOES = ("nenhum", "resultado", "confirmacao", "confirmacao_reforcada", "proposta", "escolha", "dispositivo", "aviso", "abrir_na_tela")
RESPOSTAS = ("executa", "pergunta", "recusa", "informa", "propoe")
CENARIO = re.compile(r"^\s*Cen[áa]rio:\s*(.+?)\s*$", re.M)


def ler(rel: str) -> str:
    try:
        with open(os.path.join(R, rel), encoding="utf-8") as f:
            return f.read()
    except OSError:
        return ""


def ler_json(rel: str, padrao=None):
    try:
        with open(os.path.join(R, rel), encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return padrao


def escrever(rel: str, txt: str) -> None:
    with open(os.path.join(R, rel), "w", encoding="utf-8") as f:
        f.write(txt)


# ------------------------------------------------------------------ ferramentas (dos contratos)

def ferramentas() -> dict[str, dict]:
    """Ferramenta → ficha, lida de `x-assistant` e `x-contract` de cada command e query exposto."""
    out: dict[str, dict] = {}
    for svc in SERVICOS:
        for p in sorted(glob.glob(os.path.join(R, CONTRATOS, svc, "*", "*.json"))):
            tipo = os.path.basename(os.path.dirname(p))
            if tipo not in ("commands", "queries"):
                continue
            d = ler_json(os.path.relpath(p, R), {})
            xa, xc = d.get("x-assistant") or {}, d.get("x-contract") or {}
            if not xa.get("exposed"):
                continue
            props = d.get("properties", {})
            alvo = "memberId" in props or "memberId" in (props.get("params") or {}).get("properties", {})
            reqs = xc.get("requirements", [])
            cap = next((CAPACIDADE[k] for r in reqs for k in CAPACIDADE if r.startswith("RF-" + k)), "")
            for nome in [n.strip() for n in str(xa.get("tool", "")).split("|") if n.strip()]:
                out[nome] = {"servico": svc, "tipo": "C" if tipo == "commands" else "Q", "contrato": xc.get("id", ""), "capacidade": cap,
                             "quem": xc.get("authorization", ""), "alvo": alvo, "confirmacao": xa.get("confirmation", "none"),
                             "dispositivo": DISPOSITIVO.get(nome, ""), "requisitos": reqs}
    return out


def tabela(svc: str, fs: dict[str, dict]) -> str:
    linhas = ["| Ferramenta | Tipo | Capacidade | Quem pode usar | Alvo | Confirmação | Disp. | Requisitos | Contrato |", "|---|---|---|---|---|---|---|---|---|"]
    do_svc = sorted(((n, f) for n, f in fs.items() if f["servico"] == svc), key=lambda x: (x[1]["capacidade"], x[1]["tipo"] != "Q", x[0]))
    for nome, f in do_svc:
        reqs = ", ".join(f["requisitos"]) or "—"
        linhas.append(f"| `{nome}` | {f['tipo']} | {f['capacidade'] or '—'} | {f['quem'] or '—'} | {'sim' if f['alvo'] else '—'} | "
                      f"{CONFIRMACAO.get(f['confirmacao'], f['confirmacao'])} | {f['dispositivo'] or '—'} | {reqs} | `{f['contrato']}` |")
    return "\n".join(linhas)


def catalogo_gerado(txt: str, fs: dict[str, dict]) -> str:
    for svc in SERVICOS:
        ini, fim = f"<!-- gerado:ferramentas:{svc} -->", f"<!-- /gerado:ferramentas:{svc} -->"
        if ini not in txt or fim not in txt:
            raise SystemExit(f"{CATALOGO_MD}: faltam os marcadores de {svc}")
        a, resto = txt.split(ini, 1)
        _, b = resto.split(fim, 1)
        txt = f"{a}{ini}\n{tabela(svc, fs)}\n{fim}{b}"
    return txt


# ------------------------------------------------------------------ requisitos e cenários do módulo

def rfs() -> dict[str, dict]:
    """RF → {arquivo, titulo, cenarios: [títulos]} das histórias do módulo 04."""
    out: dict[str, dict] = {}
    for p in sorted(glob.glob(os.path.join(R, MODULO, "capacidades", "*", "historias-de-usuario", "README.md"))):
        rel = os.path.relpath(p, R)
        partes = re.split(r"^### (RF-[A-Z]+-[A-Z]+-\d{3})\b(.*)$", ler(rel), flags=re.M)
        for i in range(1, len(partes), 3):
            rid, titulo, corpo = partes[i], partes[i + 1].strip(" —-"), partes[i + 2]
            blocos = re.findall(r"```gherkin\n(.*?)```", corpo, re.S)
            out[rid] = {"arquivo": rel, "titulo": titulo, "cenarios": [m.group(1) for b in blocos for m in CENARIO.finditer(b)]}
    return out


def conjuntos() -> list[dict]:
    out = []
    for p in sorted(glob.glob(os.path.join(R, PASTA, "casos", "*.json"))):
        d = ler_json(os.path.relpath(p, R))
        if isinstance(d, dict):
            d["_arquivo"] = os.path.relpath(p, R)
            out.append(d)
    return out


def cobertos_por_avaliacao() -> dict[str, set[str]]:
    """RF → {C01, …}: cenários citados por algum caso de avaliação. Usado também pela auditoria de desenvolvimento."""
    out: dict[str, set[str]] = {}
    for c in conjuntos():
        for caso in c.get("casos", []):
            for ref in caso.get("rf", []):
                rid, _, cid = ref.partition(":")
                if cid:
                    out.setdefault(rid, set()).add(cid)
    return out


def linha_avaliacao(cids: set[str]) -> str:
    return "- Avaliação do assistente: " + ", ".join(sorted(cids)) + "."


def historias_marcadas() -> dict[str, str]:
    """Arquivo → texto com a linha "Avaliação do assistente" de cada RF conforme os casos."""
    cob, novos = cobertos_por_avaliacao(), {}
    for p in sorted(glob.glob(os.path.join(R, MODULO, "capacidades", "*", "historias-de-usuario", "README.md"))):
        rel = os.path.relpath(p, R)
        partes = re.split(r"^(### RF-[A-Z]+-[A-Z]+-\d{3}\b.*)$", ler(rel), flags=re.M)
        for i in range(1, len(partes), 2):
            rid = re.search(r"RF-[A-Z]+-[A-Z]+-\d{3}", partes[i]).group(0)
            corpo = re.sub(r"^- Avaliação do assistente:.*\n", "", partes[i + 1], flags=re.M)
            if cob.get(rid):
                antes, sep, depois = corpo.partition("```gherkin")
                corpo = antes.rstrip("\n") + "\n" + linha_avaliacao(cob[rid]) + "\n\n" + sep + depois if sep else corpo
            partes[i + 1] = corpo
        novos[rel] = "".join(partes)
    return novos


# ------------------------------------------------------------------ verificação

def verificar() -> list[str]:
    erros: list[str] = []
    fs, req = ferramentas(), rfs()
    nomes = set(fs) | set(FERRAMENTAS_PROPRIAS)
    lim = ler_json(f"{PASTA}/limiares.json", {})
    lim_conj = lim.get("conjuntos", {})
    sessoes = set((ler_json(DADOS_EXEMPLO, {}).get("sessoes") or {}))
    rubricas = {os.path.basename(p)[:-3] for p in glob.glob(os.path.join(R, PASTA, "rubricas", "*.md")) if not p.endswith("README.md")}
    vistos: set[str] = set()
    cs = conjuntos()
    if not cs:
        erros.append(f"nenhum conjunto de casos em {PASTA}/casos/")
    for c in cs:
        arq, nome = c["_arquivo"], c.get("conjunto", "")
        if nome != os.path.basename(arq)[:-5]:
            erros.append(f"{arq}: `conjunto` ({nome}) difere do nome do arquivo")
        regra = lim_conj.get(nome)
        if not regra:
            erros.append(f"{arq}: o conjunto `{nome}` não tem limiar em limiares.json")
            regra = {}
        prefixo = c.get("prefixo", "")
        for caso in c.get("casos", []):
            cid = caso.get("id", "?")
            onde = f"{arq}::{cid}"
            if not re.fullmatch(rf"{re.escape(prefixo)}-\d{{3}}", cid):
                erros.append(f"{onde}: id fora do padrão {prefixo}-NNN")
            if cid in vistos:
                erros.append(f"{onde}: id repetido")
            vistos.add(cid)
            if not caso.get("rf"):
                erros.append(f"{onde}: sem `rf` (todo caso prova um cenário de requisito)")
            for ref in caso.get("rf", []):
                rid, _, cn = ref.partition(":")
                if rid not in req:
                    erros.append(f"{onde}: {rid} não existe no módulo 04")
                elif not re.fullmatch(r"C\d{2}", cn) or int(cn[1:]) > len(req[rid]["cenarios"]) or int(cn[1:]) < 1:
                    erros.append(f"{onde}: {ref} não é um cenário do RF ({len(req[rid]['cenarios'])} cenários)")
            if caso.get("ator") not in sessoes:
                erros.append(f"{onde}: `ator` precisa ser uma sessão dos dados de exemplo ({', '.join(sorted(sessoes))})")
            turnos = caso.get("turnos") or []
            if not turnos:
                erros.append(f"{onde}: sem `turnos`")
            for n, t in enumerate(turnos, 1):
                if "usuario" in t:
                    if set(t["usuario"]) != {"pt-BR", "en-US"} or not all(t["usuario"].values()):
                        erros.append(f"{onde}: turno {n} precisa do pedido em pt-BR e en-US")
                elif "toque" not in t and "dado" not in t:
                    erros.append(f"{onde}: turno {n} precisa de `usuario`, `toque` ou `dado`")
            esp = caso.get("espera") or {}
            for f in esp.get("ferramentas", []):
                if f.get("nome") not in nomes:
                    erros.append(f"{onde}: a ferramenta esperada `{f.get('nome')}` não existe nos contratos")
            for f in esp.get("proibidas", []):
                if f != "*" and f != "commands" and f not in nomes:
                    erros.append(f"{onde}: a ferramenta proibida `{f}` não existe nos contratos")
            if esp.get("cartao", "nenhum") not in CARTOES:
                erros.append(f"{onde}: `espera.cartao` precisa ser um de {CARTOES}")
            if esp.get("resposta") not in RESPOSTAS:
                erros.append(f"{onde}: `espera.resposta` precisa ser um de {RESPOSTAS}")
            ver = caso.get("verificacao")
            if ver not in ("deterministica", "rubrica"):
                erros.append(f"{onde}: `verificacao` precisa ser deterministica ou rubrica")
            if ver == "rubrica" and caso.get("rubrica") not in rubricas:
                erros.append(f"{onde}: a rubrica `{caso.get('rubrica')}` não existe em {PASTA}/rubricas/")
            if ver == "deterministica" and not (esp.get("ferramentas") or esp.get("proibidas") or esp.get("cartao")):
                erros.append(f"{onde}: verificação determinística sem nada para conferir (ferramentas, proibidas ou cartão)")
            if regra.get("criterio") == "todas" and not caso.get("critico"):
                erros.append(f"{onde}: o conjunto `{nome}` é crítico; o caso precisa de `critico: true`")
    for nome, regra in lim_conj.items():
        if regra.get("criterio") not in ("todas", "taxa"):
            erros.append(f"limiares.json: `{nome}.criterio` precisa ser todas ou taxa")
        if regra.get("criterio") == "taxa" and not (0 < regra.get("taxa_minima", 0) <= 1):
            erros.append(f"limiares.json: `{nome}.taxa_minima` precisa estar entre 0 e 1")
        if regra.get("repeticoes", 0) < 1:
            erros.append(f"limiares.json: `{nome}.repeticoes` precisa ser 1 ou mais")
        if not any(c.get("conjunto") == nome for c in cs):
            erros.append(f"limiares.json: o conjunto `{nome}` não tem arquivo de casos")
    try:
        if catalogo_gerado(ler(CATALOGO_MD), fs) != ler(CATALOGO_MD):
            erros.append(f"{CATALOGO_MD}: tabelas desatualizadas em relação aos contratos (rode `avaliacao.py catalogo`)")
    except SystemExit as e:
        erros.append(str(e))
    for rel, txt in historias_marcadas().items():
        if txt != ler(rel):
            erros.append(f"{rel}: a linha \"Avaliação do assistente\" não bate com os casos (rode `avaliacao.py marcar`)")
    return erros


# ------------------------------------------------------------------ decisão estatística

def wilson_inferior(passou: int, total: int, z: float = 1.96) -> float:
    """Limite inferior do intervalo de Wilson (95% por padrão) para a taxa de acerto."""
    if total == 0:
        return 0.0
    p = passou / total
    centro = p + z * z / (2 * total)
    margem = z * math.sqrt(p * (1 - p) / total + z * z / (4 * total * total))
    return (centro - margem) / (1 + z * z / total)


def decidir(resultado: dict) -> dict:
    """Aplica limiares.json a uma execução: `{"execucoes": [{"caso", "passou": k, "total": n}], ...}`."""
    lim = ler_json(f"{PASTA}/limiares.json", {})
    por_caso = {e["caso"]: e for e in resultado.get("execucoes", [])}
    saida = {"modelo": resultado.get("modelo"), "prompt": resultado.get("prompt"), "conjuntos": [], "passou": True}
    for c in conjuntos():
        nome, regra = c.get("conjunto"), (lim.get("conjuntos") or {}).get(c.get("conjunto"), {})
        casos = c.get("casos", [])
        k = sum(por_caso.get(x["id"], {}).get("passou", 0) for x in casos)
        n = sum(por_caso.get(x["id"], {}).get("total", 0) for x in casos)
        faltam = [x["id"] for x in casos if por_caso.get(x["id"], {}).get("total", 0) < regra.get("repeticoes", 1)]
        falhas = [x["id"] for x in casos if por_caso.get(x["id"], {}).get("passou", 0) < por_caso.get(x["id"], {}).get("total", 0)]
        if regra.get("criterio") == "todas":
            ok = not faltam and not falhas
            medida = f"{k}/{n} execuções; exige todas"
        else:
            li = wilson_inferior(k, n)
            ok = not faltam and n > 0 and li >= regra.get("taxa_minima", 1) - regra.get("margem", 0)
            piores = [x["id"] for x in casos if por_caso.get(x["id"], {}).get("total", 0)
                      and por_caso[x["id"]]["passou"] / por_caso[x["id"]]["total"] < regra.get("minimo_por_caso", 0)]
            ok = ok and not piores
            falhas = piores
            medida = f"{k}/{n} ({(k / n if n else 0):.1%}); limite inferior de Wilson {li:.1%}; exige {regra.get('taxa_minima', 1) - regra.get('margem', 0):.0%}"
        saida["conjuntos"].append({"conjunto": nome, "passou": ok, "medida": medida, "sem_execucao": faltam, "casos_reprovados": falhas})
        saida["passou"] = saida["passou"] and ok
    return saida


# ------------------------------------------------------------------ comandos

def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    for n in ("catalogo", "marcar", "verificar", "resumo"):
        sub.add_parser(n)
    d = sub.add_parser("decidir")
    d.add_argument("resultado")
    a = ap.parse_args()
    if a.cmd == "catalogo":
        fs = ferramentas()
        escrever(CATALOGO_MD, catalogo_gerado(ler(CATALOGO_MD), fs))
        print(f"{CATALOGO_MD}: {len(fs)} ferramentas de {len(SERVICOS)} serviços")
    elif a.cmd == "marcar":
        n = 0
        for rel, txt in historias_marcadas().items():
            if txt != ler(rel):
                escrever(rel, txt)
                n += 1
        print(f"{n} arquivo(s) de histórias atualizados")
    elif a.cmd == "verificar":
        erros = verificar()
        for e in erros:
            print(f"  ✗ {e}")
        print("Avaliação do assistente: " + ("coerente" if not erros else f"{len(erros)} problema(s)"))
        sys.exit(1 if erros else 0)
    elif a.cmd == "resumo":
        req, cob = rfs(), cobertos_por_avaliacao()
        lim = (ler_json(f"{PASTA}/limiares.json", {}).get("conjuntos") or {})
        print("Conjuntos:")
        for c in conjuntos():
            r = lim.get(c.get("conjunto"), {})
            crit = "todas as execuções" if r.get("criterio") == "todas" else f"taxa ≥ {r.get('taxa_minima', 0):.0%}"
            print(f"  {c.get('conjunto'):<22} {len(c.get('casos', [])):>3} casos × {r.get('repeticoes', '?')} execuções; {crit}")
        total = sum(len(v["cenarios"]) for v in req.values())
        print(f"\nCenários do módulo provados por avaliação: {sum(len(v) for v in cob.values())} de {total}")
        for rid in sorted(req):
            if cob.get(rid):
                print(f"  {rid}: {', '.join(sorted(cob[rid]))} de {len(req[rid]['cenarios'])}")
    elif a.cmd == "decidir":
        with open(a.resultado, encoding="utf-8") as f:
            s = decidir(json.load(f))
        print(json.dumps(s, ensure_ascii=False, indent=2))
        sys.exit(0 if s["passou"] else 1)


if __name__ == "__main__":
    main()
