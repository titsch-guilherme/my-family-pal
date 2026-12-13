#!/usr/bin/env python3
"""Matriz de cobertura E2E por RF, cenário e plataforma (ADR-0066, decisão 7; RNF-MANUT-016).

Cada módulo tem `06-qualidade/auditorias-de-desenvolvimento/<modulo>/cobertura-e2e.json`: uma linha por
cenário Gherkin de cada RF do módulo, e em cada linha uma célula por plataforma (`and`, `ios`, `web`):

- `coberto`: a jornada E2E que percorre o cenário (`jornada`, o nome do arquivo sem extensão);
- `nao-coberto`: um `motivo` da lista fechada e uma `nota` de uma frase;
- `a-cobrir`: a jornada ainda não foi escrita (só vale durante a migração por jornadas, ADR-0066, seção
  Transição); `jornada` diz qual vai cobrir. Conta contra a cobertura e vira erro com `--estrito`.

As jornadas ficam em `codigo/e2e-mobile/flows/<modulo>/<jornada>.yaml` (Android e iOS) e
`codigo/e2e-web/journeys/<modulo>/<jornada>.spec.mjs` (web), e citam no nome os RFs que percorrem.

Uso (a partir da raiz do repositório; só biblioteca padrão, Python 3.9+):

    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/cobertura_e2e.py gerar <modulo>
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/cobertura_e2e.py verificar [<modulo>|todos] [--estrito]
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/cobertura_e2e.py resumo [<modulo>|todos]

`gerar` acrescenta as linhas que faltam (como `a-cobrir`) e nunca apaga nem reescreve uma célula preenchida;
linha de cenário que deixou de existir é só apontada pelo `verificar`. `verificar` sai com código 1 quando há
cenário sem linha, linha órfã, jornada citada que não existe ou não cita o RF, ou motivo fora da lista.
A cobertura de uma plataforma é: cenários cobertos ÷ cenários alcançáveis (os `nao-coberto` por
`plataforma` saem do denominador; os demais contam contra).
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[3]
PASTA_RF = RAIZ / "01-requisitos-funcionais"
PASTA_AUD = RAIZ / "06-qualidade" / "auditorias-de-desenvolvimento"
PLATAFORMAS = ("and", "ios", "web")
MOTIVOS = (
    "login-google",
    "tempo",
    "falha-induzida",
    "sistema-operacional",
    "segundo-aparelho",
    "modulo-escondido",
    "plataforma",
    "so-visual",
)
SITUACOES = ("coberto", "nao-coberto", "a-cobrir")
RE_RF = re.compile(r"^### (RF-[A-Z]+-[A-Z]+-\d{3})\b")
RE_CENARIO = re.compile(r"^(?:Esquema do )?Cenário:\s*(.+?)\s*$")


def modulos() -> list[str]:
    return sorted(p.name for p in PASTA_RF.iterdir() if p.is_dir() and re.match(r"\d\d-", p.name) and (p / "capacidades").is_dir())


def resolver(nome: str) -> str:
    """Aceita `01` ou o nome inteiro da pasta do módulo."""
    achados = [m for m in modulos() if m == nome or m.split("-")[0] == nome]
    if len(achados) != 1:
        sys.exit(f"Módulo `{nome}` não encontrado em 01-requisitos-funcionais.")
    return achados[0]


def cenarios(modulo: str) -> list[tuple[str, str]]:
    """(RF, título do cenário) de todas as histórias do módulo, na ordem dos documentos."""
    saida: list[tuple[str, str]] = []
    for historia in sorted((PASTA_RF / modulo / "capacidades").glob("*/historias-de-usuario/README.md")):
        rf = None
        for linha in historia.read_text(encoding="utf-8").splitlines():
            if m := RE_RF.match(linha):
                rf = m.group(1)
            elif rf and (m := RE_CENARIO.match(linha)):
                saida.append((rf, m.group(1)))
    return saida


def caminho(modulo: str) -> Path:
    return PASTA_AUD / modulo / "cobertura-e2e.json"


def ler(modulo: str) -> dict | None:
    p = caminho(modulo)
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else None


def arquivo_da_jornada(modulo: str, plataforma: str, jornada: str) -> Path:
    if plataforma == "web":
        return RAIZ / "codigo" / "e2e-web" / "journeys" / modulo / f"{jornada}.spec.mjs"
    return RAIZ / "codigo" / "e2e-mobile" / "flows" / modulo / f"{jornada}.yaml"


def plataformas_da_jornada(arquivo: Path, plataforma: str) -> bool:
    """No mobile a jornada diz nas tags em que plataforma roda; no web, o arquivo basta."""
    if plataforma == "web":
        return True
    return bool(re.search(rf"^\s*-\s*{plataforma}\s*$", arquivo.read_text(encoding="utf-8").split("\n---", 1)[0], re.M))


def cita_rf(arquivo: Path, rf: str) -> bool:
    """O RF precisa estar no nome da jornada (`name:` do fluxo ou título do `test(`)."""
    texto = arquivo.read_text(encoding="utf-8")
    nomes = re.findall(r"^name:\s*(.+)$", texto, re.M) + re.findall(r"\btest\(\s*(['\"`])(.+?)\1", texto, re.S)
    return any(f"[{rf}]" in (n if isinstance(n, str) else n[1]) for n in nomes)


def conferir(modulo: str, estrito: bool) -> tuple[list[str], list[str], dict]:
    erros: list[str] = []
    avisos: list[str] = []
    dados = ler(modulo)
    atuais = cenarios(modulo)
    if dados is None:
        return ([f"{modulo}: sem cobertura-e2e.json (rode `gerar {modulo}`)"] if atuais else []), [], {}
    linhas = dados.get("linhas", [])
    vistas = set()
    resumo = {p: {"coberto": 0, "nao-coberto": 0, "a-cobrir": 0, "fora": 0} for p in PLATAFORMAS}
    conhecidos = set(atuais)
    for linha in linhas:
        chave = (linha.get("rf"), linha.get("cenario"))
        rotulo = f"{modulo}: {chave[0]} · {chave[1]}"
        if chave in vistas:
            erros.append(f"{rotulo}: linha repetida")
        vistas.add(chave)
        if chave not in conhecidos:
            erros.append(f"{rotulo}: linha órfã (o cenário não existe mais na história)")
            continue
        for p in PLATAFORMAS:
            celula = linha.get(p)
            if not isinstance(celula, dict) or celula.get("situacao") not in SITUACOES:
                erros.append(f"{rotulo} [{p}]: situação ausente ou inválida")
                continue
            situacao = celula["situacao"]
            if situacao == "coberto":
                jornada = celula.get("jornada") or ""
                arquivo = arquivo_da_jornada(modulo, p, jornada)
                if not jornada or not arquivo.exists():
                    erros.append(f"{rotulo} [{p}]: jornada `{jornada}` não existe ({arquivo.relative_to(RAIZ)})")
                elif not cita_rf(arquivo, chave[0]):
                    erros.append(f"{rotulo} [{p}]: a jornada `{jornada}` não cita [{chave[0]}] no nome")
                elif not plataformas_da_jornada(arquivo, p):
                    erros.append(f"{rotulo} [{p}]: a jornada `{jornada}` não tem a tag `{p}`")
                resumo[p]["coberto"] += 1
            elif situacao == "nao-coberto":
                motivo = celula.get("motivo")
                if motivo not in MOTIVOS:
                    erros.append(f"{rotulo} [{p}]: motivo `{motivo}` fora da lista fechada")
                if not (celula.get("nota") or "").strip():
                    erros.append(f"{rotulo} [{p}]: `nao-coberto` sem nota")
                resumo[p]["fora" if motivo == "plataforma" else "nao-coberto"] += 1
            else:
                (erros if estrito else avisos).append(f"{rotulo} [{p}]: a cobrir" + (f" pela jornada `{celula['jornada']}`" if celula.get("jornada") else ""))
                resumo[p]["a-cobrir"] += 1
    for rf, titulo in atuais:
        if (rf, titulo) not in vistas:
            erros.append(f"{modulo}: {rf} · {titulo}: cenário sem linha na matriz (rode `gerar {modulo}`)")
    return erros, avisos, resumo


def percentual(r: dict) -> str:
    alcancaveis = r["coberto"] + r["nao-coberto"] + r["a-cobrir"]
    return "—" if not alcancaveis else f"{100 * r['coberto'] / alcancaveis:.1f}% ({r['coberto']}/{alcancaveis})"


def cmd_gerar(a: argparse.Namespace) -> int:
    modulo = resolver(a.modulo)
    dados = ler(modulo) or {"modulo": modulo, "plataformas": list(PLATAFORMAS), "motivos": list(MOTIVOS), "linhas": []}
    existentes = {(linha["rf"], linha["cenario"]): linha for linha in dados["linhas"]}
    novas = 0
    linhas = []
    for rf, titulo in cenarios(modulo):
        linha = existentes.pop((rf, titulo), None)
        if linha is None:
            linha = {"rf": rf, "cenario": titulo}
            novas += 1
        for p in PLATAFORMAS:
            linha.setdefault(p, {"situacao": "a-cobrir"})
        linhas.append(linha)
    # Linhas de cenários que sumiram ficam no fim, para o `verificar` apontar e alguém decidir.
    linhas.extend(existentes.values())
    dados.update({"modulo": modulo, "atualizado": date.today().isoformat(), "plataformas": list(PLATAFORMAS), "motivos": list(MOTIVOS), "linhas": linhas})
    caminho(modulo).write_text(json.dumps(dados, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{caminho(modulo).relative_to(RAIZ)}: {len(linhas)} linha(s), {novas} nova(s), {len(existentes)} órfã(s)")
    return 0


def alvo(nome: str | None) -> list[str]:
    if nome in (None, "todos"):
        return [m for m in modulos() if caminho(m).exists()]
    return [resolver(nome)]


def cmd_verificar(a: argparse.Namespace) -> int:
    total = 0
    for modulo in alvo(a.modulo):
        erros, avisos, resumo = conferir(modulo, a.estrito)
        for e in erros:
            print(f"ERRO: {e}")
        if avisos:
            print(f"aviso: {modulo}: {len(avisos)} célula(s) a cobrir (jornadas ainda não escritas)")
        if resumo:
            print(f"{modulo}: " + "; ".join(f"{p} {percentual(resumo[p])}" for p in PLATAFORMAS))
        total += len(erros)
    print(f"{total} erro(s).")
    return 1 if total else 0


def cmd_resumo(a: argparse.Namespace) -> int:
    for modulo in alvo(a.modulo):
        _, _, resumo = conferir(modulo, False)
        print(f"## {modulo}\n\n| Plataforma | Cobertura E2E | Cobertos | Não cobertos | A cobrir | Fora (plataforma) |\n|---|---|---|---|---|---|")
        for p in PLATAFORMAS:
            r = resumo[p]
            print(f"| {p} | {percentual(r)} | {r['coberto']} | {r['nao-coberto']} | {r['a-cobrir']} | {r['fora']} |")
        print()
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="cmd", required=True)
    g = sub.add_parser("gerar")
    g.add_argument("modulo")
    g.set_defaults(func=cmd_gerar)
    v = sub.add_parser("verificar")
    v.add_argument("modulo", nargs="?")
    v.add_argument("--estrito", action="store_true")
    v.set_defaults(func=cmd_verificar)
    r = sub.add_parser("resumo")
    r.add_argument("modulo", nargs="?")
    r.set_defaults(func=cmd_resumo)
    a = parser.parse_args()
    return a.func(a)


if __name__ == "__main__":
    sys.exit(main())
