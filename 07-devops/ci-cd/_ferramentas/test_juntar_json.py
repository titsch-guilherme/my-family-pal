"""Tests for the record by record merge of the audit JSON and estado.json (DEC-1360).

    python3 -I 07-devops/ci-cd/_ferramentas/test_juntar_json.py
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder out of the path
import juntar_json as jj  # noqa: E402


def shot(name, at, sha="1"):
    return {"arquivo": name, "sha": sha, "capturado_em": at}


def approval(date, digest, decision="aprovado", **more):
    return {"rodada": f"{date}-r01", "data": date, "decisao": decision, "hash": digest, **more}


def item(*history):
    return {"tipo": "RF", "historico": list(history), **history[-1]}


class MergeTest(unittest.TestCase):
    def merge(self, base, ours, theirs, sides=None):
        return jj.merge("x", base, ours, theirs, sides if sides is not None else {})

    def test_captures_of_both_sides_stay_and_the_newest_wins(self):
        a, b, c = shot("a", "2026-12-01"), shot("b", "2026-12-01"), shot("c", "2026-12-01")
        a2, a3, new, other = shot("a", "2026-12-03", "2"), shot("a", "2026-12-02", "3"), shot("b2", "2026-12-03"), shot("d", "2026-12-02")
        sides = {}
        out, disputed = self.merge({"capturas": [a, b, c]}, {"capturas": [a2, b, new, c]}, {"capturas": [a3, b, other]}, sides)
        self.assertEqual(disputed, [])
        self.assertEqual(out["capturas"], [a2, b, new, other])      # c was removed in the base
        self.assertEqual(sides["a"], "ours")

    def test_the_comparison_follows_its_capture(self):
        def comparison(at):
            return {"arquivo": "a", "comparado_em": at}
        base, ours, theirs = ({"comparacoes": [comparison(d)]} for d in ("2026-12-01", "2026-12-02", "2026-12-03"))
        self.assertEqual(self.merge(base, ours, theirs)[0], theirs)
        self.assertEqual(self.merge(base, ours, theirs, {"a": "ours"})[0], ours)

    def test_coverage_changed_on_both_sides_is_disputed(self):
        def row(state):
            return {"linhas": [{"rf": "RF", "cenario": "C01", "plataforma": "web", "situacao": state}]}
        out, disputed = self.merge(row("a-cobrir"), row("coberto"), row("nao-se-aplica"))
        self.assertEqual(out, row("nao-se-aplica"))
        self.assertEqual(disputed, ["linhas[RF C01 web].situacao"])

    def test_approvals_of_both_sides_stay_in_the_history(self):
        a, b, c = approval("2026-12-01", "h1"), approval("2026-12-03", "h2"), approval("2026-12-02", "h3")
        out, disputed = self.merge({"itens": {"RF:A": item(a)}}, {"itens": {"RF:A": item(a, b), "RF:N": item(b)}},
                                   {"itens": {"RF:A": item(a, c)}})
        self.assertEqual(disputed, [])
        self.assertEqual(out["itens"], {"RF:A": item(a, c, b), "RF:N": item(b)})

    def test_opposite_decisions_of_the_same_day_are_disputed(self):
        a, yes, no = approval("2026-12-01", "h1"), approval("2026-12-02", "h2"), approval("2026-12-02", "h3", "rejeitado")
        out, disputed = self.merge({"itens": {"RF:A": item(a)}}, {"itens": {"RF:A": item(a, yes)}}, {"itens": {"RF:A": item(a, no)}})
        self.assertEqual(out["itens"]["RF:A"]["decisao"], "rejeitado")
        self.assertEqual(len(disputed), 1)

    def test_different_decisions_are_disputed_whatever_the_day(self):
        a, yes, gone = approval("2026-12-01", "h1"), approval("2026-12-02", "h2"), approval("2026-12-03", "h3", "invalidado")
        for ours, theirs in ((yes, gone), (gone, yes)):
            out, disputed = self.merge({"itens": {"RF:A": item(a)}}, {"itens": {"RF:A": item(a, ours)}}, {"itens": {"RF:A": item(a, theirs)}})
            self.assertEqual(out["itens"]["RF:A"], {**item(a, theirs), "historico": [a, yes, gone]})
            self.assertEqual(len(disputed), 1)

    def test_two_rounds_of_the_same_day_with_the_same_decision_are_summed(self):
        for decision in ("aprovado", "rejeitado"):
            a = approval("2026-12-01", "h1")
            b, c = (approval("2026-12-02", h, decision, rodada=f"2026-12-02-{r}") for h, r in (("h2", "r50"), ("h3", "r40")))
            out, disputed = self.merge({"itens": {"RF:A": item(a)}}, {"itens": {"RF:A": item(a, b)}}, {"itens": {"RF:A": item(a, c)}})
            self.assertEqual(disputed, [])
            self.assertEqual(out["itens"]["RF:A"], {**item(a, c), "historico": [a, c, b]})     # the base on top, both in the history

    def test_item_removed_on_one_side_and_changed_on_the_other_is_disputed(self):
        a, b = approval("2026-12-01", "h1"), approval("2026-12-02", "h2")
        out, disputed = self.merge({"itens": {"RF:A": item(a)}}, {"itens": {}}, {"itens": {"RF:A": item(a, b)}})
        self.assertEqual(out["itens"], {"RF:A": item(a, b)})
        self.assertEqual(len(disputed), 1)

    def test_same_round_number_in_two_threads_is_disputed(self):
        out, disputed = self.merge({"rodadas": []}, {"rodadas": [{"rodada": "r20", "itens": 3}]}, {"rodadas": [{"rodada": "r20", "itens": 5}]})
        self.assertEqual(out["rodadas"], [{"rodada": "r20", "itens": 5}])
        self.assertEqual(disputed, ["rodadas[r20].itens"])

    def test_a_round_generated_twice_counts_once_and_the_new_round_stays(self):
        first = {"rodada": "r04", "gerada_em": "2026-12-10T01:47:05", "itens": 116, "aprovados": 1}
        last = {**first, "gerada_em": "2026-12-10T01:47:13", "itens": 117}
        new = {"rodada": "r05", "gerada_em": "2026-12-11T01:00:00", "itens": 118, "aprovados": 2}
        for theirs in ([last], [first, last]):              # the base already cleaned, or not yet
            other = {"rodada": "r06", "gerada_em": "2026-12-12T01:00:00", "itens": 119, "aprovados": 3}
            out, disputed = self.merge({"rodadas": [first, last]}, {"rodadas": [first, last, new]}, {"rodadas": [*theirs, other]})
            self.assertEqual(disputed, [])
            self.assertEqual(sorted(r["rodada"] for r in out["rodadas"]), ["r04", "r05", "r06"])
            self.assertIn(last, out["rodadas"])

    def test_a_repeated_round_with_different_decisions_is_still_disputed(self):
        rows = [{"rodada": "r04", "gerada_em": "1", "aprovados": 1}, {"rodada": "r04", "gerada_em": "2", "aprovados": 2}]
        disputed = self.merge({"rodadas": []}, {"rodadas": rows}, {"rodadas": rows[:1]})[1]
        self.assertEqual(disputed, ["rodadas: chave repetida"])

    def test_package_keeps_the_changes_of_both_sides_and_the_last_hash(self):
        def change(at, old, new):
            return {"item": "ROTEIRO", "em": at, "de": old, "para": new}
        base = {"carimbado_em": "2026-12-01", "itens": {"ROTEIRO": "h0", "X": "x0"}, "mudancas": []}
        ours = {"carimbado_em": "2026-12-01", "itens": {"ROTEIRO": "h1", "X": "x1"}, "mudancas": [change("2026-12-02", "h0", "h1")]}
        theirs = {"carimbado_em": "2026-12-01", "itens": {"ROTEIRO": "h2", "X": "x0"}, "mudancas": [change("2026-12-03", "h0", "h2")]}
        out, disputed = self.merge(base, ours, theirs)
        self.assertEqual(disputed, [])
        self.assertEqual(out["itens"], {"ROTEIRO": "h2", "X": "x1"})
        self.assertEqual([m["para"] for m in out["mudancas"]], ["h1", "h2"])


if __name__ == "__main__":
    unittest.main()
