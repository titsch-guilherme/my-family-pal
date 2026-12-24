"""Tests for the generated index of the logs (DEC-1360).

    python3 -I 07-devops/ci-cd/_ferramentas/test_indice_de_logs.py
"""
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder out of the path
import indice_de_logs as il  # noqa: E402


class IndexTest(unittest.TestCase):
    def rows(self, **logs):
        with tempfile.TemporaryDirectory() as folder:
            for name, text in logs.items():
                path = Path(folder, il.MEMORY, name.replace("__", "/") + ".md")
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(text, encoding="utf-8")
            return [line for line in il.render(Path(folder)).splitlines() if line.startswith("| 2026")]

    def test_the_summary_wins_over_the_title(self):
        rows = self.rows(**{"logs__2026-12-24-a": '---\nstatus: ativo\nresumo: "Diz \\"oi\\": PR 1"\n---\n# 2026-12-24: Título\n'})
        self.assertEqual(rows, ['| 2026-12-24 | Diz "oi": PR 1 | [log](logs/2026-12-24-a.md) | ativo |'])

    def test_a_log_without_summary_or_front_matter_still_appears(self):
        self.assertEqual(self.rows(**{"logs__2026-12-24-a": "# 2026-12-24: Título\n"}), ["| 2026-12-24 | Título | [log](logs/2026-12-24-a.md) | ativo |"])

    def test_an_unquoted_summary_keeps_its_text(self):
        rows = self.rows(**{"logs__2026-12-24-a": "---\nresumo: Entrega do PR #12 na web\n---\n# T\n"})
        self.assertIn("| Entrega do PR #12 na web |", rows[0])

    def test_newest_first_and_the_archive_is_included(self):
        rows = self.rows(**{"arquivo__2026__2026-12-01-b": "---\nstatus: consolidado\n---\n# B\n", "logs__2026-12-24-a": "# A\n"})
        self.assertEqual([r.split(" | ")[0] for r in rows], ["| 2026-12-24", "| 2026-12-01"])
        self.assertIn("[log](arquivo/2026/2026-12-01-b.md) | consolidado |", rows[1])

    def test_a_pipe_in_the_text_does_not_break_the_table(self):
        self.assertIn(r"| a \| b \| c |", self.rows(**{"logs__2026-12-24-a": '---\nresumo: "a | b \\\\| c"\n---\n'})[0])


if __name__ == "__main__":
    unittest.main()
