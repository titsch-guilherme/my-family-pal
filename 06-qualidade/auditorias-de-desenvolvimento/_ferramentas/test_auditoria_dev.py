"""Tests for how the development audit reads scenario citations in captures (`cita`, test case evidence).

    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/test_auditoria_dev.py
"""
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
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


class CaptureScriptChargeTest(unittest.TestCase):
    """`pronto` asks for a capture item per RF, screen and platform, unless a decision waives it."""

    RULES = {"telas": {"Wide": {"plataformas": ["web"]}}, "sem_visual": {"RF-APP-NAV-003": "DEC-042"}}

    def charged(self, rid, screen="Nav", platform="and", deferred=()):
        return ad.roteiro_cobrado(rid, screen, platform, self.RULES, deferred)

    def test_a_requirement_with_a_screen_is_charged(self):
        self.assertTrue(self.charged("RF-APP-NAV-001"))

    def test_a_requirement_decided_as_not_visual_is_not_charged(self):
        self.assertFalse(self.charged("RF-APP-NAV-003"))

    def test_deferred_screen_and_other_platform_are_not_charged(self):
        self.assertFalse(self.charged("RF-APP-NAV-001", deferred=("Nav",)))
        self.assertFalse(self.charged("RF-APP-NAV-001", screen="Wide"))
        self.assertTrue(self.charged("RF-APP-NAV-001", screen="Wide", platform="web"))


class EstadoDoModuloTest(unittest.TestCase):
    """Sem RF tocado, só bloqueia o que o próprio PR muda no módulo; a dívida de antes vira aviso (DEC-478)."""

    def estado(self, tocados=(), mudou_config=False, do_pr=()):
        return ad.estado_do_modulo("04-x", ["config.json: erro"], ["TELA:A", "TEXTO:a.b"], list(tocados), mudou_config, set(do_pr))

    def test_debt_older_than_the_pr_is_only_a_warning(self):
        bloqueios, avisos = self.estado()
        self.assertEqual(bloqueios, [])
        self.assertEqual(len(avisos), 3)

    def test_a_stamped_item_changed_by_the_pr_blocks_and_the_others_warn(self):
        bloqueios, avisos = self.estado(do_pr=["TEXTO:a.b"])
        self.assertEqual(len(bloqueios), 1)
        self.assertIn("TEXTO:a.b", bloqueios[0])
        self.assertEqual(len(avisos), 2)

    def test_with_a_touched_rf_everything_blocks(self):
        bloqueios, avisos = self.estado(tocados=["RF-X-Y-001"])
        self.assertEqual(len(bloqueios), 3)
        self.assertEqual(avisos, [])

    def test_a_config_changed_by_the_pr_blocks(self):
        self.assertEqual(self.estado(mudou_config=True)[0], ["config.json: erro"])


class RfsPeloComponenteTest(unittest.TestCase):
    """DEC-480 covers the shared apps only: a change in a service still touches the RFs that use it."""

    RFS = [{"id": "RF-X-A-001", "componentes": ["servico-x", "web-app"]}, {"id": "RF-X-A-002", "componentes": ["web-app"]}]

    def test_a_shared_app_makes_neighbours(self):
        self.assertEqual(ad.rfs_pelo_componente(self.RFS, ["web-app"]), ([], ["RF-X-A-001", "RF-X-A-002"]))

    def test_a_service_touches_the_rfs_that_use_it(self):
        self.assertEqual(ad.rfs_pelo_componente(self.RFS, ["servico-x", "web-app"]), (["RF-X-A-001"], []))

    def test_a_component_the_module_does_not_use_changes_nothing(self):
        self.assertEqual(ad.rfs_pelo_componente(self.RFS, ["app-ios"]), ([], []))


class DividaDoComponenteTest(unittest.TestCase):
    """DEC-480: sharing a component with the PR only warns; a failing test still blocks."""

    COBRADOS = ["suíte web-app/goals: resultado velho (gerado em abc; a pasta mudou depois)",
                "suíte web-app/ui: 2 teste(s) falhando",
                "RF-X-A-001: falta captura `a` (Web)", "RF-X-A-001: falta captura `b` (Web)", "RF-X-A-002: falta captura `c` (Web)"]

    def divida(self, falhas):
        return ad.divida_do_componente("04-x", self.COBRADOS, falhas, ["RF-X-A-001", "RF-X-A-002"], ["web-app"])

    def test_what_was_already_missing_only_warns(self):
        bloqueios, avisos = self.divida([])
        self.assertEqual(bloqueios, [])
        self.assertIn("5 pendência(s) nos 2 RF(s)", avisos[1])
        self.assertIn("RF-X-A-001 2, RF-X-A-002 1", avisos[1])

    def test_a_failing_test_blocks(self):
        bloqueios, avisos = self.divida([self.COBRADOS[1]])
        self.assertEqual(bloqueios, [self.COBRADOS[1]])
        self.assertIn("4 pendência(s)", avisos[1])

    def test_the_author_is_told_to_cite_the_rf_when_the_change_is_of_the_module(self):
        self.assertIn("cite o RF", self.divida([])[1][0])


