#!/usr/bin/env python3
"""Generates the repository's indexes, which are not versioned (DEC-1360).

They are derived from the records, so two pull requests that touched different records used to conflict in them.
Every clone and worktree generates its own. Only the standard library. Run from the repository root:

    python3 -I 07-devops/ci-cd/_ferramentas/gerar_indices.py              generate all of them
    python3 -I 07-devops/ci-cd/_ferramentas/gerar_indices.py --verificar  fail if one of them is tracked by git (ci-docs)

The SessionStart hook of .claude/settings.json runs the first form in the background.
"""
from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]

# Same patterns as .gitignore, as git pathspecs.
INDEXES = [
    ":(glob)08-governanca/decisoes-vigentes.md",
    ":(glob)09-memoria-multi-sessao/indice-de-logs.md",
    ":(glob)06-qualidade/validacoes/[0-9][0-9]-*/README.md",
    ":(glob)10-revisoes-de-requisitos/[0-9][0-9]-*/README.md",
    ":(glob)11-especificacoes/[0-9][0-9]-*/README.md",
    ":(glob)11-especificacoes/[0-9][0-9]-*/_por-componente/**",
]
GENERATORS = [
    ["08-governanca/atas-e-decisoes/decisoes.py", "indice"],
    ["07-devops/ci-cd/_ferramentas/indice_de_logs.py"],
    ["06-qualidade/validacoes/_ferramentas/validacao.py", "indice", "todos"],
    ["10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py", "indice", "todos"],
    ["11-especificacoes/_ferramentas/especificacao.py", "indices"],
]


def tracked(root: Path = ROOT) -> list[str]:
    out = subprocess.run(["git", "ls-files", "-z", "--", *INDEXES], capture_output=True, text=True, cwd=root, check=True).stdout
    return sorted({f for f in out.split("\0") if f})


def verify() -> int:
    files = tracked()
    for f in files:
        print(f"ERROR {f}: generated index tracked by git; run `git rm --cached` on it (DEC-1360)")
    if not files:
        print("ok    no generated index is tracked")
    return 1 if files else 0


def generate() -> int:
    procs = [(g, subprocess.Popen([sys.executable, "-I", *g], cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True))
             for g in GENERATORS]
    failed = 0
    for g, p in procs:
        out = p.communicate()[0]
        print(f"{'ok   ' if p.returncode == 0 else 'ERROR'} {' '.join(g)}")
        if p.returncode:
            failed = 1
            print(out)
    return failed


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--verificar", action="store_true", help="only check that no index is tracked")
    return verify() if ap.parse_args().verificar else generate()


if __name__ == "__main__":
    sys.exit(main())
