#!/usr/bin/env python3
"""Resolves, in the middle of a merge, the conflicts that DEC-1360 causes once in a branch from before it.

    git merge --no-edit origin/main            # stops with conflicts
    python3 -I 07-devops/ci-cd/_ferramentas/resolver_gerados.py

- Generated index (deleted in the base, changed in the branch): leaves git; gerar_indices.py generates it.
- JSON of the audits and estado.json: the date at the top of the file no longer exists.
- Traceability matrix: the "Teste" column no longer exists.

Each side is rewritten without the date or the column and merged again as text. What still conflicts is a real change on
both sides and stays marked, for /merge-seguro. Files that did not conflict get the same cleanup, because a clean merge
may bring the column back in a new row. Only the standard library.
"""
from __future__ import annotations

import re
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder out of the path
import gerar_indices  # noqa: E402

MATRIX = "06-qualidade/rastreabilidade/README.md"
JSONS = [
    ":(glob)06-qualidade/auditorias-de-desenvolvimento/*/capturas.json",
    ":(glob)06-qualidade/auditorias-de-desenvolvimento/*/aderencia-design.json",
    ":(glob)06-qualidade/auditorias-de-desenvolvimento/*/cobertura-e2e.json",
    ":(glob)10-revisoes-de-requisitos/*/estado.json",
]
HEADER = "| RF | Título | Componentes | Contratos | RNF | ADR | Tela | Teste |"
ROW = re.compile(r"^\| RF-[A-Z]+-[A-Z]+-\d{3} \|")
CELL = re.compile(r"(?<!\\)\|")


def without_date(text: str) -> str:
    """Drops the top-level "atualizado" (two spaces of indentation), wherever it is in the object."""
    new = re.sub(r'^  "atualizado": (?:"[^"\n]*"|null),\n', "", text, count=1, flags=re.M)
    if new == text:
        new = re.sub(r',\n  "atualizado": (?:"[^"\n]*"|null)\n\}', "\n}", text, count=1)
    return new


def without_test_column(text: str) -> str:
    out: list[str] = []
    for line in text.split("\n"):
        if line == HEADER:
            line = line[: -len(" Teste |")]
        elif line == "|" + "---|" * 8 and out and out[-1] == HEADER[: -len(" Teste |")]:
            line = "|" + "---|" * 7
        elif ROW.match(line):
            bars = [m.start() for m in CELL.finditer(line)]
            if len(bars) == 9:
                line = line[: bars[7] + 1]
        out.append(line)
    return "\n".join(out)


def cleaner(path: str):
    return without_test_column if path == MATRIX else without_date


def git(root: Path, *args: str, check: bool = True) -> str:
    return subprocess.run(["git", *args], capture_output=True, text=True, encoding="utf-8", cwd=root, check=check).stdout


def names(root: Path, *args: str) -> list[str]:
    return sorted({f for f in git(root, *args).split("\0") if f})


def merge_again(root: Path, path: str) -> bool:
    """Merges the three cleaned sides. True when nothing is left to resolve."""
    clean = cleaner(path)
    with tempfile.TemporaryDirectory() as tmp:
        files = []
        for stage, label in ((2, "ours"), (1, "base"), (3, "theirs")):
            f = Path(tmp, label)
            f.write_text(clean(git(root, "show", f":{stage}:{path}")), encoding="utf-8")
            files.append(str(f))
        r = subprocess.run(["git", "merge-file", "-p", "-L", "HEAD", "-L", "base", "-L", "MERGE_HEAD", *files],
                           capture_output=True, text=True, encoding="utf-8", cwd=root)
    if r.returncode < 0 or r.returncode > 127:
        raise RuntimeError(f"git merge-file {path}: {r.stderr.strip()}")
    (root / path).write_text(r.stdout, encoding="utf-8")
    return r.returncode == 0


def resolve(root: Path) -> list[str]:
    """Returns the files that still need a person."""
    left = []
    for f in gerar_indices.tracked(root):
        git(root, "rm", "-q", "--cached", "--force", "--", f)
        (root / f).unlink(missing_ok=True)
        print(f"out of git  {f}")
    unmerged = set(names(root, "diff", "--name-only", "--diff-filter=U", "-z"))
    for f in names(root, "ls-files", "-z", "--", MATRIX, *JSONS):
        stages = {line.split()[2] for line in git(root, "ls-files", "-u", "--", f).splitlines()}
        if f in unmerged and stages == {"1", "2", "3"}:
            if merge_again(root, f):
                git(root, "add", "--", f)
                print(f"resolved    {f}")
            else:
                left.append(f)
                print(f"CONFLICT    {f}")
        elif f in unmerged:
            left.append(f)
            print(f"CONFLICT    {f} (added or deleted on one side)")
        else:
            p = root / f
            text = p.read_text(encoding="utf-8")
            new = cleaner(f)(text)
            if new != text:
                p.write_text(new, encoding="utf-8")
                git(root, "add", "--", f)
                print(f"cleaned     {f}")
    return left


def main() -> int:
    left = resolve(gerar_indices.ROOT)
    print(f"{len(left)} generated file(s) still in conflict." if left else "No generated file left in conflict.")
    return 1 if left else 0


if __name__ == "__main__":
    sys.exit(main())
