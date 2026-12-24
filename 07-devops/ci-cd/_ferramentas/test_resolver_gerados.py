"""Tests for the one-off merge resolution of DEC-1360.

    python3 -I 07-devops/ci-cd/_ferramentas/test_resolver_gerados.py
"""
import contextlib
import io
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder out of the path
import gerar_indices  # noqa: E402
import resolver_gerados as rg  # noqa: E402

SHOTS = "06-qualidade/auditorias-de-desenvolvimento/01-x/capturas.json"
INDEX = "08-governanca/decisoes-vigentes.md"


def shots(items, date=None):
    d = {"modulo": "01-x", "capturas": items}
    if date:
        d["atualizado"] = date
    return json.dumps(d, indent=2) + "\n"


def matrix(rows, test=True):
    head = rg.HEADER if test else rg.HEADER[: -len(" Teste |")]
    return "\n".join([head, "|" + "---|" * (8 if test else 7), *rows]) + "\n"


class MergeTest(unittest.TestCase):
    """The base dropped the date, the column and the index; the branch comes from before that."""

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.git("init", "-q", "-b", "main")
        for k, v in (("user.name", "t"), ("user.email", "t@example.com"), ("commit.gpgsign", "false")):
            self.git("config", k, v)

    def git(self, *args, ok=True):
        r = subprocess.run(["git", *args], cwd=self.root, capture_output=True, text=True)
        if ok:
            self.assertEqual(r.returncode, 0, r.stderr)
        return r

    def commit(self, files):
        for f, text in files.items():
            p = self.root / f
            if text is None:
                p.unlink()
                continue
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(text, encoding="utf-8")
        self.git("add", "-A")
        self.git("commit", "-q", "-m", "x")

    def merge(self, base, branch, main, conflict=True):
        self.commit(base)
        self.git("checkout", "-q", "-b", "branch")
        self.commit(branch)
        self.git("checkout", "-q", "main")
        self.commit(main)
        self.git("checkout", "-q", "branch")
        self.assertEqual(self.git("merge", "--no-edit", "main", ok=False).returncode != 0, conflict)
        with contextlib.redirect_stdout(io.StringIO()):
            return rg.resolve(self.root)

    def test_date_and_index_conflicts_are_resolved(self):
        a, b, c = ({"arquivo": x} for x in "abc")
        left = self.merge(
            {SHOTS: shots([a, b], "2026-12-01"), INDEX: "(1)\n"},
            {SHOTS: shots([a, b, c], "2026-12-02"), INDEX: "(2)\n"},
            {SHOTS: shots([a, b]), INDEX: None})
        self.assertEqual(left, [])
        self.assertEqual(json.loads((self.root / SHOTS).read_text()), {"modulo": "01-x", "capturas": [a, b, c]})
        self.assertEqual(gerar_indices.tracked(self.root), [])
        self.git("commit", "-q", "--no-edit")

    def test_real_change_on_both_sides_stays_unmerged(self):
        left = self.merge(
            {SHOTS: shots([{"arquivo": "a", "sha": "1"}], "2026-12-01")},
            {SHOTS: shots([{"arquivo": "a", "sha": "2"}], "2026-12-02")},
            {SHOTS: shots([{"arquivo": "a", "sha": "3"}])})
        self.assertEqual(left, [SHOTS])
        self.assertEqual(json.loads((self.root / SHOTS).read_text())["capturas"][0]["sha"], "3")
        self.assertIn(SHOTS, self.git("diff", "--name-only", "--diff-filter=U").stdout)

    # ---- more than one common base

    def criss_cross(self, start, one, two, branch, main):
        """`branch` and `main` each merge the same two commits on their own, and only then change."""
        self.commit(start)
        for name, files in (("one", one), ("two", two)):
            self.git("checkout", "-q", "-b", name, "main")
            self.commit(files)
        for name, first, second, files in (("branch", "one", "two", branch), ("last", "two", "one", main)):
            self.git("checkout", "-q", "-b", name, first)
            self.git("merge", "-q", "--no-commit", second, ok=False)
            self.commit(files[0])
            self.commit(files[1])
        self.git("checkout", "-q", "branch")
        self.assertEqual(len(self.git("merge-base", "--all", "branch", "last").stdout.split()), 2)
        self.assertNotEqual(self.git("merge", "--no-edit", "last", ok=False).returncode, 0)
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            left = rg.resolve(self.root)
        return left, out.getvalue()

    def test_two_common_bases_whose_text_merge_has_markers(self):
        a, b, c, d, e = ({"arquivo": x, "sha": "1"} for x in "abcde")
        both = {SHOTS: shots([a, b, c])}
        left, _ = self.criss_cross(
            {SHOTS: shots([a])}, {SHOTS: shots([a, b])}, {SHOTS: shots([a, c])},
            (both, {SHOTS: shots([a, b, c, d])}), (both, {SHOTS: shots([{**a, "sha": "2"}, b, e])}))
        self.assertIn("<<<<<<<", self.git("show", f"{self.tree_of_the_bases()}:{SHOTS}").stdout)
        self.assertEqual(left, [])
        got = {x["arquivo"]: x["sha"] for x in json.loads((self.root / SHOTS).read_text())["capturas"]}
        self.assertEqual(got, {"a": "2", "b": "1", "d": "1", "e": "1"})     # c left in main, and stays out

    def tree_of_the_bases(self):
        return self.git("merge-tree", "--write-tree", "--no-messages", "one", "two", ok=False).stdout.splitlines()[0]

    def test_two_common_bases_that_disagree_are_disputed(self):
        def sha(x):
            return {SHOTS: shots([{"arquivo": "a", "sha": x}])}
        left, out = self.criss_cross(sha("0"), sha("1"), sha("2"), (sha("2"), {"x": "1"}), (sha("1"), {"y": "1"}))
        self.assertEqual(left, [SHOTS])                     # each side chose one of them: neither is the old value
        self.assertIn("DISPUTED", out)
        self.assertEqual(json.loads((self.root / SHOTS).read_text())["capturas"][0]["sha"], "1")

    def test_matrix_loses_the_column_and_keeps_the_branch_row(self):
        old = "| RF-X-A-001 | Um \\| dois | web | C | R | A | T |"
        new = "| RF-X-A-002 | Novo | web | C | R | A | T |"
        left = self.merge(
            {rg.MATRIX: matrix([old + " NI |"])},
            {rg.MATRIX: matrix([old + " EA 1/2 |", new + " NI |"])},
            {rg.MATRIX: matrix([old], test=False)})
        self.assertEqual(left, [])
        self.assertEqual((self.root / rg.MATRIX).read_text(encoding="utf-8"), matrix([old, new], test=False))

    # ---- one file per record

    DEC = rg.registros.REGISTERS["DEC"]

    def old(self, *rows):
        return "# Registro\n\nRegras.\n\n" + rg.registros.render("DEC", list(rows)) + "\n## Sem decisão\n\nNada.\n"

    def dec(self, number, text, state="vigente"):
        return f"| DEC-{number} | 2026-12-24 | {text} | web | Thread | {state} | perene |"

    def new(self, *rows):
        return {self.DEC.master: "# Registro\n\nRegras.\n\n## Sem decisão\n\nNada.\n",
                **{f"{self.DEC.folder}/{r[2:9]}.md": rg.registros.render("DEC", [r]) for r in rows}}

    def files(self):
        return {p.stem: p.read_text(encoding="utf-8") for p in (self.root / self.DEC.folder).glob("*.md")}

    def test_rows_of_the_branch_go_to_their_own_files(self):
        a, b, a2, c, d = (self.dec(*x) for x in ((901, "A"), (902, "B"), (901, "A", "substituída por DEC-903"), (903, "C"), (904, "D")))
        left = self.merge({self.DEC.master: self.old(a, b)}, {self.DEC.master: self.old(a2, c)}, self.new(a, b, d))
        self.assertEqual(left, [])
        self.assertEqual(self.files(), {i: rg.registros.render("DEC", [r]) for i, r in (("DEC-901", a2), ("DEC-903", c), ("DEC-904", d))})
        self.assertEqual(rg.registros.problems(self.root), [])
        self.git("commit", "-q", "--no-edit")

    def test_id_taken_by_the_base_stays_as_a_conflict(self):
        a = self.dec(901, "A")
        left = self.merge({self.DEC.master: self.old(a)}, {self.DEC.master: self.old(a, self.dec(902, "Da branch"))},
                          self.new(a, self.dec(902, "Da main")))
        self.assertEqual(left, [f"{self.DEC.folder}/DEC-902.md"])
        self.assertIn("<<<<<<<", self.files()["DEC-902"])
        self.assertTrue(rg.registros.problems(self.root))

    def test_second_run_keeps_what_the_thread_resolved(self):
        a = self.dec(901, "A")
        self.merge({self.DEC.master: self.old(a)}, {self.DEC.master: self.old(a, self.dec(902, "Da branch"))},
                   self.new(a, self.dec(902, "Da main")))
        chosen = rg.registros.render("DEC", [self.dec(902, "Da main")])
        (self.root / self.DEC.folder / "DEC-902.md").write_text(chosen, encoding="utf-8")
        self.git("add", "-A")
        with contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(rg.resolve(self.root), [])
        self.assertEqual(self.files()["DEC-902"], chosen)

    def test_two_common_bases_do_not_bring_back_an_archived_record(self):
        a, b, c, d = (self.dec(n, t) for n, t in ((901, "A"), (902, "B"), (903, "C"), (904, "D")))
        both = {self.DEC.master: self.old(a, b, c)}
        archived = {**self.new(a, c), f"{self.DEC.folder}/DEC-904.md": None}
        left, _ = self.criss_cross(
            {self.DEC.master: self.old(a)}, {self.DEC.master: self.old(a, b)}, {self.DEC.master: self.old(a, c)},
            (both, {self.DEC.master: self.old(a, b, c, d)}), ({**both, f"{self.DEC.folder}/DEC-904.md": "x"}, archived))
        self.assertEqual(left, [])
        self.assertEqual(sorted(self.files()), ["DEC-901", "DEC-903", "DEC-904"])     # main archived DEC-902

    def test_mechanical_corrections_of_the_branch_become_a_file(self):
        folder = "10-revisoes-de-requisitos/02-x/correcoes-mecanicas"
        head = "# Correções\n\n| Data | Item |\n|---|---|\n| 2026-12-01 | A |\n"
        left = self.merge({f"{folder}.md": head}, {f"{folder}.md": head + "| 2026-12-24 | B |\n"},
                          {f"{folder}.md": None, f"{folder}/README.md": head.replace("| Data", "Uma por arquivo.\n\n| Data")},
                          conflict=False)   # git follows the rename and commits the row in the README
        self.assertEqual(left, [])
        self.assertFalse((self.root / f"{folder}.md").exists())
        self.assertNotIn("| B |", (self.root / folder / "README.md").read_text(encoding="utf-8"))
        rows = [p.read_text(encoding="utf-8") for p in (self.root / folder).glob("2026-12-24-*.md")]
        self.assertEqual([r.splitlines()[-1] for r in rows], ["| 2026-12-24 | B |"])

    def test_first_mechanical_corrections_of_a_module(self):
        folder, a = "10-revisoes-de-requisitos/08-x/correcoes-mecanicas", self.dec(901, "A")
        left = self.merge({self.DEC.master: self.old(a)}, {f"{folder}.md": "# C\n\n| Data | Item |\n|---|---|\n| 2026-12-24 | B |\n"},
                          self.new(a), conflict=False)
        self.assertEqual(left, [])
        self.assertEqual(rg.registros.problems(self.root), [])
        self.assertEqual(len(list((self.root / folder).glob("2026-12-24-*.md"))), 1)


if __name__ == "__main__":
    unittest.main()
