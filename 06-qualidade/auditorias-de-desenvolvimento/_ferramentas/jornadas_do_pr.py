#!/usr/bin/env python3
"""Escolhe as jornadas do Maestro que um PR precisa rodar, pelo que ele muda (DEC-2020).

Entram, por plataforma:

- **RF**: as jornadas que a matriz (`cobertura-e2e.json`) liga aos RFs que o PR toca, quando ele muda o app da plataforma;
- **código comum**: a `01/01-primeiro-acesso`, quando ele muda o app fora dos módulos de cliente (DEC-2380);
- **jornada**: a que o próprio PR escreve ou muda;
- **peça**: para cada subflow ou script que ele muda, a jornada mais curta que passa por ele, se nenhuma das escolhidas já
  passa. Uma prova que a peça funciona; as outras jornadas que a usam ficam para a rodada completa.

Mudança que a plataforma não executa (comentário, bloco `when: platform` ou etiqueta da outra) não conta nela.

O portão de código (`auditoria_dev.py gate`) cobra essas jornadas, e não a suíte inteira. A suíte inteira roda na
`main` quando o responsável a dispara, ao fechar cada módulo (DEC-2021): `codigo/e2e-mobile/scripts/rodada-completa.sh` chama
`--completa and|ios`, com `--modulo` para um só, e escreve o resumo com cada jornada que falhou.

Uso (a partir da raiz do repositório; só biblioteca padrão):

    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/jornadas_do_pr.py [--base origin/main] [--rfs RF-...] [--json]
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/jornadas_do_pr.py --completa and|ios [--modulo 02]

Os minutos são estimativa pelo número de passos: 1,5 s por passo nos dois apps, a média das suítes medidas em 2026-12-25.
"""
from __future__ import annotations

import argparse
import functools
import json
import os
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # o -I tira a pasta do script do caminho
import auditoria_dev as ad  # noqa: E402
import cobertura_e2e as cob  # noqa: E402

COMPONENTE = {"and": "app-android", "ios": "app-ios"}
SISTEMA = {"and": "android", "ios": "ios"}
SEGUNDOS_POR_PASSO = 1.5
REFERENCIA = re.compile(r"^\s*(?:-\s+)?(?:runFlow|runScript|file):\s*[\"']?([^\s\"']+\.(?:ya?ml|js))")
# Peças que as jornadas não citam: o que as executa, e quem depende de cada uma.
DE_TODAS = ("config.yaml", "scripts/rodar.sh")
DO_CONVITE = "scripts/link-do-convite.sh"
# A jornada que só vale num aparelho preparado diz o preparo numa tag, `preparo-<nome>`: o `scripts/<nome>.mjs`, que ajusta o
# aparelho, roda a jornada e devolve os ajustes. O `auditoria_dev.py testes` a roda por ele, à parte das outras.
PREPARO = re.compile(r"^\s*-\s*preparo-([\w-]+)\s*$", re.M)
# O arquivo de mídia que não fica no repositório: `media/gerado/<nome>.<tipo>` sai de `scripts/<nome>.mjs`, que o rodar.sh chama.
GERADO = re.compile(r"^\s*-\s+[\"']?(\S*media/gerado/([\w-]+)\.\w+)")


def preparo_da_jornada(arquivo: Path) -> str:
    """O script (relativo a `e2e`) que prepara o aparelho para a jornada, ou ""."""
    m = PREPARO.search(arquivo.read_text(encoding="utf-8").split("\n---", 1)[0])
    return f"scripts/{m[1]}.mjs" if m else ""


def _recuo(linha: str) -> int:
    return len(linha) - len(linha.lstrip())


