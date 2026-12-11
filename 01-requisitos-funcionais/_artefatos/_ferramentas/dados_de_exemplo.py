#!/usr/bin/env python3
"""Checks that prototypes use the canonical sample data (BKL-009).

    python3 -I 01-requisitos-funcionais/_artefatos/_ferramentas/dados_de_exemplo.py verificar [--modulo identidade-e-familia]

For every prototype (`05-design/telas/<stage>/<module>/<Screen>/<Screen>.dc.html`) it checks:
  - member entries (`init: 'X'` with `av(N)` or `tone: N`): the name, initial and avatar tone match the sample data;
  - e-mail addresses at exemplo.com: they belong to a sample member.
Exit code 1 when something differs.
"""
from __future__ import annotations

import argparse
import glob
import json
import os
import re
import subprocess
import sys

ROOT = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip() or "."
DATA = os.path.join(ROOT, "01-requisitos-funcionais/_artefatos/dados-de-exemplo/dados-de-exemplo.json")
ENTRY = re.compile(r"init:\s*'([A-Z])'[^}\n]*?(?:av\((\d)\)|tone:\s*(\d))[^}\n]*?name:\s*'([^']+)'")
ENTRY_NAME_FIRST = re.compile(r"(?:av\((\d)\)|tone:\s*(\d))[^}\n]*?name:\s*'([^']+)'")
EMAIL = re.compile(r"[\w.+-]+@exemplo\.com")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=["verificar"])
    ap.add_argument("--modulo", default="identidade-e-familia", help="design module folder under 05-design/telas/<stage>/")
    a = ap.parse_args()
    data = json.load(open(DATA, encoding="utf-8"))
    members = {m["nome"]: m for f in data["familias"] for m in f["membros"]}
    emails = {m.get("email") for m in members.values()} | {m.get("email_vinculo_exemplo") for m in members.values()}
    files = sorted(glob.glob(os.path.join(ROOT, "05-design/telas/*", a.modulo, "*", "*.dc.html")))
    errors, checked = [], 0
    for f in files:
        rel = os.path.relpath(f, ROOT)
        txt = open(f, encoding="utf-8").read()
        for m in ENTRY.finditer(txt):
            init, av, tone, name = m.group(1), m.group(2), m.group(3), m.group(4)
            base = re.sub(r"\s*\(.*\)$", "", name)
            checked += 1
            s = members.get(base)
            if not s:
                errors.append(f"{rel}: '{name}' is not a sample member")
                continue
            t = int(av or tone)
            if init != s["inicial"] or t != s["tom_avatar"]:
                errors.append(f"{rel}: {base} has initial {init}/tone {t}, sample data says {s['inicial']}/{s['tom_avatar']}")
        for e in set(EMAIL.findall(txt)):
            checked += 1
            if e not in emails:
                errors.append(f"{rel}: e-mail {e} is not in the sample data")
    for e in errors:
        print("ERROR " + e)
    print(f"{'ok   ' if not errors else 'fail '} {checked} sample value(s) in {len(files)} prototype(s); {len(errors)} difference(s)")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
