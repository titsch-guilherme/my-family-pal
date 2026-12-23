#!/usr/bin/env python3
"""Qualidade do assistente em uso: as checagens de leitura do contexto do modelo de linguagem.

O que depende do modelo não é determinístico e não entra nos testes comuns. A decisão do responsável (rodada r01 do
módulo 04, 2026-12-13; ADR-0053) é acompanhar esse comportamento por telemetria e observabilidade em dev e prod,
com os dados de uso real. A esteira automatizada de avaliação (casos, limiares, juiz) fica no backlog, em
`automacao-adiada/`. Esta ferramenta não chama modelo nenhum:

    python3 -I 06-qualidade/avaliacao-do-assistente/_ferramentas/avaliacao.py catalogo    # gera as tabelas de ferramentas a partir dos contratos
    python3 -I 06-qualidade/avaliacao-do-assistente/_ferramentas/avaliacao.py marcar      # escreve em cada história a linha dos cenários observados em uso
    python3 -I 06-qualidade/avaliacao-do-assistente/_ferramentas/avaliacao.py verificar   # sinais, catálogo e histórias coerentes (sai com 1 se não)
    python3 -I 06-qualidade/avaliacao-do-assistente/_ferramentas/avaliacao.py resumo      # cenários observados por sinal e por RF

Só biblioteca padrão.
"""
from __future__ import annotations

import argparse
import glob
import json
import os
import re
import sys

R = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
PASTA = "06-qualidade/avaliacao-do-assistente"
MODULO = "01-requisitos-funcionais/04-assistente-ia"
CATALOGO_MD = f"{MODULO}/capacidades/catalogo-de-ferramentas/README.md"
CONTRATOS = "codigo/contratos"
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


def sinais() -> list[dict]:
    return (ler_json(f"{PASTA}/sinais.json", {}) or {}).get("sinais", [])


def cobertos_por_avaliacao() -> dict[str, set[str]]:
    """RF → {C01, …}: cenários cujo comportamento é observado em uso por algum sinal. Usado também pela auditoria de desenvolvimento."""
    out: dict[str, set[str]] = {}
    for s in sinais():
        for ref in s.get("rf", []):
            rid, _, cid = ref.partition(":")
            if cid:
                out.setdefault(rid, set()).add(cid)
    return out


def roteiro() -> list[dict]:
    """Itens do roteiro com modelo real em dev (suíte C do ADR-0085)."""
    return (ler_json(f"{PASTA}/roteiro-e2e.json", {}) or {}).get("itens", [])


def citados_na_tabela() -> dict[str, set[str]]:
    """`RF-…:C01` → {ROT-IA-NN} escritos na linha do caso, na tabela **Casos de teste**."""
    out: dict[str, set[str]] = {}
    for p in sorted(glob.glob(os.path.join(R, MODULO, "capacidades", "*", "historias-de-usuario", "README.md"))):
        partes = re.split(r"^### (RF-[A-Z]+-[A-Z]+-\d{3})\b.*$", ler(os.path.relpath(p, R)), flags=re.M)
        for i in range(1, len(partes), 2):
            for m in re.finditer(r"^\| (C\d{2}) .*$", partes[i + 1], re.M):
                if ids := set(re.findall(r"ROT-IA-\d{2}", m.group(0))):
                    out[f"{partes[i]}:{m.group(1)}"] = ids
    return out


def verificar_roteiro(itens: list[dict], citados: dict[str, set[str]], req: dict[str, dict]) -> list[str]:
    """O roteiro e as tabelas de casos dizem a mesma coisa, nos dois sentidos."""
    erros, esperados = [], {}
    if not itens:
        return [f"{PASTA}/roteiro-e2e.json: nenhum item"]
    for k, it in enumerate(itens, 1):
        onde = f"roteiro-e2e.json::{it.get('id', '?')}"
        if it.get("id") != f"ROT-IA-{k:02d}":
            erros.append(f"{onde}: id fora da ordem (esperado ROT-IA-{k:02d})")
        for campo in ("titulo", "pedido", "preparo", "garantias", "expectativas", "rf"):
            if not it.get(campo):
                erros.append(f"{onde}: falta `{campo}`")
        for ref in it.get("rf", []):
            rid, _, cn = ref.partition(":")
            if rid not in req or not re.fullmatch(r"C\d{2}", cn) or not 1 <= int(cn[1:]) <= len(req[rid]["cenarios"]):
                erros.append(f"{onde}: {ref} não é um cenário do módulo 04")
            esperados.setdefault(ref, set()).add(it.get("id"))
    for ref in sorted(set(esperados) | set(citados)):
        falta, sobra = esperados.get(ref, set()) - citados.get(ref, set()), citados.get(ref, set()) - esperados.get(ref, set())
        if falta:
            erros.append(f"{ref}: a tabela de casos não cita {', '.join(sorted(falta))}")
        if sobra:
            erros.append(f"{ref}: a tabela de casos cita {', '.join(sorted(sobra))}, que não exercita o caso no roteiro")
    return erros


