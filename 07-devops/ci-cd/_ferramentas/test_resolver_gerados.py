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

    def merge(self, base, branch, main):
        self.commit(base)
        self.git("checkout", "-q", "-b", "branch")
        self.commit(branch)
        self.git("checkout", "-q", "main")
        self.commit(main)
        self.git("checkout", "-q", "branch")
        self.assertNotEqual(self.git("merge", "--no-edit", "main", ok=False).returncode, 0)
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

    def test_real_change_on_both_sides_stays_marked(self):
        left = self.merge(
            {SHOTS: shots([{"arquivo": "a", "sha": "1"}], "2026-12-01")},
            {SHOTS: shots([{"arquivo": "a", "sha": "2"}], "2026-12-02")},
            {SHOTS: shots([{"arquivo": "a", "sha": "3"}])})
        self.assertEqual(left, [SHOTS])
        self.assertIn("<<<<<<<", (self.root / SHOTS).read_text())

    def test_matrix_loses_the_column_and_keeps_the_branch_row(self):
        old = "| RF-X-A-001 | Um \\| dois | web | C | R | A | T |"
        new = "| RF-X-A-002 | Novo | web | C | R | A | T |"
        left = self.merge(
            {rg.MATRIX: matrix([old + " NI |"])},
            {rg.MATRIX: matrix([old + " EA 1/2 |", new + " NI |"])},
            {rg.MATRIX: matrix([old], test=False)})
        self.assertEqual(left, [])
        self.assertEqual((self.root / rg.MATRIX).read_text(encoding="utf-8"), matrix([old, new], test=False))


if __name__ == "__main__":
    unittest.main()
