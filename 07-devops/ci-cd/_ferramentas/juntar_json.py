"""Merges the JSON of the audits and estado.json record by record (DEC-1360). Used by resolver_gerados.py.

Git merges them as text, so two branches that captured different screens conflict. Here a record is found by its key
(capture file, criterion, review item, round), and:

- changed on one side only: that side;
- the same capture or comparison on both sides: the newest one. The comparison follows the side of its capture;
- the same review item on both sides: the two histories, in date order, and the newest approval on top. Different decisions,
  or two rounds of the same day, are disputed;
- anything else that both sides changed: disputed. The value of the base stays and the caller reports it.

An approval never covers the merged content by itself: the hash on top is the one that was approved, and the tools compare
it with the content of now. Only the standard library.
"""
from __future__ import annotations

import copy
import fnmatch

AUDITS = "06-qualidade/auditorias-de-desenvolvimento/*/"
FILES = [AUDITS + n for n in ("capturas.json", "aderencia-design.json", "cobertura-e2e.json", "pacote.json", "historico.json")]
FILES.append("10-revisoes-de-requisitos/*/estado.json")
# Reports of one audit: nothing to merge, the audit is run again.
REPORTS = [AUDITS + "????-??-??-auditoria-dev.html", AUDITS + "????-??-??-auditoria-dev.json"]

KEYS = {"capturas": ("arquivo",), "comparacoes": ("arquivo",), "linhas": ("rf", "cenario", "plataforma"),
        "rodadas": ("rodada",), "auditorias": ("data", "arquivo"), "": ("data", "relatorio")}
STAMPS = ("capturado_em", "comparado_em", "gerado_em")
MISSING = object()


def handles(path: str) -> bool:
    return any(fnmatch.fnmatch(path, p) for p in FILES)


