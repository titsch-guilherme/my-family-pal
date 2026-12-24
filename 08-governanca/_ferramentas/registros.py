#!/usr/bin/env python3
"""The registers of decisions (DEC), divergences (DIV) and questions (PQ): one file per record (DEC-1360).

Each file holds the table header and the row of one record, so two pull requests that register different records never
touch the same file, and two that take the same number conflict on it. Only the standard library. From the root:

    python3 -I 08-governanca/_ferramentas/registros.py verificar
    python3 -I 08-governanca/_ferramentas/registros.py listar DEC|DIV|PQ [text ...]     rows that have every text
    python3 -I 08-governanca/_ferramentas/registros.py novo DEC|DIV|PQ <id> <cell> ...  cells in the order of the columns
    python3 -I 08-governanca/_ferramentas/registros.py converter                        moves rows out of the old tables

A branch from before the split runs 07-devops/ci-cd/_ferramentas/resolver_gerados.py, which uses this module.
"""
from __future__ import annotations

import argparse
import posixpath
import re
import sys
from collections import namedtuple
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SEP = re.compile(r"(?<!\\)\|")
LINK = re.compile(r"\]\(([^)\s]+)\)")
HEADING = re.compile(r"^(#+) ")

Register = namedtuple("Register", "master folder row columns")
REGISTERS = {
    "DEC": Register("08-governanca/atas-e-decisoes/decisoes-de-implementacao.md", "08-governanca/atas-e-decisoes/decisoes",
                    re.compile(r"^\|\s*(DEC-\d{3,})\s*\|"),
                    ["ID", "Data", "Decisão", "Onde vale", "Origem", "Situação", "Vida"]),
    "DIV": Register("08-governanca/backlog/divergencias.md", "08-governanca/backlog/divergencias",
                    re.compile(r"^\|\s*(DIV-[A-Z0-9]+)\s*\|"),
                    ["ID", "Módulo", "Tipo", "Ponta A", "Ponta B", "Achada em", "Estado", "Decisão", "Correção"]),
    "PQ": Register("08-governanca/backlog/perguntas-em-aberto.md", "08-governanca/backlog/perguntas",
                   re.compile(r'^\|\s*(PQ-\d{3,})\s*(?:<a id="[^"]*"></a>\s*)?\|'),
                   ["PQ", "Assunto", "Pergunta", "Origem", "Sugestão registrada", "Bloqueia", "Prioridade"]),
}
ARCHIVE = "08-governanca/atas-e-decisoes/arquivo/decisoes-arquivadas.md"
MECHANICAL = "10-revisoes-de-requisitos/*/correcoes-mecanicas.md"   # replaced by a folder of the same name
# Numbers used twice before the split. Old ids never change, so each file keeps its rows. Do not add to this list.
REPEATED = {"DIV-011", "DIV-012", "DIV-013", "DIV-014", "DIV-015", "DIV-156", "DIV-157", "DIV-175"}

MODULES = {"00": "00-compartilhado", "01": "01-identidade-e-familia", "02": "02-alimentacao", "03": "03-saude-e-exercicios",
           "04": "04-assistente-ia", "05": "05-backoffice", "06": "06-landing-page", "07": "07-inicio",
           "08": "08-tarefas-e-calendario"}
SUBJECTS = {"IDF": "Identidade e família", "IA": "Assistente", "ALI": "Alimentação", "SAU": "Saúde e exercícios",
            "BKO": "Backoffice", "LND": "Landing page", "APP": "Requisitos genéricos do app", "INI": "Início",
            "TAR": "Tarefas e calendário"}


def cells(row: str) -> list[str]:
    return [c.strip() for c in SEP.split(row.strip())[1:-1]]


def line(values: list[str]) -> str:
    return "| " + " | ".join(values) + " |"


def order(record: str) -> tuple:
    number = record.split("-", 1)[1]
    return (0, int(number), "") if number.isdigit() else (1, 0, number)


def render(kind: str, rows: list[str]) -> str:
    columns = REGISTERS[kind].columns
    return "\n".join([line(columns), "|" + "---|" * len(columns), *rows]) + "\n"


def read(kind: str, root: Path = ROOT) -> list[str]:
    """Every row of the register, by number."""
    reg = REGISTERS[kind]
    files = sorted((root / reg.folder).glob(f"{kind}-*.md"), key=lambda p: order(p.stem))
    return [r for p in files for r in p.read_text(encoding="utf-8").splitlines() if reg.row.match(r)]