class ItensMudadosPeloPrTest(unittest.TestCase):
    ITENS = ["DADOS", "ROTEIRO", "TELA:Chat", "TELA:Saiu", "TEXTO:a.b", "TEXTO:a.c", "TEXTO:a.novo"]

    def mudados(self, alterados, textos_base=None):
        textos = {"a.b": {"pt-BR": "Novo"}, "a.c": {"pt-BR": "Igual"}, "a.novo": {"pt-BR": "X"}}
        base = textos if textos_base is None else textos_base
        return ad.itens_mudados_pelo_pr("04-x", self.ITENS, set(alterados), {"Chat": "telas/Chat/p.html"}, "dados/04.json", base, textos)

    def test_nothing_of_the_package_in_the_diff(self):
        self.assertEqual(self.mudados(["outro.md", ad.CATALOGO_JSON]), set())

    def test_only_the_texts_that_differ_from_the_base_count(self):
        base = {"a.b": {"pt-BR": "Velho"}, "a.c": {"pt-BR": "Igual"}}
        self.assertEqual(self.mudados([ad.CATALOGO_JSON], base), {"TEXTO:a.b", "TEXTO:a.novo"})

    def test_files_of_screens_route_and_sample_data_count(self):
        self.assertEqual(self.mudados(["telas/Chat/p.html", "telas/Saiu/p.html", "dados/04.json", f"{ad.pasta_mod('04-x')}/roteiro-de-captura.json"]),
                         {"TELA:Chat", "TELA:Saiu", "DADOS", "ROTEIRO"})

    def test_changing_the_stamp_or_the_config_counts_for_every_item(self):
        for f in ("pacote.json", "config.json"):
            self.assertEqual(self.mudados([f"{ad.pasta_mod('04-x')}/{f}"]), set(self.ITENS))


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


class TestesExecutarTest(unittest.TestCase):
    def test_a_suite_that_stops_before_writing_its_result_does_not_keep_the_previous_one(self):
        """`rodar.sh` exits before Maestro runs (no test key, simulator keyboard): an old green file must not pass the gate."""
        xml = '<testsuites><testsuite><testcase name="ok"/></testsuite></testsuites>'
        with tempfile.TemporaryDirectory() as pasta, mock.patch.object(ad, "R", pasta), \
                mock.patch.object(ad, "rr", SimpleNamespace(resolver_modulo=lambda m: m), create=True), \
                mock.patch.object(ad, "sha_atual", return_value="abc"), mock.patch("builtins.print"):
            resultado = Path(pasta, ad.pasta_mod("01-x"), ad.LOCAL, "testes", "app-ios__maestro.xml")
            for comando, existe in ((f"echo '{xml}' > \"{{saida}}\"", True), ("exit 2", False)):
                suite = {"componente": "app-ios", "nome": "maestro", "pasta": ".", "comando": comando}
                with mock.patch.object(ad, "config", return_value={"suites": [suite]}):
                    ad.cmd_testes(SimpleNamespace(modulo="01-x", executar=True, componentes=None))
                self.assertEqual(resultado.exists(), existe)


class PastaImagensTest(unittest.TestCase):
    """Audit images live outside the repository, one folder per worktree (DEC-602)."""

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.base = Path(tmp.name).resolve()
        self.clone = self.base / "my-family-pal"
        self.tree = self.clone / ".claude" / "worktrees" / "thread-a"
        self.git("init", "-q", str(self.clone), cwd=self.base)
        self.git("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "--allow-empty", "-m", "x")
        self.git("worktree", "add", "-q", str(self.tree))
        env = {k: v for k, v in os.environ.items() if k != "MFP_AUDIT_IMAGES"}
        for p in (mock.patch.object(ad, "R", str(self.tree)), mock.patch.dict(os.environ, env, clear=True)):
            p.start()
            self.addCleanup(p.stop)
        self.local = self.tree / ad.pasta_mod("01-x") / ad.LOCAL
        self.destino = self.base / ad.PASTA_IMAGENS / "thread-a" / "01-x" / "midia"

    def git(self, *args, cwd=None):
        subprocess.run(["git", *args], cwd=cwd or self.clone, check=True, capture_output=True)

    def test_a_worktree_writes_beside_the_main_clone_and_the_report_reads_through_the_link(self):
        self.assertEqual(Path(ad.caminho_midia("01-x", "a.png")), self.destino / "a.png")
        (self.destino / "a.png").write_bytes(b"1")
        self.assertEqual((self.local / "midia" / "a.png").read_bytes(), b"1")

    def test_old_local_images_are_moved_and_the_newer_one_wins(self):
        (self.local / "midia").mkdir(parents=True)
        self.destino.mkdir(parents=True)
        for pasta, nome, texto, quando in ((self.local / "midia", "only.png", b"old", 1), (self.local / "midia", "late.png", b"new", 9),
                                           (self.local / "midia", "early.png", b"old", 1), (self.destino, "late.png", b"old", 5),
                                           (self.destino, "early.png", b"new", 5)):
            (pasta / nome).write_bytes(texto)
            os.utime(pasta / nome, (quando, quando))
        ad.pasta_imagens("01-x", "midia")
        self.assertTrue((self.local / "midia").is_symlink())
        self.assertEqual({p.name: p.read_bytes() for p in self.destino.iterdir()}, {"only.png": b"old", "late.png": b"new", "early.png": b"new"})

    def test_the_environment_variable_wins(self):
        with mock.patch.dict(os.environ, {"MFP_AUDIT_IMAGES": str(self.base / "other")}):
            self.assertEqual(Path(ad.pasta_imagens("01-x", "design")), self.base / "other" / "thread-a" / "01-x" / "design")


if __name__ == "__main__":
    unittest.main()
