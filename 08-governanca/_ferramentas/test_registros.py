"""Tests for the registers with one file per record (DEC-1360).

    python3 -I 08-governanca/_ferramentas/test_registros.py
"""
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder out of the path
import registros as rg  # noqa: E402


class SplitTest(unittest.TestCase):
    def test_questions_get_the_subject_and_lose_the_anchor(self):
        text = ("# Q\n\n[PQ-001](#pq-001)\n\n## Todas\n\n### 1. Produto e visão\n\n| PQ | Pergunta | Origem | Bloqueia | Prioridade |\n|---|---|---|---|---|\n"
                '| PQ-001 <a id="pq-001"></a> | Quem? Ver [ata](../a.md) e [PQ-002](#pq-002) | VIS | F0 | Alta |\n\n'
                "## Encaminhadas\n\n| PQ | Proposta em | Falta |\n|---|---|---|\n| PQ-001 | ADR-1 | — |\n"
                "| PQ-002 | Sem seção | TAR-P-01 | Sim | F1 | Baixa |\n")
        body, files = rg.split("PQ", text)
        folder = rg.REGISTERS["PQ"].folder
        self.assertEqual(files[f"{folder}/PQ-001.md"].splitlines()[-1],
                         "| PQ-001 | Produto e visão | Quem? Ver [ata](../../a.md) e [PQ-002](PQ-002.md) | VIS | — | F0 | Alta |")
        self.assertEqual(files[f"{folder}/PQ-002.md"].splitlines()[-1],
                         "| PQ-002 | Tarefas e calendário | Sem seção | TAR-P-01 | Sim | F1 | Baixa |")
        self.assertEqual(body, "# Q\n\n[PQ-001](perguntas/PQ-001.md)\n\n## Encaminhadas\n\n| PQ | Proposta em | Falta |\n|---|---|---|\n| PQ-001 | ADR-1 | — |\n")
        self.assertEqual(rg.split("PQ", body), (body, {}))

    def test_divergences_get_the_module_and_keep_the_notes(self):
        text = ("# D\n\n## Módulo 03 — saúde\n\nNota.\n\n| ID | Tipo |\n|---|---|\n| DIV-001 | texto | a\\|b | B | hoje | aberta | — | — |\n"
                "\n## Histórico: módulo 01\n\n| ID | Tipo |\n|---|---|\n| DIV-H01 | texto | A | B | decidida | DEC-1 |\n")
        body, files = rg.split("DIV", text)
        rows = [f.splitlines()[-1] for f in files.values()]
        self.assertEqual(rows, ["| DIV-001 | 03-saude-e-exercicios | texto | a\\|b | B | hoje | aberta | — | — |",
                                "| DIV-H01 | 01-identidade-e-familia (histórico) | texto | A | B | — | decidida | DEC-1 | — |"])
        self.assertEqual(body, "# D\n\n## Módulo 03 — saúde\n\nNota.\n")

    def test_module_without_a_folder_keeps_the_number(self):
        with mock.patch.object(rg, "ROOT", Path("/nonexistent")):
            _, files = rg.split("DIV", "## Módulo 09 — novo\n\n| ID | Tipo |\n|---|---|\n| DIV-900 | texto | A | B | hoje | aberta | — | — |\n")
        self.assertIn("| DIV-900 | 09 | texto |", files[f"{rg.REGISTERS['DIV'].folder}/DIV-900.md"])


class ProblemsTest(unittest.TestCase):
    ROW = "| {} | 2026-12-24 | {} | web | Thread | vigente | perene |"

    def found(self, files):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for path, text in files.items():
                (root / path).parent.mkdir(parents=True, exist_ok=True)
                (root / path).write_text(text, encoding="utf-8")
            return rg.problems(root)

    def test_valid_register(self):
        dec = rg.REGISTERS["DEC"]
        self.assertEqual(self.found({f"{dec.folder}/DEC-901.md": rg.render("DEC", [self.ROW.format("DEC-901", "A")])}), [])

    def test_each_problem_is_reported(self):
        dec = rg.REGISTERS["DEC"]
        a, b = self.ROW.format("DEC-901", "A"), self.ROW.format("DEC-901", "B")
        cases = {
            "two records with one id": {f"{dec.folder}/DEC-901.md": rg.render("DEC", [a, b])},
            "file with another id": {f"{dec.folder}/DEC-902.md": rg.render("DEC", [a])},
            "row back in the old table": {dec.master: rg.render("DEC", [a])},
            "id already archived": {f"{dec.folder}/DEC-901.md": rg.render("DEC", [a]), rg.ARCHIVE: a + "\n"},
            "missing column": {f"{dec.folder}/DEC-901.md": rg.render("DEC", [a.replace("| web ", "")])},
        }
        for name, files in cases.items():
            with self.subTest(name):
                self.assertTrue(self.found(files))


if __name__ == "__main__":
    unittest.main()