def ids(kind: str, root: Path = ROOT) -> set[str]:
    return {cells(r)[0] for r in read(kind, root)}


# ------------------------------------------------------------------ conversion of the old tables

def _module(section: str) -> str:
    numbers = re.findall(r"\b0\d\b", section.split("—")[0])
    name = " e ".join(MODULES[n] for n in numbers)
    return f"{name} (histórico)" if section.startswith("Histórico") else name


def _subject(section: str, origin: str) -> str:
    if m := re.match(r"\d+\. (.+)", section):
        return re.sub(r" \(`[^)]*\)$", "", m[1])
    m = re.match(r"([A-Z]+)-P-", origin)
    return SUBJECTS.get(m[1], "—") if m else "—"


def _values(kind: str, record: str, old: list[str], section: str) -> list[str] | None:
    """The cells in the new columns. None for a row that is not a record (a summary table that cites the id)."""
    if kind == "DEC":
        return old if len(old) == 7 else None
    if kind == "DIV":
        rest = old[1:]
        if len(rest) == 5:          # history of module 01: no "Achada em" nor "Correção"
            rest = [*rest[:3], "—", *rest[3:], "—"]
        elif len(rest) == 6:
            rest = [*rest, "—"]
        return [record, _module(section), *rest] if len(rest) == 7 else None
    rest = old[1:]
    if len(rest) == 4:              # tables without the suggestion
        rest = [*rest[:2], "—", *rest[2:]]
    return [record, _subject(section, rest[1]), *rest] if len(rest) == 5 else None


def _move_links(text: str, master: str) -> str:
    """Relative links of a row that goes one folder down."""
    def new(m: re.Match) -> str:
        to = m[1]
        if re.match(r"[a-z]+:|/", to):
            return m[0]
        if q := re.fullmatch(r"#(pq-\d+)", to):
            return f"]({q[1].upper()}.md)"
        if to.startswith("#"):
            return f"](../{posixpath.basename(master)}{to})"
        to = re.sub(r"/correcoes-mecanicas\.md$", "/correcoes-mecanicas/README.md", to)
        return f"](../{to[2:] if to.startswith('./') else to})"
    return LINK.sub(new, text)


def _drop_empty(lines: list[str]) -> list[str]:
    """Removes the headings that were left with nothing under them, from the deepest up."""
    out: list[str] = []             # built from the end, so a heading sees what is left under it
    for l in reversed(lines):
        if m := HEADING.match(l):
            after = next((x for x in reversed(out) if x.strip()), None)
            n = after and HEADING.match(after)
            if after is None or (n and len(n[1]) <= len(m[1])):
                continue
        out.append(l)
    return out[::-1]


def split(kind: str, text: str) -> tuple[str, dict[str, str]]:
    """The old register without the records, and {path: content} of the files they become."""
    reg = REGISTERS[kind]
    section, kept, found = "", [], {}
    lines = text.split("\n")
    emptied = set()                 # position, in `kept`, of the header of a table that lost rows
    table = None
    for l in lines:
        if HEADING.match(l):
            section = l.lstrip("# ").strip()
        if not l.startswith("|"):
            table = None
        elif table is None:
            table = len(kept)
        m = reg.row.match(l)
        values = _values(kind, m[1], cells(l), section) if m else None
        if values is None:
            kept.append(l)
            continue
        emptied.add(table)
        row = _move_links(line(values), reg.master)
        rows = found.setdefault(m[1], [])
        if row not in rows:
            rows.append(row)
    if not found:
        return text, {}
    skip = set()
    for t in emptied:
        rest = [i for i in range(t, len(kept)) if all(kept[j].startswith("|") for j in range(t, i + 1))]
        if len(rest) <= 2:
            skip.update(rest)
    kept = _drop_empty([l for i, l in enumerate(kept) if i not in skip])
    body = re.sub(r"\n{3,}", "\n\n", "\n".join(kept)).rstrip("\n") + "\n"
    if kind == "PQ":
        body = re.sub(r"\]\(#(pq-\d+)\)", lambda m: f"]({posixpath.basename(reg.folder)}/{m[1].upper()}.md)", body)
    return body, {f"{reg.folder}/{i}.md": render(kind, rows) for i, rows in found.items()}


