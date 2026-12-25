#!/usr/bin/env python3
"""Resolves, in the middle of a merge, the conflicts in the files that the tools write (DEC-1360).

    git merge --no-edit origin/main            # stops with conflicts
    python3 -I 07-devops/ci-cd/_ferramentas/resolver_gerados.py

- Generated index (deleted in the base, changed in the branch): leaves git; gerar_indices.py generates it.
- JSON of the audits and estado.json: merged record by record (rules in juntar_json.py). What both sides changed in a way
  the rules do not settle is listed with DISPUTED: the file has the value of the base; edit it if the branch is right.
- Report of an audit of the day (html and json): the one of the base stays; run `auditar` again.
- Traceability matrix: the "Teste" column no longer exists.
- Decisions, divergences, questions and mechanical corrections: what the branch wrote in the old tables goes to one file
  per record. An id that the base already uses with another text stays as CONFLICT: take another number.

A branch from before DEC-1360 also loses here the date at the top of the JSON and the "Teste" column. What is listed with
CONFLICT stays unmerged, for /merge-seguro. When the two sides have more than one common base (a branch that brought
another one, which later entered main), git's own base is a text merge and may hold conflict markers: here the bases are
merged record by record too. Files that did not conflict get the same cleanup, because a clean merge
may bring the column back in a new row. Only the standard library.
"""
from __future__ import annotations

import fnmatch
import hashlib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder out of the path
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "08-governanca/_ferramentas"))
import gerar_indices  # noqa: E402
import juntar_json  # noqa: E402
import registros  # noqa: E402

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


def common_bases(root: Path, *commits: str) -> list[str]:
    """Every best common base of the first commit and the others, sorted so that two runs give the same answer."""
    return sorted(git(root, "merge-base", "--all", *commits, check=False).split())


def joined_base(root: Path, bases: list[str], read, join):
    """One base out of several: read(commit) is what a commit has and join(base, a, b) merges two of them.
    None where there is no common base."""
    if not bases:
        return None
    doc = read(bases[0])
    for n, commit in enumerate(bases[1:], 1):
        doc = join(joined_base(root, common_bases(root, commit, *bases[:n]), read, join), doc, read(commit))
    return doc


def json_base(root: Path, path: str, bases: list[str]):
    """The common base of a JSON. What the bases themselves disagree about is left out, so the merge treats it as changed on
    both sides instead of taking one of them for the old value."""
    def read(commit: str):
        return load(git(root, "show", f"{commit}:{path}", check=False))

    def join(base, a, b):
        if a is None or b is None:
            return b if a is None else a
        base = base if base is not None else type(b)()
        return agreed("", *(juntar_json.merge(path, base, x, y, {})[0] for x, y in ((a, b), (b, a))))

    return joined_base(root, bases, read, join)


def agreed(name: str, a, b):
    """What two documents have in common, record by record."""
    if isinstance(a, dict) and isinstance(b, dict):
        both = {k: agreed(k, a[k], b[k]) for k in a if k in b}
        return {k: v for k, v in both.items() if v is not juntar_json.MISSING}
    if isinstance(a, list) and isinstance(b, list):
        key = juntar_json.KEYS.get(name)
        if not key or not all(isinstance(r, dict) for r in a + b):
            return [x for x in a if x in b]
        other = {tuple(r.get(f) for f in key): r for r in b}
        pairs = ((r, other.get(tuple(r.get(f) for f in key))) for r in a)
        return [agreed(name, r, o) for r, o in pairs if o is not None]
    return a if a == b else juntar_json.MISSING


def load(text: str):
    """The JSON without the old date at the top, or None when the file does not exist."""
    doc = json.loads(text) if text else None
    if isinstance(doc, dict):
        doc.pop("atualizado", None)
    return doc