LINHA = "- Comportamento do modelo, observado em uso: "


def historias_marcadas() -> dict[str, str]:
    """Arquivo → texto com a linha "Comportamento do modelo, observado em uso" de cada RF, conforme os sinais."""
    cob, novos = cobertos_por_avaliacao(), {}
    for p in sorted(glob.glob(os.path.join(R, MODULO, "capacidades", "*", "historias-de-usuario", "README.md"))):
        rel = os.path.relpath(p, R)
        partes = re.split(r"^(### RF-[A-Z]+-[A-Z]+-\d{3}\b.*)$", ler(rel), flags=re.M)
        for i in range(1, len(partes), 2):
            rid = re.search(r"RF-[A-Z]+-[A-Z]+-\d{3}", partes[i]).group(0)
            corpo = re.sub(r"^- (Avaliação do assistente|Comportamento do modelo, observado em uso):.*\n", "", partes[i + 1], flags=re.M)
            if cob.get(rid):
                antes, sep, depois = corpo.partition("```gherkin")
                corpo = antes.rstrip("\n") + "\n" + LINHA + ", ".join(sorted(cob[rid])) + ".\n\n" + sep + depois if sep else corpo
            partes[i + 1] = corpo
        novos[rel] = "".join(partes)
    return novos


# ------------------------------------------------------------------ verificação

def verificar() -> list[str]:
    erros: list[str] = []
    fs, req = ferramentas(), rfs()
    ss = sinais()
    if not ss:
        erros.append(f"{PASTA}/sinais.json: nenhum sinal")
    vistos: set[str] = set()
    for s in ss:
        sid = s.get("id", "?")
        onde = f"sinais.json::{sid}"
        if not re.fullmatch(r"SIN-IA-\d{2}", sid):
            erros.append(f"{onde}: id fora do padrão SIN-IA-NN")
        if sid in vistos:
            erros.append(f"{onde}: id repetido")
        vistos.add(sid)
        for campo in ("nome", "titulo", "o_que_mostra", "eventos", "leitura"):
            if not s.get(campo):
                erros.append(f"{onde}: falta `{campo}`")
        for ref in s.get("rf", []):
            rid, _, cn = ref.partition(":")
            if rid not in req:
                erros.append(f"{onde}: {rid} não existe no módulo 04")
            elif not re.fullmatch(r"C\d{2}", cn) or not 1 <= int(cn[1:]) <= len(req[rid]["cenarios"]):
                erros.append(f"{onde}: {ref} não é um cenário do RF ({len(req[rid]['cenarios'])} cenários)")
    try:
        if catalogo_gerado(ler(CATALOGO_MD), fs) != ler(CATALOGO_MD):
            erros.append(f"{CATALOGO_MD}: tabelas desatualizadas em relação aos contratos (rode `avaliacao.py catalogo`)")
    except SystemExit as e:
        erros.append(str(e))
    for rel, txt in historias_marcadas().items():
        if txt != ler(rel):
            erros.append(f"{rel}: a linha \"Comportamento do modelo, observado em uso\" não bate com os sinais (rode `avaliacao.py marcar`)")
    return erros + verificar_roteiro(roteiro(), citados_na_tabela(), req)


# ------------------------------------------------------------------ comandos

def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    for n in ("catalogo", "marcar", "verificar", "resumo"):
        sub.add_parser(n)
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
        print("Observação do assistente: " + ("coerente" if not erros else f"{len(erros)} problema(s)"))
        sys.exit(1 if erros else 0)
    elif a.cmd == "resumo":
        req, cob = rfs(), cobertos_por_avaliacao()
        print("Sinais:")
        for s in sinais():
            print(f"  {s['id']}  {s['titulo']:<62} {len(s.get('rf', [])):>3} cenário(s)")
        total = sum(len(v["cenarios"]) for v in req.values())
        print(f"\nCenários do módulo observados em uso: {sum(len(v) for v in cob.values())} de {total}")
        for rid in sorted(req):
            if cob.get(rid):
                print(f"  {rid}: {', '.join(sorted(cob[rid]))} de {len(req[rid]['cenarios'])}")


if __name__ == "__main__":
    main()
