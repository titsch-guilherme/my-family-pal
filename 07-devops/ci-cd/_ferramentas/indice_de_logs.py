#!/usr/bin/env python3
"""Index of the logs of 09-memoria-multi-sessao, generated and not versioned (DEC-1360).

It used to be a table in RESUMO.md, where every pull request added a row at the same place and conflicted with the others.
Now each log has its one-line summary in its own front matter (`resumo`), and the title stands in when there is none.
Called by gerar_indices.py. Only the standard library.

    python3 -I 07-devops/ci-cd/_ferramentas/indice_de_logs.py
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
MEMORY = "09-memoria-multi-sessao"
INDEX = f"{MEMORY}/indice-de-logs.md"
FRONT = re.compile(r"\A---\n(.*?)^---\n", re.S | re.M)


def field(text: str, name: str) -> str:
    front = FRONT.match(text)
    found = re.search(rf"^{name}:[ \t]*(.*)$", front[1], re.M) if front else None
    value = found[1].strip() if found else ""
    if value.startswith('"'):
        try:
            return json.loads(value)
        except ValueError:
            return value.strip('"')
    return re.sub(r"\s+#\s.*$", "", value)


def render(root: Path) -> str:
    out = ["# Índice de logs", "", "Gerado por `07-devops/ci-cd/_ferramentas/gerar_indices.py`; não edite e não versione (`DEC-1360`). O texto vem do "
           "campo `resumo` de cada log ou, sem ele, do título. O mais novo vem primeiro.", "", "| Data | Tema | Log | Status |", "|---|---|---|---|"]
    folder = root / MEMORY
    logs = [*(folder / "logs").glob("*.md"), *(folder / "arquivo").glob("*/*.md")]
    for p in sorted(logs, key=lambda p: p.name, reverse=True):
        text = p.read_text(encoding="utf-8")
        title = re.search(r"^# (.+)$", text, re.M)
        topic = field(text, "resumo") or (re.sub(r"^\d{4}-\d{2}-\d{2}: ", "", title[1]) if title else p.stem)
        topic = re.sub(r"(?<!\\)\|", r"\\|", topic)
        out.append(f"| {p.name[:10]} | {topic} | [log]({p.relative_to(folder).as_posix()}) | {field(text, 'status') or 'ativo'} |")
    return "\n".join(out) + "\n"


def main() -> int:
    (ROOT / INDEX).write_text(render(ROOT), encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