def merge_json(root: Path, path: str, captures: dict[str, dict[str, str]], bases: list[str]) -> bool:
    """Merges the three sides record by record. `captures` remembers, by folder, the side of each capture."""
    def side(stage: int):
        return load(git(root, "show", f":{stage}:{path}", check=False))

    base = json_base(root, path, bases) if len(bases) > 1 else side(1)
    merged, disputed = juntar_json.merge(path, base if base is not None else {}, side(2), side(3),
                                         captures.setdefault(path.rsplit("/", 1)[0], {}))
    (root / path).write_text(json.dumps(merged, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for d in disputed:
        print(f"DISPUTED    {path}: {d}")
    return not disputed


def merge_again(root: Path, path: str) -> bool:
    """Merges the three cleaned sides. True when nothing is left to resolve."""
    clean = cleaner(path)
    return merge_texts(root, path, *(clean(git(root, "show", f":{stage}:{path}")) for stage in (2, 1, 3)))


def merge_texts(root: Path, path: str, ours: str, base: str, theirs: str) -> bool:
    with tempfile.TemporaryDirectory() as tmp:
        files = []
        for label, text in (("ours", ours), ("base", base), ("theirs", theirs)):
            f = Path(tmp, label)
            f.write_text(text, encoding="utf-8")
            files.append(str(f))
        r = subprocess.run(["git", "merge-file", "-p", "-L", "HEAD", "-L", "base", "-L", "MERGE_HEAD", *files],
                           capture_output=True, text=True, encoding="utf-8", cwd=root)
    if r.returncode < 0 or r.returncode > 127:
        raise RuntimeError(f"git merge-file {path}: {r.stderr.strip()}")
    (root / path).parent.mkdir(parents=True, exist_ok=True)
    (root / path).write_text(r.stdout, encoding="utf-8")
    return r.returncode == 0


def sides(root: Path) -> tuple[str, list[str], str] | None:
    """(ours, bases, theirs) of the merge in progress, or of the one that HEAD just committed."""
    theirs = git(root, "rev-parse", "-q", "--verify", "MERGE_HEAD", check=False).strip()
    ours = "HEAD"
    if not theirs:
        theirs = git(root, "rev-parse", "-q", "--verify", "HEAD^2", check=False).strip()
        ours = "HEAD^1"
    if not theirs:
        return None
    return ours, common_bases(root, ours, theirs), theirs


def merge_records(root: Path, ours: str, bases: list[str], theirs: str) -> list[str]:
    """Moves what the branch wrote in the old tables to the files of the records. Returns the conflicts."""
    left = []

    def show(rev: str, path: str) -> str:
        return git(root, "show", f"{rev}:{path}", check=False)

    def settle(path: str, clean: bool) -> None:
        print(f"{'resolved ' if clean else 'CONFLICT '}   {path}")
        if clean:
            git(root, "add", "-A", "--", path)
        else:
            left.append(path)

    def join_rows(base: dict | None, a: dict, b: dict) -> dict:
        """Path -> record of two bases. None when they disagree: neither side has the old value."""
        old = base or {}
        return {p: b.get(p) if a.get(p) in (old.get(p), b.get(p)) else a.get(p) if b.get(p) == old.get(p) else None
                for p in a.keys() | b.keys()}

    for kind, reg in registros.REGISTERS.items():
        text, mine = registros.split(kind, show(ours, reg.master))
        now = (root / reg.master).read_text(encoding="utf-8") if (root / reg.master).exists() else ""
        pending = names(root, "diff", "--name-only", "--diff-filter=U", "-z", "--", reg.master)
        if not mine or not (pending or registros.split(kind, now)[1]):   # nothing to move, or moved in an earlier run
            continue
        before_text = registros.split(kind, show(bases[0], reg.master))[0] if bases else ""
        before = joined_base(root, bases, lambda c: registros.split(kind, show(c, reg.master))[1], join_rows) or {}
        settle(reg.master, merge_texts(root, reg.master, text, before_text, show(theirs, reg.master)))
        for path in sorted(p for p in mine.keys() | before.keys() if mine.get(p) != before.get(p)):
            new, old, other = mine.get(path, ""), before.get(path) or "", show(theirs, path)
            if new:
                clean = not other or new == other
                if clean:
                    (root / path).parent.mkdir(parents=True, exist_ok=True)
                    (root / path).write_text(new, encoding="utf-8")
                else:
                    clean = merge_texts(root, path, new, old, other)
            else:                       # the branch archived the decision
                clean = other in ("", old)
                if clean:
                    (root / path).unlink(missing_ok=True)
            settle(path, clean)
    for path in names(root, "ls-tree", "-r", "-z", "--name-only", ours, "--", "10-revisoes-de-requisitos"):
        if not re.fullmatch(r"10-revisoes-de-requisitos/[^/]+/correcoes-mecanicas\.md", path):
            continue
        folder = path[:-3]
        known = {line for base in bases for line in show(base, path).splitlines()}
        rows = [r for r in show(ours, path).splitlines() if re.match(r"\| \d{4}-", r) and r not in known]
        history = show(theirs, f"{folder}/README.md")
        if not history and not show(theirs, registros.REGISTERS["DEC"].folder):
            continue                    # the base still uses the old file
        if rows:
            body = "| Data | Item | Divergência | Regra que já decidia | O que mudou | Hash |\n|---|---|---|---|---|---|\n" + "\n".join(rows) + "\n"
            new = f"{folder}/{rows[0][2:12]}-{hashlib.sha256(body.encode()).hexdigest()[:8]}.md"
            (root / folder).mkdir(parents=True, exist_ok=True)
            (root / new).write_text(body, encoding="utf-8")
            settle(new, True)
        git(root, "rm", "-q", "--cached", "--force", "--ignore-unmatch", "--", path)
        (root / path).unlink(missing_ok=True)
        if history:
            git(root, "checkout", theirs, "--", f"{folder}/README.md")
    return left


def resolve(root: Path) -> list[str]:
    """Returns the files that still need a person."""
    commits = sides(root)
    left = merge_records(root, *commits) if commits else []
    bases = commits[1] if commits else []
    for f in gerar_indices.tracked(root):
        git(root, "rm", "-q", "--cached", "--force", "--", f)
        (root / f).unlink(missing_ok=True)
        print(f"out of git  {f}")
    unmerged = set(names(root, "diff", "--name-only", "--diff-filter=U", "-z"))
    for f in sorted(unmerged):
        if any(fnmatch.fnmatch(f, p) for p in juntar_json.REPORTS) and git(root, "ls-files", "-s", "--", f).count(" 3\t"):
            git(root, "checkout", "--theirs", "--", f)
            git(root, "add", "--", f)
            unmerged.discard(f)
            print(f"from base   {f}: run auditoria_dev.py auditar {f.split('/')[2]} again")
    captures: dict[str, dict[str, str]] = {}
    generated = {f for f in unmerged if juntar_json.handles(f)}
    listed = generated | set(names(root, "ls-files", "-z", "--", MATRIX, *JSONS))
    for f in sorted(listed, key=lambda f: (not f.endswith("/capturas.json"), f)):   # the comparisons follow the captures
        stages = {line.split()[2] for line in git(root, "ls-files", "-u", "--", f).splitlines()}
        if f in unmerged and stages >= {"2", "3"} and (f in generated or "1" in stages):
            if merge_json(root, f, captures, bases) if f in generated else merge_again(root, f):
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