class Merge:
    """`theirs` is the base that is being brought in (MERGE_HEAD)."""

    def __init__(self, sides: dict[str, str] | None = None):
        self.disputed: list[str] = []
        self.sides = sides if sides is not None else {}     # capture file -> side it came from

    def run(self, base, ours, theirs):
        base = base if type(base) is type(theirs) else type(theirs)()
        if isinstance(theirs, list):                        # historico.json
            return self.records("", base, ours, theirs)
        if "mudancas" in theirs:
            return self.package(base, ours, theirs)
        return self.fields("", base, ours, theirs)

    # ---- generic

    def value(self, where: str, base, ours, theirs):
        if ours == theirs or ours == base:
            return theirs
        if theirs == base:
            return ours
        name = where.rsplit(".", 1)[-1]
        if isinstance(ours, dict) and isinstance(theirs, dict):
            base = base if isinstance(base, dict) else {}
            return self.items(base, ours, theirs) if where == "itens" else self.fields(where, base, ours, theirs)
        if isinstance(ours, list) and isinstance(theirs, list):
            base = base if isinstance(base, list) else []
            if name in KEYS and all(isinstance(x, dict) for x in ours + theirs):
                return self.records(name, base, ours, theirs)
            return union(base, ours, theirs)
        self.disputed.append(where)
        return ours if theirs is MISSING else theirs

    def fields(self, where: str, base: dict, ours: dict, theirs: dict) -> dict:
        out = {}
        for k in ordered(list(theirs), list(ours)):
            v = self.value(f"{where}.{k}" if where else k, *(d.get(k, MISSING) for d in (base, ours, theirs)))
            if v is not MISSING:
                out[k] = v
        return out

    def records(self, name: str, base: list, ours: list, theirs: list) -> list:
        def index(rows):
            return {tuple(r.get(f) for f in KEYS[name]): r for r in rows}

        if name == "rodadas":
            base, ours, theirs = (latest_generation(rows) for rows in (base, ours, theirs))
        b, o, t = index(base), index(ours), index(theirs)
        if any(len(i) != len(rows) for i, rows in ((o, ours), (t, theirs))):
            self.disputed.append(f"{name}: chave repetida")
            return theirs
        out = []
        for k in ordered(list(t), list(o)):
            v = self.record(name, k, *(i.get(k, MISSING) for i in (b, o, t)))
            if v is not MISSING:
                out.append(v)
        return out

    def record(self, name: str, key: tuple, base, ours, theirs):
        if ours == theirs or ours == base or theirs == base:
            if name == "capturas" and ours != theirs:
                self.sides[key[0]] = "theirs" if ours == base else "ours"
            return theirs if ours in (theirs, base) else ours
        if ours is MISSING or theirs is MISSING:            # removed on one side, made again on the other
            return theirs if ours is MISSING else ours
        side = self.sides.get(key[0]) if name == "comparacoes" else None
        if side is None:
            stamp = next((s for s in STAMPS if ours.get(s) and theirs.get(s)), None)
            if stamp is None:
                if name == "":                              # historico.json: the audit of the day is run again
                    return theirs
                return self.fields(f"{name}[{' '.join(map(str, key))}]", base if base is not MISSING else {}, ours, theirs)
            side = "ours" if ours[stamp] > theirs[stamp] else "theirs"
        if name == "capturas":
            self.sides[key[0]] = side
        return ours if side == "ours" else theirs

    # ---- estado.json

    def items(self, base: dict, ours: dict, theirs: dict) -> dict:
        out = {}
        for k in ordered(list(theirs), list(ours)):
            b, o, t = (d.get(k, MISSING) for d in (base, ours, theirs))
            if o == t or o == b:
                v = t
            elif t == b:
                v = o
            elif o is MISSING or t is MISSING:
                self.disputed.append(f"itens.{k}: removido de um lado e alterado no outro")
                v = t if o is MISSING else o
            else:
                v = self.item(k, b if b is not MISSING else {}, o, t)
            if v is not MISSING:
                out[k] = v
        return out

    def item(self, key: str, base: dict, ours: dict, theirs: dict) -> dict:
        history = union(base.get("historico", []), ours.get("historico", []), theirs.get("historico", []))
        known = len(base.get("historico", []))
        history[known:] = sorted(history[known:], key=lambda h: h.get("data", ""))
        top = [{k: v for k, v in s.items() if k != "historico"} for s in (base, ours, theirs)]
        if top[1] == top[2] or top[1] == top[0]:
            chosen = theirs
        elif top[2] == top[0]:
            chosen = ours
        else:
            chosen = ours if ours.get("data", "") > theirs.get("data", "") else theirs
            if ours.get("decisao") != theirs.get("decisao"):    # the newest may be an `invalidado` that did not know the approval
                self.disputed.append(f"itens.{key}: {ours.get('decisao')} na branch e {theirs.get('decisao')} na base")
                chosen = theirs
            elif ours.get("data") == theirs.get("data") and ours.get("rodada") != theirs.get("rodada"):
                self.disputed.append(f"itens.{key}: {ours.get('rodada')} na branch e {theirs.get('rodada')} na base, no mesmo dia")
        return {k: history if k == "historico" else v for k, v in {**chosen, "historico": history}.items()}

    # ---- pacote.json

    def package(self, base: dict, ours: dict, theirs: dict) -> dict:
        stamps = [d.get("carimbado_em") for d in (base, ours, theirs)]
        if len(set(stamps)) == 3:                           # stamped again on both sides
            return ours if stamps[1] > stamps[2] else theirs
        out = self.fields("", {**base, "itens": {}}, {**ours, "itens": {}}, {**theirs, "itens": {}})
        out["mudancas"] = sorted(out.get("mudancas", []), key=lambda m: m.get("em", ""))
        last = {m["item"]: m["para"] for m in out["mudancas"] if "para" in m}
        items = {}
        for k in ordered(list(theirs["itens"]), list(ours["itens"])):
            b, o, t = (d.get("itens", {}).get(k, MISSING) for d in (base, ours, theirs))
            v = t if o in (t, b) else o if t == b else last.get(k) or (t if t is not MISSING else o)
            if v is not MISSING:
                items[k] = v
        out["itens"] = items
        return out


def latest_generation(rounds: list) -> list:
    """A round whose page was generated again used to stay twice in estado.json: only the last generation, the reviewed one, counts.
    Entries that differ in the review itself stay repeated, for a person to look at."""
    def review(r):
        return {k: v for k, v in r.items() if k not in ("gerada_em", "itens")}

    return [r for r in rounds if not any(review(x) == review(r) and x.get("gerada_em", "") > r.get("gerada_em", "") for x in rounds)]


def ordered(first: list, second: list) -> list:
    """`first`, with what only `second` has placed after its neighbour there."""
    out, seen = list(first), set(first)
    at = {}
    for i, k in enumerate(second):
        if k not in seen:
            at.setdefault(next((p for p in reversed(second[:i]) if p in seen), None), []).append(k)
    result = list(at.get(None, []))
    for k in out:
        result.append(k)
        result += at.get(k, [])
    return result


def union(base: list, ours: list, theirs: list) -> list:
    """Three-way union of lists without a key: additions of both sides stay, removals of either side go."""
    out = [x for x in theirs if x in ours or x not in base]
    return out + [x for x in ours if x not in out and x not in base]


def merge(path: str, base, ours, theirs, sides: dict[str, str]) -> tuple[object, list[str]]:
    """The merged document and what a person still has to decide. `sides` carries the captures of a module to its comparisons."""
    m = Merge(sides)
    out = m.run(copy.deepcopy(base), copy.deepcopy(ours), copy.deepcopy(theirs))
    return out, m.disputed