def linhas_da_plataforma(texto: str, plat: str) -> list[str]:
    """As linhas do fluxo que valem na plataforma: sai o bloco `runFlow` cujo `when` pede a outra.

    O bloco que só pede a própria plataforma executa os seus `commands` como se estivessem fora dele: valem só eles, no recuo
    de quem os chama. Assim, separar um trecho por plataforma não conta como mudança na que continua igual.
    """
    linhas = [l for l in texto.splitlines() if l.strip() and not l.lstrip().startswith("#")]
    out, i = [], 0
    while i < len(linhas):
        if re.match(r"\s*- runFlow:\s*$", linhas[i]):
            fim = i + 1
            while fim < len(linhas) and _recuo(linhas[fim]) > _recuo(linhas[i]):
                fim += 1
            bloco = linhas[i + 1:fim]
            filho = min((_recuo(l) for l in bloco), default=0)
            pede, no_when = "", False
            for l in bloco:
                if _recuo(l) == filho:
                    no_when = l.strip() == "when:"
                elif no_when and (m := re.match(r"\s*platform:\s*[\"']?(\w+)", l)):
                    pede = m[1].lower()
            if pede and pede != SISTEMA[plat]:
                i = fim
                continue
            chaves = [l.strip() for l in bloco if _recuo(l) == filho]
            condicoes = bloco[1:next((n for n, l in enumerate(bloco) if l.strip() == "commands:"), 1)]
            if pede and chaves == ["when:", "commands:"] and len(condicoes) == 1 and len(bloco) > 3:
                passos = bloco[3:]
                sobra = _recuo(passos[0]) - _recuo(linhas[i])
                linhas[i:fim] = [l[sobra:] for l in passos]
                continue
        out.append(linhas[i])
        i += 1
    return out


@functools.lru_cache(maxsize=None)
def percurso(arquivo: Path, plat: str) -> tuple[frozenset[Path], int]:
    """(arquivos por que o fluxo passa na plataforma, com ele; passos que ele dá, com os dos subflows a cada chamada)."""
    if not arquivo.is_file():
        return frozenset(), 0
    if arquivo.suffix == ".js":
        return frozenset({arquivo}), 0
    arquivos, passos, no_corpo = {arquivo}, 0, False
    for l in linhas_da_plataforma(arquivo.read_text(encoding="utf-8"), plat):
        if l.startswith("---"):
            no_corpo = True
        elif m := REFERENCIA.match(l):
            dele, n = percurso((arquivo.parent / m[1]).resolve(), plat)
            arquivos |= dele
            passos += n
        elif m := GERADO.match(l):
            script = (arquivo.parent / m[1]).resolve().parents[2] / f"scripts/{m[2]}.mjs"
            if not script.is_file():
                sys.exit(f"{arquivo.name} usa {m[1]}, e falta scripts/{script.name}, que monta o arquivo.")
            arquivos.add(script)
        elif not no_corpo and PREPARO.match(l):
            arquivos.add(arquivo.parents[2] / preparo_da_jornada(arquivo))   # flows/<módulo>/<jornada>.yaml
        elif no_corpo and l.lstrip().startswith("- ") and "runFlow:" not in l:
            passos += 1
    return frozenset(arquivos), passos


def jornadas(e2e: Path, plat: str) -> dict[tuple[str, str], Path]:
    """(módulo, jornada) → arquivo, das que têm a tag da plataforma. Os fluxos antigos, sem número na pasta, ficam de fora."""
    return {(p.parent.name, p.stem): p for p in sorted((e2e / "flows").glob("[0-9][0-9]-*/*.yaml")) if cob.plataformas_da_jornada(p, plat)}


def _usa_link(arquivos: frozenset[Path]) -> bool:
    return any("openLink" in a.read_text(encoding="utf-8") for a in arquivos if a.suffix not in (".js", ".mjs"))


def pecas_implicitas(arquivos: frozenset[Path], plat: str) -> tuple[str, ...]:
    """As peças (relativas a `e2e`) de que uma jornada depende sem as citar, pelos arquivos por que ela passa."""
    return (*DE_TODAS, *((DO_CONVITE,) if plat == "and" and _usa_link(arquivos) else ()))


