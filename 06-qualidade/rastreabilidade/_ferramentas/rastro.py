#!/usr/bin/env python3
"""Protótipo do ADR-0083: links por ID com o hash da seção normalizada (suspect links).

Cada link diz "A depende de B e foi validado contra B na versão de hash h". O `rastreabilidade.lock`
guarda esses hashes (gerado, nunca editado à mão); o `rastreabilidade.log` registra cada mudança do lock
numa cadeia de hashes. Quando B muda, o link fica suspeito e o `verificar` falha até alguém revalidar.

Nós e links lidos (escopo de uma ou mais capacidades e pastas de código):

    RF-*         seção `### RF-...` das histórias de usuário           (hash da seção)
    RN-*         linha da tabela de regras de negócio                   (hash de Regra + Origem)  → depende dos RFs da coluna Requisitos
    TELA:<Nome>  pasta do protótipo citada na linha "Tela:" do RF      (hash do README e do .dc.html) → depende do RF
    <arquivo>    código com `Derives-From:` no cabeçalho                → depende dos IDs citados
    <teste>      teste com `[RF-...]` no nome do caso                  → depende do RF

A normalização é a mesma da revisão (`revisao_requisitos.normalizar_para_hash`): espaço, profundidade de links
e marcas do processo de revisão não geram suspeita.

Uso (da raiz do repositório):

    python3 -I 06-qualidade/rastreabilidade/_ferramentas/rastro.py verificar  [--lock DIR]
    python3 -I 06-qualidade/rastreabilidade/_ferramentas/rastro.py gerar      --por NOME [--lock DIR]
    python3 -I 06-qualidade/rastreabilidade/_ferramentas/rastro.py revalidar  --de ID|ARQUIVO --por NOME [--motivo TEXTO]
    python3 -I 06-qualidade/rastreabilidade/_ferramentas/rastro.py revalidar  --para ID --por NOME --nao-substantiva TEXTO
    python3 -I 06-qualidade/rastreabilidade/_ferramentas/rastro.py raiz       [--lock DIR]

`--lock DIR` é a pasta com `escopo.json`, `rastreabilidade.lock` e `rastreabilidade.log`
(padrão: `06-qualidade/rastreabilidade/prototipo`). Saída 0 = nada suspeito; 1 = há bloqueio.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import importlib.util
import json
import os
import re
import subprocess
import sys

REVISAO_PY = "10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py"
LOCK_PADRAO = "06-qualidade/rastreabilidade/prototipo"
ID_RE = r"(?:RF|RN)-[A-Z0-9]+(?:-[A-Z0-9]+)*-\d{3}"
CABECALHO_RE = re.compile(r"^\s*(?://|#|--|\*)\s*Derives-From:\s*(.+)$", re.M)
SPDX_RE = re.compile(r"SPDX-License-Identifier:")
CITACAO_RE = re.compile(r"\[(" + ID_RE + r")\]")
EXT_CODIGO = {".ts", ".tsx", ".js", ".mjs", ".kt", ".kts", ".swift", ".py"}

R = ""
rr = None


def raiz_repo() -> str:
    return subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True, check=True).stdout.strip()


def carregar_revisao(raiz: str):
    spec = importlib.util.spec_from_file_location("revisao_requisitos", os.path.join(raiz, REVISAO_PY))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.R = raiz
    return mod


def ler(rel: str) -> str:
    with open(os.path.join(R, rel), encoding="utf-8") as f:
        return f.read()


def sha(*partes: str) -> str:
    return rr.hash_de(*partes)


# ---------------------------------------------------------------- nós e links

def secoes_rf(txt: str) -> dict[str, str]:
    """`### RF-X — título` até o próximo `### ` ou `## `."""
    out = {}
    blocos = re.split(r"^(?=#{2,3} )", txt, flags=re.M)
    for b in blocos:
        m = re.match(r"### (" + ID_RE + r")\b", b)
        if m:
            out[m.group(1)] = b
    return out


def linhas_rn(txt: str) -> dict[str, tuple[str, list[str]]]:
    """ID → (hash do conteúdo, RFs da coluna Requisitos)."""
    out = {}
    for linha in txt.splitlines():
        cel = [c.strip() for c in linha.strip().strip("|").split("|")]
        if len(cel) >= 4 and re.fullmatch(ID_RE, cel[0]) and cel[0].startswith("RN-"):
            out[cel[0]] = (sha(cel[1], cel[2]), re.findall(ID_RE, cel[3]))
    return out


def hash_tela(pasta: str) -> str:
    partes = []
    for nome in sorted(os.listdir(os.path.join(R, pasta))):
        if nome.endswith((".md", ".html")):
            partes.append(ler(f"{pasta}/{nome}"))
    return sha(*partes)


def arquivos_codigo(raizes: list[str]):
    for raiz in raizes:
        for base, dirs, nomes in os.walk(os.path.join(R, raiz)):
            dirs[:] = sorted(d for d in dirs if d not in {"node_modules", "build", "dist", ".gradle"})
            for n in sorted(nomes):
                if os.path.splitext(n)[1] in EXT_CODIGO:
                    yield os.path.relpath(os.path.join(base, n), R)


def ler_grafo(escopo: dict) -> dict:
    """Nós com o hash atual e links (de, para), mais avisos de leitura."""
    nos: dict[str, str] = {}
    links: set[tuple[str, str]] = set()
    avisos: list[str] = []
    for cap in escopo["capacidades"]:
        hist = ler(f"{cap}/historias-de-usuario/README.md")
        for rid, corpo in secoes_rf(hist).items():
            nos[rid] = sha(corpo)
            m = re.search(r"^- Tela:\s*`([^`]+)`", corpo, re.M)
            if m and os.path.isdir(os.path.join(R, m.group(1))):
                tela = "TELA:" + m.group(1).rstrip("/").rsplit("/", 1)[-1]
                nos[tela] = hash_tela(m.group(1).rstrip("/"))
                links.add((tela, rid))
        for rn, (h, rfs) in linhas_rn(ler(f"{cap}/regras-de-negocio/README.md")).items():
            nos[rn] = h
            links.update((rn, rf) for rf in rfs)
    for arq in arquivos_codigo(escopo["codigo"]):
        txt = ler(arq)
        cab = CABECALHO_RE.search(txt[:2000])
        citados = set(re.findall(ID_RE, cab.group(1))) if cab else set()
        citados |= set(CITACAO_RE.findall(txt))
        if not citados:
            continue
        if cab and not SPDX_RE.search(txt[:2000]):
            avisos.append(f"{arq}: tem Derives-From sem a linha SPDX de copyright")
        if not cab and not re.search(r"\.test\.|Test\.|Tests?/", arq):
            avisos.append(f"{arq}: cita requisito sem cabeçalho Derives-From")
        nos[arq] = sha(txt)
        links.update((arq, i) for i in citados)
    # no protótipo o escopo é parcial: citação a ID de outra capacidade é contada, não bloqueia.
    # Com o repositório inteiro no escopo (`"parcial": false`), ID desconhecido bloqueia no `verificar`.
    fora = {(d, p) for d, p in links if p not in nos and not p.startswith("TELA:")} if escopo.get("parcial") else set()
    return {"nos": nos, "links": links - fora, "fora": fora, "avisos": avisos}


# ---------------------------------------------------------------- lock e log

def caminhos(lock_dir: str) -> tuple[str, str, str]:
    d = os.path.join(R, lock_dir)
    return f"{d}/escopo.json", f"{d}/rastreabilidade.lock", f"{d}/rastreabilidade.log"


def ler_json(p: str, padrao):
    if not os.path.exists(p):
        return padrao
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def chave(de: str, para: str) -> str:
    return f"{de} -> {para}"


def raiz_merkle(lock: dict, log: list[dict]) -> str:
    folhas = [hashlib.sha256(f"{k}|{v['hash']}".encode()).hexdigest() for k, v in sorted(lock["links"].items())]
    if log:
        folhas.append(log[-1]["elo"])
    while len(folhas) > 1:
        if len(folhas) % 2:
            folhas.append(folhas[-1])
        folhas = [hashlib.sha256((a + b).encode()).hexdigest() for a, b in zip(folhas[::2], folhas[1::2])]
    return folhas[0] if folhas else hashlib.sha256(b"").hexdigest()


def gravar_lock(p_lock: str, lock: dict, log: list[dict]) -> None:
    lock["raiz"] = raiz_merkle(lock, log)
    with open(p_lock, "w", encoding="utf-8") as f:
        json.dump(lock, f, ensure_ascii=False, indent=2, sort_keys=True)
        f.write("\n")


def ler_log(p_log: str) -> list[dict]:
    if not os.path.exists(p_log):
        return []
    with open(p_log, encoding="utf-8") as f:
        return [json.loads(l) for l in f if l.strip()]


def elo(anterior: str, entrada: dict) -> str:
    corpo = json.dumps({k: v for k, v in entrada.items() if k != "elo"}, ensure_ascii=False, sort_keys=True)
    return hashlib.sha256((anterior + corpo).encode()).hexdigest()


def anexar_log(p_log: str, log: list[dict], **campos) -> None:
    anterior = log[-1]["elo"] if log else ""
    e = {"seq": len(log) + 1, "em": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), **campos}
    e["elo"] = elo(anterior, e)
    log.append(e)
    with open(p_log, "a", encoding="utf-8") as f:
        f.write(json.dumps(e, ensure_ascii=False, sort_keys=True) + "\n")


def conferir_cadeia(log: list[dict]) -> list[str]:
    erros, anterior = [], ""
    for i, e in enumerate(log, 1):
        if e.get("seq") != i or e.get("elo") != elo(anterior, e):
            erros.append(f"log adulterado na entrada {i}: o elo não bate com a anterior")
            break
        anterior = e["elo"]
    return erros


def commit_atual() -> str:
    r = subprocess.run(["git", "-C", R, "rev-parse", "--short=12", "HEAD"], capture_output=True, text=True)
    return r.stdout.strip() or "?"


# ---------------------------------------------------------------- comandos

def verificar(lock_dir: str) -> int:
    p_esc, p_lock, p_log = caminhos(lock_dir)
    g = ler_grafo(ler_json(p_esc, None))
    lock, log = ler_json(p_lock, {"links": {}}), ler_log(p_log)
    bloqueios: list[str] = conferir_cadeia(log)
    if log and lock.get("raiz") != raiz_merkle(lock, log):
        bloqueios.append("rastreabilidade.lock editado à mão: a raiz não bate (rode `gerar`)")
    atuais = {chave(d, p) for d, p in g["links"]}
    suspeitos: list[tuple[str, str]] = []
    for d, p in sorted(g["links"]):
        k = chave(d, p)
        if p not in g["nos"]:
            bloqueios.append(f"{d} cita {p}, que não existe no escopo")
        elif k not in lock["links"]:
            bloqueios.append(f"link novo sem validação: {k} (rode `gerar --por <nome>`)")
        elif lock["links"][k]["hash"] != g["nos"][p]:
            suspeitos.append((d, p))
    for k in sorted(set(lock["links"]) - atuais):
        bloqueios.append(f"link no lock que não existe mais: {k} (rode `gerar`)")
    for d, p in suspeitos:
        v = lock["links"][chave(d, p)]
        bloqueios.append(f"SUSPEITO {d} -> {p}: validado contra {v['hash']} por {v['validado_por']} em {v['em']}; "
                         f"agora {g['nos'][p]}")
    # impacto transitivo: só informação
    dependentes: dict[str, set[str]] = {}
    for d, p in g["links"]:
        dependentes.setdefault(p, set()).add(d)
    info = []
    for d, _ in suspeitos:
        vistos, fila = set(), [d]
        while fila:
            for x in dependentes.get(fila.pop(), ()):
                if x not in vistos:
                    vistos.add(x)
                    fila.append(x)
        if vistos:
            info.append(f"{d} suspeito; depende dele, indiretamente: {', '.join(sorted(vistos))}")
    if g["fora"]:
        print(f"fora do escopo (não conferido): {len(g['fora'])} citação(ões) a IDs de outras capacidades")
    for a in g["avisos"]:
        print(f"aviso: {a}")
    for i in info:
        print(f"impacto (não bloqueia): {i}")
    for b in bloqueios:
        print(f"BLOQUEIO: {b}")
    print(f"{len(g['links'])} links, {len(suspeitos)} suspeito(s), {len(bloqueios)} bloqueio(s). raiz {lock.get('raiz', '-')[:16]}")
    return 1 if bloqueios else 0


def gerar(lock_dir: str, por: str) -> int:
    p_esc, p_lock, p_log = caminhos(lock_dir)
    g = ler_grafo(ler_json(p_esc, None))
    lock, log = ler_json(p_lock, {"versao": 1, "links": {}}), ler_log(p_log)
    lock.setdefault("versao", 1)
    lock["normalizacao"] = rr.NORMALIZACAO
    atuais = {chave(d, p): p for d, p in g["links"] if p in g["nos"]}
    for k in sorted(set(lock["links"]) - set(atuais)):
        anexar_log(p_log, log, acao="remover", link=k, por=por, hash_antigo=lock["links"].pop(k)["hash"])
    for k, p in sorted(atuais.items()):
        if k not in lock["links"]:
            lock["links"][k] = {"hash": g["nos"][p], "validado_por": por, "em": dt.date.today().isoformat(), "commit": commit_atual()}
            anexar_log(p_log, log, acao="incluir", link=k, por=por, hash_novo=g["nos"][p])
    gravar_lock(p_lock, lock, log)
    print(f"lock com {len(lock['links'])} links; raiz {lock['raiz'][:16]}")
    return 0


def revalidar(lock_dir: str, por: str, de: str | None, para: str | None, motivo: str, nao_substantiva: str | None) -> int:
    p_esc, p_lock, p_log = caminhos(lock_dir)
    g = ler_grafo(ler_json(p_esc, None))
    lock, log = ler_json(p_lock, {"links": {}}), ler_log(p_log)
    n = 0
    for k, v in sorted(lock["links"].items()):
        d, p = k.split(" -> ")
        if (de and d != de) or (para and p != para) or p not in g["nos"] or v["hash"] == g["nos"][p]:
            continue
        anexar_log(p_log, log, acao="nao-substantiva" if nao_substantiva else "revalidar", link=k, por=por,
                   hash_antigo=v["hash"], hash_novo=g["nos"][p], motivo=nao_substantiva or motivo)
        lock["links"][k] = {"hash": g["nos"][p], "validado_por": por, "em": dt.date.today().isoformat(), "commit": commit_atual()}
        n += 1
    gravar_lock(p_lock, lock, log)
    print(f"{n} link(s) revalidado(s); raiz {lock['raiz'][:16]}")
    return 0


def main(argv: list[str] | None = None) -> int:
    global R, rr
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("comando", choices=["verificar", "gerar", "revalidar", "raiz"])
    ap.add_argument("--lock", default=LOCK_PADRAO)
    ap.add_argument("--por")
    ap.add_argument("--de")
    ap.add_argument("--para")
    ap.add_argument("--motivo", default="")
    ap.add_argument("--nao-substantiva")
    ap.add_argument("--raiz-repo", help=argparse.SUPPRESS)
    a = ap.parse_args(argv)
    R = a.raiz_repo or raiz_repo()
    rr = carregar_revisao(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..")))
    if a.comando == "verificar":
        return verificar(a.lock)
    if a.comando == "raiz":
        _, p_lock, p_log = caminhos(a.lock)
        print(raiz_merkle(ler_json(p_lock, {"links": {}}), ler_log(p_log)))
        return 0
    if not a.por:
        ap.error("--por é obrigatório para gerar e revalidar")
    if a.comando == "gerar":
        return gerar(a.lock, a.por)
    if not (a.de or a.para) or (a.nao_substantiva and not a.para):
        ap.error("revalidar pede --de, ou --para (com --nao-substantiva quando a mudança não é de conteúdo)")
    return revalidar(a.lock, a.por, a.de, a.para, a.motivo, a.nao_substantiva)


if __name__ == "__main__":
    sys.exit(main())
