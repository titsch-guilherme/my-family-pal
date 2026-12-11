#!/usr/bin/env python3
"""Checks a branch after merging its base (skill /merge-seguro, AGENTS.md section 7, rule 17).

Only the standard library. Run from the repository root:

    python3 -I 07-devops/ci-cd/_ferramentas/verificar_merge.py todos --base origin/<base-branch>
    python3 -I 07-devops/ci-cd/_ferramentas/verificar_merge.py marcadores [--staged]
    python3 -I 07-devops/ci-cd/_ferramentas/verificar_merge.py aprovacoes --base <ref>
    python3 -I 07-devops/ci-cd/_ferramentas/verificar_merge.py contem --base <ref>
    python3 -I 07-devops/ci-cd/_ferramentas/verificar_merge.py gerados --base <ref>

Exit code 1 when an error is found (conflict markers, a lost approval, base not
contained), 0 otherwise. "gerados" only lists generated files that differ from
the base and the command that regenerates each of them.
"""
from __future__ import annotations

import argparse
import fnmatch
import json
import re
import subprocess
import sys

START = re.compile(r"^<{7}( |$)")
END = re.compile(r"^>{7}( |$)")

# Generated files and the tool that owns them. Never resolve these as text:
# take the base version and regenerate.
GENERATED = [
    ("10-revisoes-de-requisitos/*/estado.json",
     "take the base version, then re-run `revisao_requisitos.py registrar <modulo> <decisoes.json>` for each round the branch registered (no --propagar)"),
    ("10-revisoes-de-requisitos/*/README.md", "python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py auditar <modulo>"),
    ("10-revisoes-de-requisitos/*/auditorias/*", "python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py auditar <modulo>"),
    ("11-especificacoes/*/README.md", "python3 -I 11-especificacoes/_ferramentas/especificacao.py gerar <modulo>"),
    ("11-especificacoes/*/_por-componente/*", "python3 -I 11-especificacoes/_ferramentas/especificacao.py gerar <modulo>"),
    ("06-qualidade/validacoes/*/README.md", "python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py indice <modulo> --matriz"),
    ("06-qualidade/rastreabilidade/README.md", "python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py indice <modulo> --matriz"),
    ("06-qualidade/auditorias-de-desenvolvimento/*/aderencia-design.json", "node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/comparar-design.cjs <modulo>"),
    ("06-qualidade/auditorias-de-desenvolvimento/*/capturas.json", "python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py importar-capturas <modulo>"),
    ("06-qualidade/auditorias-de-desenvolvimento/*/*.html", "python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py auditar <modulo>"),
    ("06-qualidade/auditorias-de-desenvolvimento/*/historico.json", "python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py auditar <modulo>"),
    ("*texts.generated.*", "python3 -I 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py gerar && ... verificar"),
    ("codigo/apps/app-android/*/res/values*/strings*.xml", "python3 -I 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py gerar"),
    ("codigo/apps/app-ios/*/Localizable.xcstrings", "python3 -I 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py gerar"),
]


def git(*args: str, check: bool = True) -> str:
    r = subprocess.run(["git", *args], capture_output=True, text=True)
    if check and r.returncode != 0:
        sys.exit(f"git {' '.join(args)}: {r.stderr.strip()}")
    return r.stdout


def text_files(staged: bool) -> list[str]:
    if staged:
        out = git("diff", "--cached", "--name-only", "--diff-filter=ACMR")
    else:
        out = git("ls-files")
    return [f for f in out.splitlines() if f]


def cmd_marcadores(a) -> int:
    found = []
    for f in text_files(a.staged):
        try:
            content = git("show", f":{f}") if a.staged else open(f, encoding="utf-8").read()
        except (UnicodeDecodeError, FileNotFoundError, IsADirectoryError):
            continue
        lines = content.splitlines()
        starts = [i + 1 for i, line in enumerate(lines) if START.match(line)]
        ends = [i + 1 for i, line in enumerate(lines) if END.match(line)]
        if starts and ends:
            found.append((f, starts[0]))
    for f, line in found:
        print(f"ERROR conflict marker: {f}:{line}")
    if not found:
        print("ok    no conflict markers")
    return 1 if found else 0