def escolher(e2e: Path, plat: str, alterados: set[str], tocados: set[str], matriz: list[dict], muda_app: bool,
             muda_comum: bool = False) -> tuple[dict, list[str]]:
    """({(módulo, jornada): motivos}, RFs tocados sem jornada na plataforma).

    `alterados`: caminhos relativos a `e2e`. `matriz`: linhas de todos os módulos, com `modulo`. `muda_app`: o PR muda o
    código do app da plataforma; sem isso, o RF tocado não pede jornada nela. `muda_comum`: ele muda o código comum do app,
    e isso pede a jornada do primeiro acesso (DEC-2380).
    """
    todas = jornadas(e2e, plat)
    escolhidas: dict[tuple[str, str], list[str]] = {}
    sem_jornada = []
    for rf in sorted(tocados) if muda_app else []:
        linhas = [l for l in matriz if l["rf"] == rf and l["plataforma"] == plat]
        dele = {(l["modulo"], l.get("jornada")) for l in linhas if l["situacao"] == "coberto"} & set(todas)
        for j in sorted(dele):
            escolhidas.setdefault(j, []).append(rf)
        if linhas and not dele:
            sem_jornada.append(rf)
    if muda_comum and ad.PRIMEIRO_ACESSO in todas:
        escolhidas.setdefault(ad.PRIMEIRO_ACESSO, []).append("o código comum do app mudou")
    for j, arq in todas.items():
        if str(arq.relative_to(e2e)) in alterados:
            escolhidas.setdefault(j, []).append("a jornada mudou")

    raiz = e2e.resolve()
    passa = {j: percurso(arq.resolve(), plat) for j, arq in todas.items()}
    usam: dict[str, set] = {}
    for f in sorted(alterados):
        if f in DE_TODAS or f == DO_CONVITE:
            usam[f] = {j for j, (arqs, _) in passa.items() if f in pecas_implicitas(arqs, plat)}
        elif f.startswith(("subflows/", "scripts/")):
            usam[f] = {j for j, (arqs, _) in passa.items() if raiz / f in arqs}
    faltam = {f for f, js in usam.items() if js and not js & set(escolhidas)}
    while faltam:
        # A que cobre mais peças por passo; no empate, o nome, para a lista não variar.
        melhor = max(sorted(passa), key=lambda j: sum(j in usam[f] for f in faltam) / max(passa[j][1], 1))
        dela = sorted(f for f in faltam if melhor in usam[f])
        escolhidas[melhor] = [f"passa por `{f}`" for f in dela]
        faltam -= set(dela)
    return dict(sorted(escolhidas.items())), sem_jornada


def minutos(e2e: Path, plat: str, js) -> int:
    todas = jornadas(e2e, plat)
    return round(sum(percurso(todas[j].resolve(), plat)[1] for j in js) * SEGUNDOS_POR_PASSO / 60)


def matriz_completa() -> list[dict]:
    return [{**l, "modulo": m} for m in cob.modulos() for l in (cob.ler(m) or {}).get("linhas", [])]


def resumo_da_rodada(plat: str, por_modulo: dict[str, dict[str, str]], sha: str, quando: str) -> tuple[str, bool]:
    """(o resumo em Markdown, se tudo passou). `por_modulo`: módulo → jornada → `passou`, `falhou`, `pulou` ou `sem resultado`."""
    ruins = [(m, j, st) for m, js in por_modulo.items() for j, st in js.items() if st != "passou"]
    total = sum(len(js) for js in por_modulo.values())
    linhas = [f"# Rodada completa, {ad.ROTULO_PLAT[plat]}: {total - len(ruins)} de {total} jornadas passaram", "",
              f"`main` em `{sha}`, {quando}.", ""]
    if ruins:
        linhas += ["| Jornada | Resultado |", "|---|---|", *(f"| `{m}/{j}` | {st} |" for m, j, st in ruins), "",
                   "O coordenador dá cada falha a uma thread: a do PR que mexeu no fluxo desde a última rodada que passou ou, "
                   "sem um PR claro, a de E2E."]
    return "\n".join(linhas).rstrip() + "\n", not ruins