# ------------------------------------------------------------------ check

def problems(root: Path = ROOT) -> list[str]:
    out = []
    archive = root / ARCHIVE
    archived = set(re.findall(r"^\|\s*(DEC-\d{3,})\s*\|", archive.read_text(encoding="utf-8"), re.M)) if archive.exists() else set()
    for kind, reg in REGISTERS.items():
        master = root / reg.master
        if master.exists():
            back = sorted(split(kind, master.read_text(encoding="utf-8"))[1])
            out += [f"{reg.master}: {posixpath.basename(p)[:-3]} é registro e fica em {p} (`registros.py converter`)" for p in back]
        for p in sorted((root / reg.folder).glob("*")):
            rel = p.relative_to(root).as_posix()
            text = p.read_text(encoding="utf-8")
            rows = [r for r in text.splitlines()[2:] if r.strip()]
            named = [m[1] if (m := reg.row.match(r)) else None for r in rows]
            if not rows or set(named) != {p.stem} or p.suffix != ".md":
                out.append(f"{rel}: o arquivo leva o id do registro e só a linha dele")
            elif len(rows) > 1 and p.stem not in REPEATED:
                out.append(f"{rel}: {len(rows)} linhas para o mesmo id; use outro número da faixa da thread")
            elif text != render(kind, rows):
                out.append(f"{rel}: cabeçalho diferente do padrão ({', '.join(reg.columns)})")
            out += [f"{rel}: {len(cells(r))} colunas, e são {len(reg.columns)}" for r in rows if len(cells(r)) != len(reg.columns)]
            if p.stem in archived:
                out.append(f"{rel}: {p.stem} já está em {ARCHIVE}; número não se repete")
    for p in sorted(root.glob(MECHANICAL)):
        out.append(f"{p.relative_to(root).as_posix()}: correção mecânica fica na pasta correcoes-mecanicas/ (`resolver_gerados.py`)")
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("verificar")
    sub.add_parser("converter")
    s = sub.add_parser("listar")
    s.add_argument("tipo", choices=REGISTERS)
    s.add_argument("texto", nargs="*")
    s = sub.add_parser("novo")
    s.add_argument("tipo", choices=REGISTERS)
    s.add_argument("id")
    s.add_argument("celulas", nargs="+")
    a = ap.parse_args()
    if a.cmd == "listar":
        for r in read(a.tipo):
            if all(t.lower() in r.lower() for t in a.texto):
                print(r)
        return 0
    if a.cmd == "novo":
        reg = REGISTERS[a.tipo]
        path = ROOT / reg.folder / f"{a.id}.md"
        row = line([a.id, *(re.sub(r"(?<!\\)\|", r"\\|", c.replace("\n", " ").strip()) for c in a.celulas)])
        if not reg.row.match(row) or len(a.celulas) != len(reg.columns) - 1:
            sys.exit(f"Uso: novo {a.tipo} {a.tipo}-NNN com {len(reg.columns) - 1} células: {', '.join(reg.columns[1:])}")
        if path.exists() or (a.tipo == "DEC" and re.search(rf"^\| {a.id} \|", (ROOT / ARCHIVE).read_text(encoding="utf-8"), re.M)):
            sys.exit(f"{a.id} já existe: use outro número da faixa da thread")
        path.write_text(render(a.tipo, [row]), encoding="utf-8")
        print(path.relative_to(ROOT).as_posix())
        return 0
    if a.cmd == "converter":
        for kind, reg in REGISTERS.items():
            master = ROOT / reg.master
            body, files = split(kind, master.read_text(encoding="utf-8"))
            taken = [p for p, t in files.items() if (ROOT / p).exists() and (ROOT / p).read_text(encoding="utf-8") != t]
            if taken:
                sys.exit("Já existem com outro texto, nada foi gravado: " + ", ".join(sorted(taken)))
            (ROOT / reg.folder).mkdir(parents=True, exist_ok=True)
            for p, t in files.items():
                (ROOT / p).write_text(t, encoding="utf-8")
            if files:
                master.write_text(body, encoding="utf-8")
            print(f"{kind}: {len(files)} registro(s) movidos para {reg.folder}")
        return 0
    found = problems()
    for p in found:
        print(p, file=sys.stderr)
    print(f"{sum(len(read(k)) for k in REGISTERS)} registros, {len(found)} erro(s)")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
