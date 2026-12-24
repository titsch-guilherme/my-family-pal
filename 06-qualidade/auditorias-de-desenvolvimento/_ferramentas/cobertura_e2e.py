#!/usr/bin/env python3
"""Matriz de cobertura E2E por RF, cenário e plataforma (ADR-0066, decisão 7; RNF-MANUT-016).

Cada módulo tem `06-qualidade/auditorias-de-desenvolvimento/<modulo>/cobertura-e2e.json`: uma linha por
célula E2E da tabela **Casos de teste** de cada RF do módulo (caso × plataforma escrita na coluna E2E), no formato
que a auditoria de desenvolvimento lê (DEC-263): `rf`, `cenario` (o ID do caso, `C01`), `titulo` (o título do caso,
para leitura e para acusar quando a tabela muda), `plataforma` (`and`, `ios`, `web`) e `situacao`:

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
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[3]
PASTA_RF = RAIZ / "01-requisitos-funcionais"
PASTA_AUD = RAIZ / "06-qualidade" / "auditorias-de-desenvolvimento"
PLATAFORMAS = ("and", "ios", "web", "mcp-mem")   # `mcp-mem`: cliente MCP de teste, sem app (ADR-0085)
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
# A landing e o backoffice rodam no navegador: a auditoria lê `land` e `admin` como `web`, e uma linha `web` cobre todas.
ABREV = {"land": "web", "admin": "web"}
SITUACOES = ("coberto", "nao-coberto", "a-cobrir")
RE_RF = re.compile(r"^### (RF-[A-Z]+-[A-Z]+-\d{3})\b")
RE_CASO = re.compile(r"^\**`?([CT]\d{2})`?\**\s*[—–:-]?\s*(.*)$")


def modulos() -> list[str]:
    return sorted(p.name for p in PASTA_RF.iterdir() if p.is_dir() and re.match(r"\d\d-", p.name) and (p / "capacidades").is_dir())


def resolver(nome: str) -> str:
    """Aceita `01` ou o nome inteiro da pasta do módulo."""
    achados = [m for m in modulos() if m == nome or m.split("-")[0] == nome]
    if len(achados) != 1:
        sys.exit(f"Módulo `{nome}` não encontrado em 01-requisitos-funcionais.")
    return achados[0]


def celulas(linha: str) -> list[str]:
    return [c.strip() for c in linha.strip().strip("|").split("|")]


def cenarios(modulo: str) -> list[tuple[str, str, str, tuple[str, ...]]]:
    """(RF, caso, título, plataformas) de cada caso com camada E2E na tabela **Casos de teste** do RF (DEC-263).

    Só entram as plataformas escritas na coluna E2E (`and`, `ios`, `web`, `mcp-mem`; `land` e `admin` contam como `web`); caso sem E2E não tem linha na matriz.
    """
    saida: list[tuple[str, str, str, tuple[str, ...]]] = []
    for historia in sorted((PASTA_RF / modulo / "capacidades").glob("*/historias-de-usuario/README.md")):
        rf, coluna = None, None
        for linha in historia.read_text(encoding="utf-8").splitlines():
            if m := RE_RF.match(linha):
                rf, coluna = m.group(1), None
            elif rf and linha.startswith("|"):
                cel = celulas(linha)
                if cel and cel[0].lower() == "caso de teste":
                    coluna = next((k for k, c in enumerate(cel) if c.upper() == "E2E"), None)
                elif coluna is not None and (m := RE_CASO.match(cel[0])) and coluna < len(cel):
                    escritas = {ABREV.get(x, x) for x in re.split(r"[,;\s]+", cel[coluna].replace("`", "").lower())}
                    plats = tuple(p for p in PLATAFORMAS if p in escritas)
                    if plats:
                        saida.append((rf, m.group(1), m.group(2).strip(), plats))
            elif coluna is not None and linha.strip() and not linha.startswith("|"):
                coluna = None
    return saida


def caminho(modulo: str) -> Path:
    return PASTA_AUD / modulo / "cobertura-e2e.json"


def ler(modulo: str) -> dict | None:
    p = caminho(modulo)
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else None


def arquivo_da_jornada(modulo: str, plataforma: str, jornada: str) -> Path:
    if plataforma == "web":
        return RAIZ / "codigo" / "e2e-web" / "journeys" / modulo / f"{jornada}.spec.mjs"
    if plataforma == "mcp-mem":
        return RAIZ / "codigo" / "e2e-channels" / "journeys" / modulo / f"{jornada}.spec.mjs"
    return RAIZ / "codigo" / "e2e-mobile" / "flows" / modulo / f"{jornada}.yaml"


def plataformas_da_jornada(arquivo: Path, plataforma: str) -> bool:
    """No mobile a jornada diz nas tags em que plataforma roda; no web e no MCP, o arquivo basta."""
    if plataforma in ("web", "mcp-mem"):
        return True
    return bool(re.search(rf"^\s*-\s*{plataforma}\s*$", arquivo.read_text(encoding="utf-8").split("\n---", 1)[0], re.M))


def nomes_da_jornada(arquivo: Path) -> list[str]:
    """Os nomes com que a jornada aparece no JUnit: `name:` do fluxo do Maestro ou título de cada `test(` do Playwright."""
    texto = arquivo.read_text(encoding="utf-8")
    return [n.strip().strip("'\"") for n in re.findall(r"^name:\s*(.+)$", texto, re.M)] \
        + [n for _, n in re.findall(r"\btest\(\s*(['\"`])(.+?)\1", texto, re.S)]


def cita_rf(arquivo: Path, rf: str) -> bool:
    """O RF precisa estar no nome da jornada."""
    return any(f"[{rf}]" in n for n in nomes_da_jornada(arquivo))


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
    titulos = {(rf, codigo): titulo for rf, codigo, titulo, _ in atuais}
    esperadas = {(rf, codigo, p) for rf, codigo, _, plats in atuais for p in plats}
    for linha in linhas:
        rf, codigo, p = linha.get("rf"), linha.get("cenario"), linha.get("plataforma")
        chave = (rf, codigo, p)
        rotulo = f"{modulo}: {rf} {codigo} [{p}]"
        if chave in vistas:
            erros.append(f"{rotulo}: linha repetida")
        vistas.add(chave)
        if p not in PLATAFORMAS:
            erros.append(f"{rotulo}: plataforma fora de {', '.join(PLATAFORMAS)}")
            continue
        if chave not in esperadas:
            erros.append(f"{rotulo}: linha órfã (a tabela de casos de teste do RF não tem E2E para este caso e plataforma)")
            continue
        if linha.get("titulo") != titulos[(rf, codigo)]:
            erros.append(f"{rotulo}: o caso {codigo} da tabela agora é \"{titulos[(rf, codigo)]}\", e a linha diz \"{linha.get('titulo')}\" (a ordem mudou: confira a linha)")
            continue
        situacao = linha.get("situacao")
        if situacao not in SITUACOES:
            erros.append(f"{rotulo}: situação ausente ou inválida")
        elif situacao == "coberto":
            jornada = linha.get("jornada") or ""
            arquivo = arquivo_da_jornada(modulo, p, jornada)
            if not jornada or not arquivo.exists():
                erros.append(f"{rotulo}: jornada `{jornada}` não existe ({arquivo.relative_to(RAIZ)})")
            elif not cita_rf(arquivo, rf):
                erros.append(f"{rotulo}: a jornada `{jornada}` não cita [{rf}] no nome")
            elif not plataformas_da_jornada(arquivo, p):
                erros.append(f"{rotulo}: a jornada `{jornada}` não tem a tag `{p}`")
            resumo[p]["coberto"] += 1
        elif situacao == "nao-coberto":
            motivo = linha.get("motivo")
            if motivo not in MOTIVOS:
                erros.append(f"{rotulo}: motivo `{motivo}` fora da lista fechada")
            if not (linha.get("nota") or "").strip():
                erros.append(f"{rotulo}: `nao-coberto` sem nota")
            resumo[p]["fora" if motivo == "plataforma" else "nao-coberto"] += 1
        else:
            (erros if estrito else avisos).append(f"{rotulo}: a cobrir" + (f" pela jornada `{linha['jornada']}`" if linha.get("jornada") else ""))
            resumo[p]["a-cobrir"] += 1
    for rf, codigo, titulo, plats in atuais:
        for p in plats:
            if (rf, codigo, p) not in vistas:
                erros.append(f"{modulo}: {rf} {codigo} [{p}] · {titulo}: caso E2E sem linha na matriz (rode `gerar {modulo}`)")
    return erros, avisos, resumo


def percentual(r: dict) -> str:
    alcancaveis = r["coberto"] + r["nao-coberto"] + r["a-cobrir"]
    return "—" if not alcancaveis else f"{100 * r['coberto'] / alcancaveis:.1f}% ({r['coberto']}/{alcancaveis})"


def cmd_gerar(a: argparse.Namespace) -> int:
    modulo = resolver(a.modulo)
    dados = ler(modulo) or {"modulo": modulo, "plataformas": list(PLATAFORMAS), "motivos": list(MOTIVOS), "linhas": []}
    existentes = {(linha["rf"], linha["cenario"], linha["plataforma"]): linha for linha in dados["linhas"]}
    novas = 0
    linhas = []
    for rf, codigo, titulo, plats in cenarios(modulo):
        for p in plats:
            linha = existentes.pop((rf, codigo, p), None)
            if linha is None:
                linha = {"rf": rf, "cenario": codigo, "titulo": titulo, "plataforma": p, "situacao": "a-cobrir"}
                novas += 1
            linhas.append(linha)
    # Linhas de cenários que sumiram ficam no fim, para o `verificar` apontar e alguém decidir.
    linhas.extend(existentes.values())
    dados.pop("atualizado", None)   # a branch from before DEC-1360 may still carry the date
    dados.update({"modulo": modulo, "plataformas": list(PLATAFORMAS), "motivos": list(MOTIVOS), "linhas": linhas})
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