def rodar_completa(plat: str, modulo: str | None) -> int:
    e2e = Path(ad.R, ad.JORNADAS_MOBILE)
    por_modulo: dict[str, dict[str, str]] = {}
    mods = sorted({m for m, _ in jornadas(e2e, plat)})
    if modulo:
        mods = [m for m in mods if m == ad.rr.resolver_modulo(modulo)]
        if not mods:
            sys.exit(f"O módulo {modulo} não tem jornada em {ad.ROTULO_PLAT[plat]}.")
    for mod in mods:
        for s in ad.config(mod)["suites"]:
            if ad.roda_jornadas(mod, s) != plat:
                continue
            # Um módulo que falha não para os outros: o resumo sai com o que cada um deixou.
            # O resultado de antes sai já: a suíte pulada (ex.: sem o Maestro no PATH) não pode aparecer como passada nesta rodada.
            Path(ad.arquivo_da_suite(mod, s)).unlink(missing_ok=True)
            subprocess.run([sys.executable, "-I", ad.__file__, "testes", mod, "--executar", "--componentes", f"{s['componente']}/{s['nome']}"],
                           cwd=ad.R)
            casos = {c["nome"]: c["status"] for c in ad.casos_junit(ad.arquivo_da_suite(mod, s))}
            por_modulo[mod] = {j: casos.get(titulo, "sem resultado") for j, titulo in ad.jornadas_da_suite(mod, s).items()}
    texto, passou = resumo_da_rodada(plat, por_modulo, ad.sha_atual(), ad.agora())
    destino = Path(ad.R, ad.PASTA, ad.LOCAL, f"rodada-completa-{plat}.md")
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(texto, encoding="utf-8")
    print(f"\n{texto}\nResumo em {destino}")
    return 0 if passou else 1


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--base", default="origin/main", help="ref de comparação (padrão origin/main)")
    ap.add_argument("--rfs", help="RFs que o PR muda e o código não cita (somam aos achados)")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--completa", choices=tuple(COMPONENTE), help="roda todas as jornadas da plataforma, em vez de listar as do PR")
    ap.add_argument("--modulo", help="com --completa, só este módulo (ex.: 02)")
    a = ap.parse_args()
    if a.modulo and not a.completa:
        ap.error("--modulo pede --completa")
    ad.R = ad.raiz()
    ad.carregar_modulos()
    if a.completa:
        return rodar_completa(a.completa, a.modulo)
    base = ad.git("merge-base", a.base, "HEAD").strip()
    if not base:
        sys.exit(f"O git não acha {a.base}: rode `git fetch origin main`.")
    alterados, _, citados = ad.mudancas_do_pr(base)
    mapa = ad.mapa_de_capacidades()
    tocados = (citados & set(mapa)) | ad.rfs_pedidos(a.rfs, mapa)
    e2e, matriz = Path(ad.R, ad.JORNADAS_MOBILE), matriz_completa()
    saida = {}
    for plat, comp in COMPONENTE.items():
        muda_app = any(ad.na_pasta(f, ad.RAIZ_COMP[comp]) for f in alterados)
        js, sem = escolher(e2e, plat, ad.jornadas_alteradas(alterados, base, plat), tocados, matriz, muda_app, ad.muda_codigo_comum(alterados, plat))
        saida[plat] = {"jornadas": [{"modulo": m, "jornada": j, "motivos": mot} for (m, j), mot in js.items()],
                       "rfs_sem_jornada": sem, "minutos": minutos(e2e, plat, js), "minutos_de_todas": minutos(e2e, plat, jornadas(e2e, plat))}
    if a.json:
        print(json.dumps({"rfs_tocados": sorted(tocados), **saida}, ensure_ascii=False, indent=2))
        return 0
    print(f"RFs que o PR toca: {', '.join(sorted(tocados)) or 'nenhum'}")
    for plat, comp in COMPONENTE.items():
        d = saida[plat]
        print(f"\n{ad.ROTULO_PLAT[plat]}: {len(d['jornadas'])} jornada(s), cerca de {d['minutos']} min (todas: {d['minutos_de_todas']} min)")
        por_mod: dict[str, list[str]] = {}
        for x in d["jornadas"]:
            print(f"  {x['modulo']}/{x['jornada']} — {'; '.join(x['motivos'])}")
            por_mod.setdefault(x["modulo"], []).append(x["jornada"])
        if d["rfs_sem_jornada"]:
            print(f"  sem jornada na matriz: {', '.join(d['rfs_sem_jornada'])}")
        for mod, js in por_mod.items():
            print(f"  $ python3 -I {os.path.relpath(ad.__file__, ad.R)} testes {mod} --executar --componentes {comp} --jornadas {','.join(js)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