def load_json_at(ref: str, path: str) -> dict | None:
    r = subprocess.run(["git", "show", f"{ref}:{path}"], capture_output=True, text=True)
    if r.returncode != 0:
        return None
    try:
        return json.loads(r.stdout)
    except json.JSONDecodeError:
        return None


def cmd_aprovacoes(a) -> int:
    """Every approval present in the base must still be in HEAD, unless HEAD's history explains it."""
    paths = [p for p in git("ls-tree", "-r", "--name-only", a.base, "10-revisoes-de-requisitos").splitlines()
             if p.endswith("/estado.json")]
    errors = 0
    for p in paths:
        base = load_json_at(a.base, p) or {}
        try:
            head = json.load(open(p, encoding="utf-8"))
        except FileNotFoundError:
            print(f"ERROR {p}: exists in the base and was removed")
            errors += 1
            continue
        except json.JSONDecodeError as e:
            print(f"ERROR {p}: invalid JSON ({e}); take the base version and regenerate")
            errors += 1
            continue
        for key, item in (base.get("itens") or {}).items():
            if item.get("decisao") != "aprovado":
                continue
            h = (head.get("itens") or {}).get(key)
            if h is None:
                print(f"ERROR {p}: {key} approved in the base ({item.get('rodada')}) is missing")
                errors += 1
                continue
            if h.get("decisao") == "aprovado":
                continue
            later = [x for x in h.get("historico", []) if x.get("decisao") in ("rejeitado", "invalidado")
                     and (x.get("data", "") >= item.get("data", ""))]
            if not later:
                print(f"ERROR {p}: {key} approved in the base ({item.get('rodada')}) lost its approval without a later decision in the history")
                errors += 1
    if not errors:
        print(f"ok    no approval of {a.base} was lost ({len(paths)} estado.json)")
    return 1 if errors else 0


def cmd_contem(a) -> int:
    r = subprocess.run(["git", "merge-base", "--is-ancestor", a.base, "HEAD"])
    if r.returncode == 0:
        print(f"ok    {a.base} is contained in HEAD")
        return 0
    behind = git("rev-list", "--count", f"HEAD..{a.base}").strip()
    print(f"ERROR {a.base} is not contained in HEAD ({behind} commit(s) missing): merge it first")
    return 1


def cmd_gerados(a) -> int:
    changed = [f for f in git("diff", "--name-only", f"{a.base}...HEAD").splitlines() if f]
    hits: dict[str, list[str]] = {}
    for f in changed:
        for pattern, how in GENERATED:
            if fnmatch.fnmatch(f, pattern):
                hits.setdefault(how, []).append(f)
                break
    if not hits:
        print("ok    no generated file differs from the base")
        return 0
    print("info  generated files changed on this branch; after merging the base, regenerate instead of editing:")
    for how, files in hits.items():
        print(f"      {how}")
        for f in files[:8]:
            print(f"        - {f}")
        if len(files) > 8:
            print(f"        - … and {len(files) - 8} more")
    return 0


def cmd_todos(a) -> int:
    a.staged = False
    rc = 0
    for f in (cmd_contem, cmd_marcadores, cmd_aprovacoes, cmd_gerados):
        rc |= f(a)
    return rc


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("marcadores", help="conflict markers in tracked (or staged) files")
    s.add_argument("--staged", action="store_true")
    s.set_defaults(f=cmd_marcadores)
    for name, fn, help_ in (("aprovacoes", cmd_aprovacoes, "approvals of the base kept in every estado.json"),
                            ("contem", cmd_contem, "the base is an ancestor of HEAD"),
                            ("gerados", cmd_gerados, "generated files changed since the base, with the regenerating command"),
                            ("todos", cmd_todos, "all checks")):
        s = sub.add_parser(name, help=help_)
        s.add_argument("--base", required=True, help="the base branch, e.g. origin/main")
        s.set_defaults(f=fn)
    a = ap.parse_args()
    sys.exit(a.f(a))


if __name__ == "__main__":
    main()
