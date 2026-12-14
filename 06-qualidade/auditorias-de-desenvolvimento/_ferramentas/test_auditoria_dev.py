"""Tests for how the development audit reads scenario citations in captures (`cita`, test case evidence).

    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/test_auditoria_dev.py
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder out of the path
import auditoria_dev as ad  # noqa: E402

RF_A, RF_B = "RF-IDF-SOBRE-006", "RF-IDF-SOBRE-001"


class CitaTest(unittest.TestCase):
    def test_scoped_citation_counts_for_its_rf(self):
        item = {"rfs": [RF_A, RF_B], "criterios": [f"{RF_A}:C01"]}
        self.assertTrue(ad.cita(item, RF_A, "C01"))

    def test_scoped_citation_does_not_count_for_another_rf(self):
        item = {"rfs": [RF_A, RF_B], "criterios": [f"{RF_A}:C01"]}
        self.assertFalse(ad.cita(item, RF_B, "C01"))

    def test_scoped_citation_on_single_rf_item(self):
        self.assertTrue(ad.cita({"rfs": [RF_A], "criterios": [f"{RF_A}:C02"]}, RF_A, "C02"))

    def test_bare_citation_counts_when_the_item_has_one_rf(self):
        self.assertTrue(ad.cita({"rfs": [RF_A], "criterios": ["C03"]}, RF_A, "C03"))

    def test_bare_citation_is_ambiguous_when_the_item_has_several_rfs(self):
        self.assertFalse(ad.cita({"rfs": [RF_A, RF_B], "criterios": ["C03"]}, RF_A, "C03"))

    def test_other_scenario_does_not_count(self):
        self.assertFalse(ad.cita({"rfs": [RF_A], "criterios": [f"{RF_A}:C01", "C01"]}, RF_A, "C02"))


class EvidenciaScreenshotTest(unittest.TestCase):
    """A roteiro capture citing `RF-…:Cnn` proves the screenshot layer of that case (the bug: only bare `Cnn` counted)."""

    def setUp(self):
        ad.R = ad.raiz()
        ad.carregar_modulos()

    def rf(self):
        hist = ("Cenário: Ver a tela\n  Dado algo\n  Quando abro\n  Então vejo\n\n"
                "Cenário: Fechar\n  Dado algo\n  Quando fecho\n  Então some\n")
        bloco = ("**Casos de teste**\n\n| Caso de teste | Unitário | Mockado | Screenshot | E2E |\n|---|---|---|---|---|\n"
                 "| C01 Ver a tela |  |  | and |  |\n| C02 Fechar | and |  |  |  |\n")
        return {"id": RF_A, "historia": hist, "casos_bloco": bloco, "comps_abrev": ["and"], "casos_aprovados": True}

    def test_scoped_capture_proves_the_screenshot_case(self):
        caps = [{"plataforma": "and", "tipo": "imagem", "rfs": [RF_A, RF_B], "criterios": [f"{RF_A}:C01"]}]
        ev = ad.evidencia_casos(self.rf(), [], caps, set(), [])
        self.assertNotIn(("C01", "screenshot"), {(f["caso"], f["camada"]) for f in ev["faltas"]})

    def test_capture_of_another_rf_does_not_prove_it(self):
        caps = [{"plataforma": "and", "tipo": "imagem", "rfs": [RF_A, RF_B], "criterios": [f"{RF_B}:C01"]}]
        ev = ad.evidencia_casos(self.rf(), [], caps, set(), [])
        self.assertIn(("C01", "screenshot"), {(f["caso"], f["camada"]) for f in ev["faltas"]})


if __name__ == "__main__":
    unittest.main()
