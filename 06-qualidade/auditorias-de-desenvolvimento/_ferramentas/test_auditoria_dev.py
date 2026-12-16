"""Tests for how the development audit reads scenario citations in captures (`cita`, test case evidence).

    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/test_auditoria_dev.py
"""
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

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


class CapturasDeEstadoTest(unittest.TestCase):
    """Design adherence compares state captures; what an end-to-end run captured only proves the run (ADR-0066)."""

    def test_e2e_run_capture_is_left_out_when_the_state_has_a_state_capture(self):
        cs = [{"arquivo": "and-x-compact.png", "tipo": "imagem", "origem": "maestro"},
              {"arquivo": "and-x-compact-nativo.png", "tipo": "imagem", "origem": "roborazzi"}]
        self.assertEqual([c["arquivo"] for c in ad.capturas_de_estado(cs)], ["and-x-compact-nativo.png"])

    def test_playwright_e2e_capture_is_left_out_too(self):
        cs = [{"arquivo": "web-x-compact-e2e.png", "tipo": "imagem", "origem": "playwright-e2e"},
              {"arquivo": "web-x-compact.png", "tipo": "imagem", "origem": "playwright"}]
        self.assertEqual([c["arquivo"] for c in ad.capturas_de_estado(cs)], ["web-x-compact.png"])

    def test_a_state_still_without_state_capture_keeps_the_run_capture_until_it_has_one(self):
        cs = [{"arquivo": "ios-x-compact.png", "tipo": "imagem", "origem": "maestro"}]
        self.assertEqual(ad.capturas_de_estado(cs), cs)
        self.assertTrue(ad.so_captura_de_execucao(cs))

    def test_a_state_with_state_capture_is_not_flagged(self):
        cs = [{"arquivo": "ios-x-compact-nativo.png", "tipo": "imagem", "origem": "swift-snapshot-testing"}]
        self.assertFalse(ad.so_captura_de_execucao(cs))

    def test_videos_do_not_count_as_state_captures(self):
        cs = [{"arquivo": "and-x.mp4", "tipo": "video", "origem": "maestro"},
              {"arquivo": "and-x-compact-nativo.png", "tipo": "imagem", "origem": "roborazzi"}]
        self.assertEqual([c["arquivo"] for c in ad.capturas_de_estado(cs)], ["and-x-compact-nativo.png"])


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


class FaltaDaDecisaoTest(unittest.TestCase):
    """An entry of config.json stands only on a decision still in force; an archived one no longer is."""

    ARQUIVADAS = ("| DEC-901 | 2026-12-12 | Adia o `a\\|b` | config | Thread | vigente | temporária até módulo 00 fechado "
                  "| 2026-12-14 | módulo 00 fechado (informado) |\n")

    def falta(self, dec):
        with tempfile.TemporaryDirectory() as raiz, mock.patch.object(ad, "R", raiz):
            arq = Path(raiz) / ad.DECISOES_ARQUIVADAS_MD
            arq.parent.mkdir(parents=True)
            arq.write_text(self.ARQUIVADAS, encoding="utf-8")
            return ad.falta_da_decisao(dec)

    def test_archived_decision_says_when_and_why_it_stopped_counting(self):
        texto = self.falta("DEC-901")
        self.assertIn("arquivada em 2026-12-14 (módulo 00 fechado (informado))", texto)

    def test_unknown_decision_points_to_the_register(self):
        self.assertEqual(self.falta("DEC-902"), f"DEC-902 não está em {ad.DECISOES_MD}")

    def test_archived_decision_still_blocks(self):
        cfg = {"adiamentos": [{"rf": RF_A, "verificacoes": ["criterios"], "decisao": "DEC-901", "gatilho": "x"}]}
        with mock.patch.object(ad, "config", return_value=cfg), mock.patch.object(ad, "decisoes_registradas", return_value=set()):
            regras = ad.regras_de_cobranca("00-x")
        self.assertEqual(regras["adiamentos"], {})
        self.assertEqual(len(regras["erros"]), 1)


class EstadoDoModuloTest(unittest.TestCase):
    """O que é do módulo inteiro só bloqueia o PR que toca algum RF dele (DEC-478)."""

    def estado(self, tocados, mudou_config=False):
        return ad.estado_do_modulo("04-x", ["config.json: erro"], ["TEXTO:a.b"], tocados, mudou_config)

    def test_without_touched_rf_the_module_debt_is_only_a_warning(self):
        bloqueios, avisos = self.estado([])
        self.assertEqual(bloqueios, [])
        self.assertEqual(len(avisos), 2)
        self.assertIn("TEXTO:a.b", avisos[1])

    def test_with_a_touched_rf_it_still_blocks(self):
        bloqueios, avisos = self.estado(["RF-X-Y-001"])
        self.assertEqual(len(bloqueios), 2)
        self.assertEqual(avisos, [])

    def test_a_config_changed_by_the_pr_still_blocks_without_touched_rf(self):
        bloqueios, avisos = self.estado([], mudou_config=True)
        self.assertEqual(bloqueios, ["config.json: erro"])
        self.assertEqual(len(avisos), 1)


class RfsCitadosTest(unittest.TestCase):
    """Only the rows regenerated by `validacao.py indice --matriz` stop counting as touched by the pull request."""

    MATRIZ = "06-qualidade/rastreabilidade/README.md"
    INDICE = "06-qualidade/validacoes/01-identidade-e-familia/README.md"

    def diff(self, arquivo, *linhas):
        return "\n".join([f"diff --git a/{arquivo} b/{arquivo}", f"--- a/{arquivo}", f"+++ b/{arquivo}", "@@ -1 +1 @@",
                          *linhas])

    def test_regenerated_module_index_row_does_not_count(self):
        d = self.diff(self.INDICE, f"-| {RF_A} | Title | automatizado |", f"+| {RF_A} | Title | automatizado, revalidar |")
        self.assertEqual(ad.rfs_citados(d), set())

    def test_matrix_row_with_only_the_test_column_changed_does_not_count(self):
        d = self.diff(self.MATRIZ, f"-| {RF_A} | Title | and | AUT 1/1 |", f"+| {RF_A} | Title | and | AUT 1/1 revalidar |")
        self.assertEqual(ad.rfs_citados(d), set())

    def test_matrix_row_with_another_column_changed_counts(self):
        d = self.diff(self.MATRIZ, f"-| {RF_A} | Title | and | AUT 1/1 |", f"+| {RF_A} | Title | and, web | AUT 1/1 |")
        self.assertEqual(ad.rfs_citados(d), {RF_A})

    def test_new_matrix_row_counts(self):
        self.assertEqual(ad.rfs_citados(self.diff(self.MATRIZ, f"+| {RF_A} | Title | and | |")), {RF_A})

    def test_every_other_file_counts(self):
        for arquivo in ("06-qualidade/validacoes/01-identidade-e-familia/sobre-o-app/record.md", "codigo/apps/web-app/a.test.ts",
                        "05-design/telas/3-aprovado/x/README.md", "codigo/contratos/family/commands/X.v1.json",
                        "06-qualidade/validacoes/README.md"):
            with self.subTest(arquivo):
                self.assertEqual(ad.rfs_citados(self.diff(arquivo, f"+text {RF_B}")), {RF_B})

    def test_file_after_the_index_still_counts_and_removed_lines_do_not(self):
        d = self.diff(self.INDICE, f"+| {RF_A} |") + "\n" + self.diff("codigo/a.ts", f"+// {RF_B}", "-// RF-IDF-EXEMPLO-001")
        self.assertEqual(ad.rfs_citados(d), {RF_B})


if __name__ == "__main__":
    unittest.main()
