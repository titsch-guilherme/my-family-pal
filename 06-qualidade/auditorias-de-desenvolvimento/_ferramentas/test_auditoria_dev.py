"""Tests for how the development audit reads scenario citations in captures (`cita`, test case evidence).

    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/test_auditoria_dev.py
"""
import glob
import json
import os
import signal
import subprocess
import sys
import tempfile
import time
import tokenize
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder out of the path
import auditoria_dev as ad  # noqa: E402
import cobertura_e2e  # noqa: E402
import jornadas_do_pr  # noqa: E402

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
        ev = ad.evidencia_casos(self.rf(), [], caps, {}, [])
        self.assertNotIn(("C01", "screenshot"), {(f["caso"], f["camada"]) for f in ev["faltas"]})

    def test_capture_of_another_rf_does_not_prove_it(self):
        caps = [{"plataforma": "and", "tipo": "imagem", "rfs": [RF_A, RF_B], "criterios": [f"{RF_B}:C01"]}]
        ev = ad.evidencia_casos(self.rf(), [], caps, {}, [])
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
        self.assertEqual(self.falta("DEC-902"), f"DEC-902 não está em {ad.DECISOES_DIR}")

    def test_archived_decision_still_blocks(self):
        cfg = {"adiamentos": [{"rf": RF_A, "verificacoes": ["criterios"], "decisao": "DEC-901", "gatilho": "x"}]}
        with mock.patch.object(ad, "config", return_value=cfg), mock.patch.object(ad, "decisoes_registradas", return_value=set()):
            regras = ad.regras_de_cobranca("00-x")
        self.assertEqual(regras["adiamentos"], {})
        self.assertEqual(len(regras["erros"]), 1)

    def test_a_screen_replaced_on_every_platform_is_not_charged(self):
        cfg = {"telas_por_plataforma": [{"tela": "Old", "plataformas": [], "decisao": "DEC-1"}, {"tela": "NoList", "decisao": "DEC-1"}]}
        with mock.patch.object(ad, "config", return_value=cfg), mock.patch.object(ad, "decisoes_registradas", return_value={"DEC-1"}):
            regras = ad.regras_de_cobranca("00-x")
        self.assertEqual(list(regras["telas"]), ["Old"])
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

    def test_an_item_with_the_screen_of_another_module_proves_that_screen(self):
        items = [{"id": "shortcuts", "tela": "compartilhado/NavegacaoPrincipal", "rfs": ["RF-INI-ATALHO-002"], "plataformas": ["and"]}]
        found = ad.itens_da_tela(items, "RF-INI-ATALHO-002", "NavegacaoPrincipal", "and")
        self.assertEqual([i["id"] for i in found], ["shortcuts"])
        self.assertEqual(ad.itens_da_tela(items, "RF-INI-ATALHO-002", "NavegacaoPrincipal", "ios"), [])
        self.assertEqual(ad.itens_da_tela(items, "RF-INI-ATALHO-002", "InicioPainel", "and"), [])


class DeferredCasesTest(unittest.TestCase):
    """A deferral that names cases or components covers only those: the decision is per case, not per requirement."""

    @staticmethod
    def missing(case, component):
        return {"caso": case, "camada": "screenshot", "abrev": component[-3:], "componente": component, "titulo": "x"}

    def deferral(self, **scope):
        return {"rf": RF_A, "verificacoes": ["casos"], "decisao": "DEC-901", "gatilho": "x", **scope}

    def test_only_the_named_case_and_component_are_deferred(self):
        check = {"chave": "casos", "status": ad.AVISO, "detalhe": ""}
        web, android, other = self.missing("C05", "web-app"), self.missing("C05", "app-android"), self.missing("C01", "web-app")
        left = ad.adiar_casos(check, [web, android, other], [self.deferral(casos=["C05"], componentes=["web-app"])])
        self.assertEqual(left, [android, other])
        self.assertEqual(check["status"], ad.AVISO)

    def test_the_check_is_deferred_when_nothing_else_is_missing(self):
        check = {"chave": "casos", "status": ad.AVISO, "detalhe": ""}
        self.assertEqual(ad.adiar_casos(check, [self.missing("C05", "web-app")], [self.deferral(casos=["C05"])]), [])
        self.assertEqual(check["status"], ad.ADIADO)

    def test_a_deferral_without_scope_is_left_to_the_whole_requirement(self):
        check = {"chave": "casos", "status": ad.AVISO, "detalhe": ""}
        web = self.missing("C05", "web-app")
        self.assertEqual(ad.adiar_casos(check, [web], [self.deferral()]), [web])
        self.assertFalse(ad.adiamento_limitado(self.deferral()))

    def test_a_deferral_of_the_journey_still_charges_the_screen_test(self):
        check = {"chave": "casos", "status": ad.AVISO, "detalhe": ""}
        screen, journey = ({**self.missing("C02", "app-ios"), "camada": layer} for layer in ("mockado", "e2e"))
        entry = self.deferral(casos=["C02"], componentes=["app-ios"], camadas=["e2e"])
        self.assertEqual(ad.adiar_casos(check, [screen, journey], [entry]), [screen])
        self.assertEqual(check["status"], ad.AVISO)

    def test_a_layer_is_only_accepted_in_the_cases_check(self):
        ad.carregar_modulos()
        good = self.deferral(camadas=["e2e"])
        cfg = {"adiamentos": [self.deferral(camadas=["jornada"]), {**self.deferral(camadas=["e2e"]), "verificacoes": ["casos", "criterios"]}, good]}
        with mock.patch.object(ad, "config", return_value=cfg), \
                mock.patch.object(ad, "decisoes_registradas", return_value={"DEC-901"}):
            regras = ad.regras_de_cobranca("00-x")
        self.assertEqual(regras["adiamentos"], {RF_A: [good]})
        self.assertEqual(len(regras["erros"]), 2)
        self.assertTrue(ad.adiamento_limitado(good))


class DeferralScopeTest(unittest.TestCase):
    """A base, design or visual deferral that names components covers only them: an iPhone-only decision
    does not waive Android or the web."""

    IOS = {"rf": RF_A, "telas": ["Nav"], "verificacoes": ["base", "design"], "componentes": ["app-ios"],
           "decisao": "DEC-901", "gatilho": "x"}
    WHOLE = {"rf": RF_A, "verificacoes": ["base"], "decisao": "DEC-901", "gatilho": "x"}

    def test_a_scoped_deferral_covers_only_its_component_platform_and_screen(self):
        self.assertTrue(ad.adiamento_cobre(self.IOS, "design", plataforma="ios", tela="Nav"))
        self.assertFalse(ad.adiamento_cobre(self.IOS, "design", plataforma="and", tela="Nav"))
        self.assertFalse(ad.adiamento_cobre(self.IOS, "design", plataforma="ios", tela="Other"))
        self.assertFalse(ad.adiamento_cobre(self.IOS, "visual", plataforma="ios", tela="Nav"))
        self.assertTrue(ad.adiamento_cobre(self.IOS, "base", componente="app-ios"))
        self.assertFalse(ad.adiamento_cobre(self.IOS, "base", componente="app-android"))

    @staticmethod
    def dif(*componentes):
        return {"tipo": "Tela", "artefato": "Nav", "antes": "a" * 8, "depois": "b" * 8, "mudanca": "alterado",
                "componentes": list(componentes)}

    def test_the_base_of_the_named_component_is_deferred_and_the_others_still_owe_it(self):
        check = {"chave": "base", "status": ad.FALHA, "detalhe": ""}
        resto = ad.adiar_base(check, [self.dif("ios", "and"), self.dif("ios")], [self.IOS])
        self.assertEqual(resto, [self.dif("and")])
        self.assertEqual(check["status"], ad.FALHA)
        self.assertIn("DEC-901", check["detalhe"])

    def test_the_base_check_is_deferred_when_only_the_named_component_is_left(self):
        check = {"chave": "base", "status": ad.FALHA, "detalhe": ""}
        self.assertEqual(ad.adiar_base(check, [self.dif("ios")], [self.IOS]), [])
        self.assertEqual(check["status"], ad.ADIADO)

    def test_a_change_that_does_not_name_its_components_is_not_deferred_by_a_scoped_decision(self):
        check = {"chave": "base", "status": ad.FALHA, "detalhe": ""}
        self.assertEqual(ad.adiar_base(check, [self.dif()], [self.IOS]), [self.dif()])

    def test_a_deferral_without_components_is_left_to_the_whole_requirement(self):
        check = {"chave": "base", "status": ad.FALHA, "detalhe": ""}
        self.assertEqual(ad.adiar_base(check, [self.dif("and")], [self.WHOLE]), [self.dif("and")])
        self.assertFalse(ad.adiamento_limitado(self.WHOLE, "base"))
        self.assertTrue(ad.adiamento_limitado(self.IOS, "base"))

    def test_a_criteria_deferral_covers_only_its_component_and_scenarios(self):
        ios = {**self.IOS, "verificacoes": ["casos", "criterios"], "casos": ["C03"]}
        self.assertIs(ad.criterio_adiado([ios], "app-ios", "C03"), ios)
        self.assertIsNone(ad.criterio_adiado([ios], "app-android", "C03"))
        self.assertIsNone(ad.criterio_adiado([ios], "app-ios", "C01"))
        self.assertIsNone(ad.criterio_adiado([{**self.WHOLE, "verificacoes": ["criterios"]}], "app-ios", "C03"))

    def test_components_are_only_accepted_where_the_check_is_per_component(self):
        cfg = {"adiamentos": [{**self.WHOLE, "verificacoes": ["status_teste"], "componentes": ["app-ios"]},
                              {**self.IOS, "componentes": ["app-iphone"]}, self.IOS]}
        with mock.patch.object(ad, "config", return_value=cfg), \
                mock.patch.object(ad, "decisoes_registradas", return_value={"DEC-901"}):
            regras = ad.regras_de_cobranca("00-x")
        self.assertEqual(regras["adiamentos"], {RF_A: [self.IOS]})
        self.assertEqual(len(regras["erros"]), 2)
        self.assertIn("status_teste", regras["erros"][0])
        self.assertIn("app-iphone", regras["erros"][1])


class EstadoDoModuloTest(unittest.TestCase):
    """The package and the config belong to the module: only what the PR changes, or what is of its RFs and screens, blocks."""

    CONFIG = ["config.json `adiamentos` (RF-X-A-001): falta gatilho"]
    PACOTE = ["TELA:Lista", "TELA:Lista-Detalhe", "TEXTO:a.b"]

    def estado(self, escopo=(), mudou_config=False, do_pr=(), inteiro=False):
        return ad.estado_do_modulo("04-x", self.CONFIG, self.PACOTE, set(escopo), mudou_config, set(do_pr), inteiro)

    def test_debt_older_than_the_pr_is_only_a_warning(self):
        bloqueios, avisos = self.estado()
        self.assertEqual(bloqueios, [])
        self.assertEqual(len(avisos), 4)

    def test_a_stamped_item_changed_by_the_pr_blocks_and_the_others_warn(self):
        bloqueios, avisos = self.estado(do_pr=["TEXTO:a.b"])
        self.assertEqual(len(bloqueios), 1)
        self.assertIn("TEXTO:a.b", bloqueios[0])
        self.assertEqual(len(avisos), 3)

    def test_a_screen_of_the_touched_rf_blocks_and_one_with_a_similar_name_does_not(self):
        bloqueios, _ = self.estado(escopo=["Lista"])
        self.assertEqual(len(bloqueios), 1)
        self.assertIn("TELA:Lista mudou", bloqueios[0])

    def test_the_config_blocks_when_the_pr_changes_it_or_it_names_the_rf(self):
        self.assertEqual(self.estado(mudou_config=True)[0], self.CONFIG)
        self.assertEqual(self.estado(escopo=["RF-X-A-001"])[0], self.CONFIG)
        self.assertEqual(self.estado(escopo=["RF-X-A-002"])[0], [])

    def test_the_quality_gate_also_blocks_what_has_no_owner(self):
        bloqueios, _ = self.estado(inteiro=True)
        self.assertEqual(len(bloqueios), 1)
        self.assertIn("TEXTO:a.b", bloqueios[0])


class SuitesDoPrTest(unittest.TestCase):
    WEB, E2E = "codigo/apps/web-app", "codigo/e2e-mobile"

    def suites(self, estados, tocados=(), alterados=("codigo/apps/web-app/src/a.ts",), afetados=("web-app",),
               com_jornada=lambda m: True):
        """`estados`: {(module, suite): (problems, failed)}; a suite named `maestro` lives in the journeys folder."""
        cfgs = {}
        for mod, nome in estados:
            comp, pasta = ("app-ios", self.E2E) if nome == "maestro" else ("web-app", self.WEB)
            cfgs.setdefault(mod, {"suites": []})["suites"].append({"componente": comp, "nome": nome, "pasta": pasta})
        return ad.suites_do_pr(cfgs, list(afetados), set(tocados), set(alterados), lambda m, s: estados[(m, s["nome"])], com_jornada)

    def test_the_module_of_the_touched_rf_owes_every_suite_of_the_component(self):
        e = {("03-a", "ui"): (["03 ui velha"], False), ("03-a", "app"): ([], False), ("01-b", "ui"): (["01 ui velha"], False)}
        self.assertEqual(self.suites(e, tocados=["03-a"]), ["03 ui velha"])

    def test_a_failing_test_of_another_module_blocks(self):
        e = {("03-a", "ui"): ([], False), ("01-b", "ui"): (["01 ui: 1 teste(s) falhando"], True)}
        self.assertEqual(self.suites(e, tocados=["03-a"]), ["01 ui: 1 teste(s) falhando"])

    def test_without_touched_rf_one_current_result_of_the_folder_is_enough(self):
        e = {("03-a", "ui"): (["velha"], False), ("01-b", "ui"): ([], False)}
        self.assertEqual(self.suites(e), [])
        e[("01-b", "ui")] = (["sem resultado"], False)
        self.assertEqual(len(self.suites(e)), 1)

    def test_a_changed_journey_asks_for_the_suite_of_its_module_only(self):
        e = {("01-b", "maestro"): (["01 maestro velha"], False), ("03-a", "maestro"): (["03 maestro velha"], False)}
        self.assertEqual(self.suites(e, alterados=["codigo/e2e-mobile/flows/01-b/x.yaml"], afetados=[]), ["01 maestro velha"])
        self.assertEqual(self.suites(e, alterados=["codigo/e2e-mobile/flows/b/x.yaml"], afetados=[]), ["01 maestro velha"])

    def test_a_journey_of_one_platform_does_not_owe_the_suite_of_the_other(self):
        fluxo = f"{self.E2E}/flows/01-b/x.yaml"
        e = {("01-b", "maestro"): (["01 maestro velha"], False)}   # the suite of iOS

        def run(etiquetas, antes=""):
            with tempfile.TemporaryDirectory() as pasta, mock.patch.object(ad, "R", pasta), mock.patch.object(ad.rr, "R", pasta), \
                    mock.patch.object(ad, "BASE_DO_PR", "base"), mock.patch.object(ad, "git", lambda *a: antes):
                Path(pasta, fluxo).parent.mkdir(parents=True)
                Path(pasta, fluxo).write_text(f"tags:\n  - 01-b\n{etiquetas}---\n- launchApp\n", encoding="utf-8")
                return self.suites(e, alterados=[fluxo], afetados=[])
        self.assertEqual(run("  - and\n"), [])
        for etiquetas, antes in (("  - ios\n", ""), ("  - and\n  - ios\n", ""), ("", ""), ("  - and\n", "tags:\n  - ios\n---\n")):
            self.assertEqual(run(etiquetas, antes), ["01 maestro velha"], (etiquetas, antes))

    def test_the_web_journeys_wait_for_the_merge(self):
        """DEC-663: they open the published app, which does not have the PR yet; only a changed journey owes its run."""
        s = {"componente": "web-app", "nome": "e2e", "pasta": "codigo/e2e-web"}

        def run(alterado):
            return ad.suites_do_pr({"03-a": {"suites": [s]}}, ["web-app"], {"03-a"}, {alterado}, lambda m, x: (["web sem resultado"], False), lambda m: True)
        self.assertEqual(run("codigo/apps/web-app/src/a.ts"), [])
        self.assertEqual(run("codigo/e2e-web/journeys/03-a/01-x.spec.mjs"), ["web sem resultado"])
        self.assertEqual(run("codigo/e2e-mobile/flows/03-a/01-x.yaml"), [])

    def test_the_suite_of_the_journeys_against_dev_is_not_owed_whole(self):
        """DEC-2020: the pull request owes only the journeys its changes pick; the complete run covers the rest."""
        s = {"componente": "app-ios", "nome": "e2e", "pasta": self.E2E, "comando": 'sh scripts/rodar.sh ios 03-a "x"'}
        self.assertEqual(ad.suites_do_pr({"03-a": {"suites": [s]}}, ["app-ios"], {"03-a"}, {f"{self.E2E}/flows/03-a/01-x.yaml"},
                                         lambda m, x: (["03 e2e sem resultado"], True), lambda m: True), [])

    def test_a_module_without_journeys_does_not_owe_the_journey_suite(self):
        """DEC-662: the E2E that does not exist yet waits for the quality gate."""
        e = {("02-c", "maestro"): (["02 maestro sem resultado"], False)}
        self.assertEqual(self.suites(e, tocados=["02-c"], afetados=["app-ios"]), ["02 maestro sem resultado"])
        self.assertEqual(self.suites(e, tocados=["02-c"], afetados=["app-ios"], com_jornada=lambda m: False), [])

    def test_the_journeys_folder_says_if_the_module_has_one(self):
        with tempfile.TemporaryDirectory() as pasta, mock.patch.object(ad, "R", pasta):
            for nome in ("01-b", "c"):
                Path(pasta, self.E2E, "flows", nome).mkdir(parents=True)
                Path(pasta, self.E2E, "flows", nome, "x.yaml").touch()
            Path(pasta, self.E2E, "flows", "04-d").mkdir()
            self.assertEqual([ad.tem_jornada(m) for m in ("01-b", "02-c", "03-a", "04-d")], [True, True, False, False])


class AreasDaSuiteTest(unittest.TestCase):
    """Modules share the app folder but run different tests in it: a result only counts for the area its command runs."""

    AND, IOS = "codigo/apps/app-android", "codigo/apps/app-ios"
    WORKOUTS = "./gradlew --console=plain :feature:workouts:testDebugUnitTest :core:designsystem:testDebugUnitTest -Proborazzi.test.record=true"
    TUDO = "./gradlew --console=plain testMockDebugUnitTest testDebugUnitTest :core:common:test -Proborazzi.test.record=true"

    def setUp(self):
        ad.R = ad.raiz()
        ad.carregar_modulos()

    def areas(self, pasta, comando):
        return ad.areas_da_suite({"pasta": pasta, "comando": comando})

    def test_gradle_tasks_name_their_modules_and_an_unqualified_task_runs_them_all(self):
        self.assertEqual(self.areas(self.AND, self.WORKOUTS), {f"{self.AND}/feature/workouts", f"{self.AND}/core/designsystem"})
        self.assertIsNone(self.areas(self.AND, self.TUDO))

    def test_ios_snapshots_name_their_packages_or_use_the_default_of_the_script(self):
        foods = {f"{self.IOS}/Packages/Features/{x}" for x in ("Foods", "Menu")}
        fim = " scripts/snapshots.sh {saida_dir} {saida}"
        self.assertEqual(self.areas(self.IOS, "MFP_SNAPSHOT_PACKAGES='Foods Menu'" + fim), foods)
        self.assertEqual(self.areas(self.IOS, 'MFP_SNAPSHOT_PACKAGES="${MFP_SNAPSHOT_PACKAGES:-Foods Menu}"' + fim), foods)
        self.assertEqual(self.areas(self.IOS, "MFP_SNAPSHOT_PACKAGES=Home" + fim), {f"{self.IOS}/Packages/Features/Home"})
        self.assertIn(f"{self.IOS}/MyFamilyPalMockTests", self.areas(self.IOS, "MFP_SNAPSHOT_PACKAGES=App" + fim))
        # Core: the design system tests that need UIKit, on the simulator.
        self.assertEqual(self.areas(self.IOS, "MFP_SNAPSHOT_PACKAGES=Core" + fim), {f"{self.IOS}/Packages/Core"})
        self.assertIn(f"{self.IOS}/Packages/Features/Family", self.areas(self.IOS, fim.strip()))

    def test_no_declared_suite_lives_in_a_folder_that_holds_another_component(self):
        """The folder of a suite says which component a PR changes: `codigo` would make every PR a change of the web-app."""
        for arq in sorted(glob.glob(os.path.join(ad.R, ad.pasta_mod("*"), "config.json"))):
            mod = os.path.basename(os.path.dirname(arq))
            for s in ad.config(mod)["suites"]:
                outros = [c for c, raiz in ad.RAIZ_COMP.items() if c != s["componente"] and ad.na_pasta(raiz, s["pasta"])]
                self.assertEqual(outros, [], f"{mod}: {s['componente']}/{s['nome']} in {s['pasta']}")

    def test_a_suite_of_another_kind_runs_its_whole_folder(self):
        self.assertIsNone(self.areas("codigo/apps/web-app", "pnpm vitest run"))

    def suites(self, alterados, **estados):
        """Module 03 is the touched one and runs only workouts; module 02 runs the whole app."""
        cfgs = {m: {"suites": [{"componente": "app-android", "nome": "unit-jvm", "pasta": self.AND, "comando": c}]}
                for m, c in (("02-alimentacao", self.TUDO), ("03-saude", self.WORKOUTS))}
        return ad.suites_do_pr(cfgs, ["app-android"], {"03-saude"}, {f"{self.AND}/{a}" for a in alterados},
                               lambda m, s: estados["m" + m[:2]], lambda m: True)

    def test_a_changed_feature_the_touched_module_does_not_run_still_owes_its_tests(self):
        estados = {"m02": (["02 sem resultado"], False), "m03": ([], False)}
        self.assertEqual(self.suites(["feature/workouts/A.kt"], **estados), [])
        out = self.suites(["feature/workouts/A.kt", "feature/foods/B.kt", "feature/foods/C.kt"], **estados)
        self.assertEqual(len(out), 1)
        self.assertIn("02 sem resultado", out[0])
        self.assertIn("feature/foods/B.kt", out[0])

    def test_a_current_result_that_runs_the_feature_is_enough(self):
        self.assertEqual(self.suites(["feature/foods/B.kt"], m02=([], False), m03=([], False)), [])

    def test_a_readme_owes_nothing(self):
        self.assertEqual(self.suites(["feature/foods/README.md"], m02=(["02 sem resultado"], False), m03=([], False)), [])


class SuiteStateTest(unittest.TestCase):
    """A suite only counts as proof when its command ended well, not only when no test failed."""
    OK, BAD = '<testcase name="a"/>', '<testcase name="b"><failure/></testcase>'

    def state(self, casos, saida):
        s = {"componente": "app-android", "nome": "unit-jvm", "pasta": "codigo/apps/app-android"}
        with tempfile.TemporaryDirectory() as pasta:
            arq = os.path.join(pasta, "s.xml")
            Path(arq).write_text(f"<testsuites><testsuite>{casos}</testsuite></testsuites>", encoding="utf-8")
            Path(arq + ".meta.json").write_text(json.dumps({"sha": "abc", **({} if saida is None else {"codigo_saida": saida})}), encoding="utf-8")
            with mock.patch.object(ad, "arquivo_da_suite", return_value=arq), mock.patch.object(ad, "mudou_desde", return_value=False):
                return ad.estado_da_suite("03-saude", s)

    def test_a_clean_run_is_proof(self):
        self.assertEqual(self.state(self.OK, 0), ([], False))

    def test_a_command_that_failed_blocks_even_when_every_reported_test_passed(self):
        """The Android build broke after 66 tests had been written: exit code 1, no failing test, and the gate passed."""
        out, falhou = self.state(self.OK * 66, 1)
        self.assertEqual(len(out), 1)
        self.assertIn("saída 1", out[0])
        self.assertIn("66 teste(s)", out[0])
        self.assertTrue(falhou)

    def test_a_failing_test_is_reported_once(self):
        out, falhou = self.state(self.OK + self.BAD, 1)
        self.assertEqual(out, ["suíte app-android/unit-jvm (03): 1 teste(s) falhando"])
        self.assertTrue(falhou)

    def test_an_empty_result_is_reported_once_with_the_exit_code(self):
        out, falhou = self.state("", 1)
        self.assertEqual(out, ["suíte app-android/unit-jvm (03): resultado vazio (saída 1)"])
        self.assertTrue(falhou)

    def test_an_empty_result_of_a_command_that_ended_well_is_not_a_failure(self):
        self.assertEqual(self.state("", 0), (["suíte app-android/unit-jvm (03): resultado vazio (saída 0)"], False))


class JourneysOfThePrTest(unittest.TestCase):
    """DEC-2020, DEC-2380: each journey the change picks needs a passing run, valid until its script or its area changes."""

    MOD, SCREEN, APP = "03-a", "codigo/apps/app-android/feature/a", "codigo/apps/app-android"
    FIRST = "/".join(ad.PRIMEIRO_ACESSO)

    def owed(self, status="passou", mudou=(), motivos=(RF_A,), nome=f"[{RF_A}] 01 x", passo="- back", tela=True, primeira=None, linhas=None, titulo=f"[{RF_A}] 01 x", citam=None):
        """`mudou`: files changed after the run "abc"; `primeira`: the sha of the 01/01 run, where nothing changed after "new"."""
        with tempfile.TemporaryDirectory() as raiz:
            for f, texto in (("flows/03-a/01-x.yaml", f'appId: x\nname: "{titulo}"\ntags:\n  - and\n---\n- runFlow: ../../subflows/s.yaml\n'),
                             (f"flows/{self.FIRST}.yaml", 'appId: x\nname: "01 first"\ntags:\n  - and\n---\n- back\n'),
                             ("subflows/s.yaml", f"appId: x\n---\n{passo}\n")):
                p = Path(raiz, "codigo/e2e-mobile", f)
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_text(texto, encoding="utf-8")
            casos = {self.MOD: [{"nome": nome, "status": status, "sha": "abc"}] if status else [],
                     ad.PRIMEIRO_ACESSO[0]: [{"nome": "01 first", "status": "passou", "sha": primeira}] if primeira else []}
            ferramentas = {"jornadas_do_pr": jornadas_do_pr, "cobertura_e2e": cobertura_e2e}

            def changed(sha, pastas):
                dentro = [p for p in pastas if not p.startswith(":(exclude)")]
                fora = [p.removeprefix(":(exclude)") for p in pastas if p.startswith(":(exclude)")]
                return {f for f in mudou if sha != "new" and any(ad.na_pasta(f, p) for p in dentro) and not any(ad.na_pasta(f, p) for p in fora)}

            matriz = [{"rf": RF_A, "modulo": self.MOD, "jornada": "01-x", "plataforma": "and", "situacao": "coberto"}] if linhas is None else linhas
            pastas = ([self.SCREEN], []) if tela else ([self.APP], [f"{self.APP}/feature"])
            ad._app_mudou.cache_clear()
            self.addCleanup(ad._app_mudou.cache_clear)
            with mock.patch.object(ad, "R", raiz), mock.patch.object(ad, "_ferramenta", lambda n, _: ferramentas[n]), \
                    mock.patch.object(ad, "_arquivos_mudados", changed), mock.patch.object(ad, "modulos_que_citam", lambda plat: citam or {}):
                return ad.falta_das_jornadas("and", {(self.MOD, "01-x"): list(motivos)}, matriz,
                                             lambda mod: {"casos_de_jornada": {"app-android": casos[mod]}}, lambda mod, rf: pastas)

    def test_a_passing_run_is_enough(self):
        self.assertEqual(self.owed(), [])

    def test_a_missing_or_failed_run_blocks_and_says_why_the_journey_was_picked(self):
        self.assertEqual(self.owed(status=None), [f"jornada 03/01-x em Android: sem resultado — {RF_A}"])
        self.assertIn("não passou", self.owed(status="falhou")[0])
        self.assertIn("sem resultado", self.owed(nome="another journey")[0])

    def test_a_change_in_the_script_or_in_the_area_after_the_run_outdates_it(self):
        for f in ("codigo/e2e-mobile/flows/03-a/01-x.yaml", "codigo/e2e-mobile/subflows/s.yaml", f"{self.SCREEN}/src/main/A.kt",
                  "codigo/e2e-mobile/scripts/rodar.sh", "codigo/e2e-mobile/config.yaml"):
            self.assertIn("depois da rodada", self.owed(mudou=[f])[0], f)

    def test_another_area_a_test_or_a_document_does_not_outdate_it(self):
        for f in (f"{self.APP}/feature/b/src/main/B.kt", f"{self.SCREEN}/src/test/ATest.kt", f"{self.SCREEN}/README.md",
                  f"{self.APP}/core/common/src/test/CTest.kt", "codigo/e2e-mobile/flows/03-a/02-y.yaml"):
            self.assertEqual(self.owed(mudou=[f]), [], f)

    def test_the_screens_of_other_modules_count_too(self):
        menu, recipes = f"{self.APP}/feature/menu/src/main/M.kt", f"{self.APP}/feature/recipes/src/main/R.kt"
        for passo in ('- tapOn: "Cardápio"', '- tapOn:\n    text: "Cardápio"\n    index: -1',
                      '- runFlow:\n    file: t.yaml\n    env:\n      SECAO: "Cardápio"'):
            self.assertIn("depois da rodada", self.owed(mudou=[menu], passo=passo)[0], passo)
            self.assertEqual(self.owed(mudou=[recipes], passo=passo), [], passo)
        ios = '- runFlow:\n    when:\n      platform: iOS\n    commands:\n      - tapOn: "Cardápio"'
        for passo in ('- assertVisible: "Cardápio"', ios):
            self.assertEqual(self.owed(mudou=[menu], passo=passo), [], passo)
        self.assertIn("depois da rodada", self.owed(mudou=[recipes], citam={RF_A: {f"{self.APP}/feature/recipes"}})[0])

    def test_the_real_journeys_count_the_modules_they_read(self):
        ad.modulos_que_citam.cache_clear()
        e2e = Path(ad.raiz(), ad.JORNADAS_MOBILE)
        for plat, jornada, modulo in (("and", "17-", "menu"), ("ios", "17-", "menu"), ("and", "28-", "menu"), ("and", "30-", "menu"), ("and", "05-", "recipes"),
                                      ("and", "../01-identidade-e-familia/08-", "workouts"), ("and", "../07-inicio/01-", "workouts"), ("and", "../07-inicio/01-", "goals")):
            pasta, _, prefixo = jornada.rpartition("/")
            arq = next((e2e / "flows/02-alimentacao" / pasta).glob(f"{prefixo}*.yaml")).resolve()
            abre = ad.modulos_das_secoes(jornadas_do_pr.percurso(arq, plat)[0], plat, jornadas_do_pr.linhas_da_plataforma)
            self.assertIn(ad.MODULOS_PLAT[plat].format(m=modulo, M=modulo.capitalize()), abre, jornada)
        for plat in ("and", "ios"):
            for m in ad.SECOES.values():
                self.assertTrue(Path(ad.raiz(), ad.MODULOS_PLAT[plat].format(m=m, M=m.capitalize())).is_dir(), (plat, m))

    def test_the_area_counts_even_when_only_a_subflow_picked_the_journey(self):
        self.assertIn("depois da rodada", self.owed(mudou=[f"{self.SCREEN}/src/main/A.kt"], motivos=["passa por `subflows/s.yaml`"])[0])

    def test_common_code_asks_only_for_the_first_access_journey(self):
        core = f"{self.APP}/core/common/src/main/C.kt"
        falta = self.owed(mudou=[core])
        self.assertEqual(len(falta), 1)
        self.assertIn("jornada 01/01-primeiro-acesso em Android: sem resultado", falta[0])
        self.assertIn("03/01-x", falta[0])
        self.assertEqual(self.owed(mudou=[core], primeira="new"), [])
        self.assertIn("depois da rodada", self.owed(mudou=[core], primeira="abc")[0])

    def test_a_journey_without_a_module_of_its_own_is_outdated_by_common_code(self):
        nav = "[RF-APP-NAV-001] 01 x"
        x = {"tela": False, "linhas": [], "titulo": nav, "nome": nav}
        falta = self.owed(mudou=[f"{self.APP}/core/navigation/src/main/N.kt"], **x)
        self.assertEqual(len(falta), 1)
        self.assertIn("jornada 03/01-x", falta[0])
        self.assertEqual(self.owed(mudou=[f"{self.SCREEN}/src/main/A.kt"], **x), [])

    def test_a_journey_whose_module_nobody_declared_is_outdated_by_the_whole_app(self):
        for x in ({"tela": False}, {"linhas": [], "titulo": "01 x", "nome": "01 x"}):
            for f in (f"{self.SCREEN}/src/main/A.kt", f"{self.APP}/core/navigation/src/main/N.kt"):
                self.assertIn("jornada 03/01-x", self.owed(mudou=[f], **x)[0])

    def test_the_title_gives_the_area_when_the_matrix_does_not_know_the_journey(self):
        self.assertIn("depois da rodada", self.owed(mudou=[f"{self.SCREEN}/src/main/A.kt"], linhas=[])[0])

    def test_the_invite_link_script_only_counts_for_a_journey_that_opens_a_link(self):
        script = "codigo/e2e-mobile/scripts/link-do-convite.sh"
        self.assertEqual(self.owed(mudou=[script]), [])
        self.assertIn("depois da rodada", self.owed(mudou=[script], passo="- openLink: x")[0])

    def test_common_code_is_the_app_outside_the_client_modules(self):
        for f, comum in ((f"{self.APP}/core/navigation/src/main/N.kt", True), (f"{self.SCREEN}/src/main/A.kt", False),
                         (f"{self.APP}/core/navigation/src/test/N.kt", False), ("codigo/apps/app-ios/MyFamilyPal/App.swift", False)):
            self.assertEqual(ad.muda_codigo_comum([f], "and"), comum, f)

    def test_what_enters_the_app(self):
        for f, entra in ((f"{self.APP}/app/src/dev/D.kt", True), (f"{self.APP}/gradle/libs.versions.toml", True), (f"{self.SCREEN}/build.gradle.kts", True), (f"{self.APP}/app/src/mock/M.kt", False), (f"{self.APP}/app/src/testDev/T.kt", False),
                         ("codigo/apps/app-ios/Packages/Core/Sources/MFPCommon/A.swift", True), ("codigo/apps/app-ios/Packages/Core/Tests/A.swift", False),
                         ("codigo/apps/app-ios/MyFamilyPalMock/M.swift", False), ("codigo/apps/app-ios/scripts/verify.sh", False)):
            self.assertEqual(ad.codigo_do_app(f), entra, f)


class BatchOfPullRequestsTest(unittest.TestCase):
    """DEC-2382: up to four pull requests run together, and each one enters alone with that evidence."""

    def test_only_what_no_tip_of_the_batch_had_outdates_the_run(self):
        with tempfile.TemporaryDirectory() as raiz:
            def g(*args):
                return subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t", *args], cwd=raiz, check=True, capture_output=True, text=True).stdout.strip()

            def commit(nome, texto):
                Path(raiz, nome).write_text(texto, encoding="utf-8")
                g("add", "-A")
                g("commit", "-qm", f"change {nome}")

            g("init", "-qb", "main")
            Path(raiz, "a").mkdir()
            commit("a/base.txt", "0")
            for pr in ("one", "two"):
                g("checkout", "-qb", pr, "main")
                commit(f"a/{pr}.txt", pr)
            g("checkout", "-qb", "batch", "main")
            for pr in ("one", "two"):
                g("merge", "-q", "--no-ff", "-m", f"{ad.LOTE} {pr}", pr)
            batch = g("rev-parse", "HEAD")

            def outdated():
                for f in (ad._app_mudou, ad.pontas_do_lote):
                    f.cache_clear()
                    self.addCleanup(f.cache_clear)
                with mock.patch.object(ad, "R", raiz):
                    return ad._app_mudou(batch, ("a",))

            g("checkout", "-q", "one")
            self.assertFalse(outdated())
            g("checkout", "-q", "main")
            g("merge", "-q", "--no-ff", "-m", "one enters", "one")
            g("checkout", "-q", "two")
            g("merge", "-q", "-m", "bring main", "main")
            self.assertFalse(outdated())
            commit("a/two.txt", "fixed after the run")
            self.assertTrue(outdated())


    def test_undoing_a_change_the_batch_ran_with_outdates_the_run(self):
        """DIV-2903: without it, the starting `main` and the other pull requests vouch for a state that never ran."""
        with tempfile.TemporaryDirectory() as raiz:
            def g(*args):
                return subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t", *args], cwd=raiz, check=True, capture_output=True, text=True).stdout.strip()

            def commit(nome, texto):
                Path(raiz, nome).unlink() if texto is None else Path(raiz, nome).write_text(texto, encoding="utf-8")
                g("add", "-A")
                g("commit", "-qm", f"change {nome}")

            g("init", "-qb", "main")
            Path(raiz, "a").mkdir()
            for nome in ("a/base.txt", "a/both.txt", "a/main.txt"):
                commit(nome, "1\n2\n3\n4\n5\n")
            g("branch", "old")
            commit("a/main.txt", "only main changed it")
            # `two` leaves from an older main than the one the batch starts from; the order puts `one` and `two` in the middle and at the end.
            for pr, de, both in (("one", "main", "one\n2\n3\n4\n5\n"), ("two", "old", "1\n2\n3\n4\ntwo\n")):
                g("checkout", "-qb", pr, de)
                commit("a/both.txt", both)
                commit(f"a/{pr}.txt", pr)
            g("checkout", "-q", "two")
            commit("a/base.txt", "two")
            g("checkout", "-qb", "batch", "main")
            for pr in ("one", "two"):
                g("merge", "-q", "--no-ff", "-m", f"{ad.LOTE} {pr}", pr)
            batch = g("rev-parse", "HEAD")

            def outdated():
                out = []
                for f in (ad._app_mudou, ad.pontas_do_lote):
                    f.cache_clear()
                    self.addCleanup(f.cache_clear)
                with mock.patch.object(ad, "R", raiz), mock.patch.object(ad, "SIMULADOS", {"and": ("a",)}):
                    out = ad._app_mudou(batch, ("a",)), ad._mock_mudou(batch, "and")
                self.assertEqual(*out)
                return out[0]

            for pr in ("one", "two"):
                g("checkout", "-q", pr)
                self.assertFalse(outdated(), pr)
                commit(f"a/{pr}.txt", None)
                self.assertTrue(outdated(), pr)
                g("reset", "-q", "--hard", "HEAD~1")
            commit("a/base.txt", "1\n2\n3\n4\n5\n")
            self.assertTrue(outdated())
            g("reset", "-q", "--hard", "HEAD~1")
            # What only main changed still counts as before, and so does the other pull request entering as it ran.
            g("merge", "-q", "-m", "bring main", "main")
            self.assertFalse(outdated())
            g("checkout", "-q", "main")
            g("merge", "-q", "--no-ff", "-m", "one enters", "one")
            g("checkout", "-q", "two")
            g("merge", "-q", "-m", "bring main with one", "main")
            self.assertFalse(outdated())
            g("checkout", "-q", "main")
            commit("a/one.txt", None)
            g("checkout", "-q", "two")
            g("merge", "-q", "-m", "main without what one brought", "main")
            self.assertTrue(outdated())


class OtherPlatformScriptTest(unittest.TestCase):
    """DEC-2380: a script changed only for the iPhone owes and expires nothing on Android."""
    F = f"{ad.JORNADAS_MOBILE}/flows/03-a/01-x.yaml"
    BASE = "name: x\ntags:\n  - and\n---\n- back\n- runFlow:\n    when:\n      platform: iOS\n    commands:\n      - tapOn: \"A\"\n"

    def changed(self, texto):
        with tempfile.TemporaryDirectory() as raiz:
            g = lambda *a: subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t", *a], cwd=raiz, check=True, capture_output=True, text=True).stdout.strip()
            p = Path(raiz, self.F)
            p.parent.mkdir(parents=True)
            p.write_text(self.BASE, encoding="utf-8")
            g("init", "-qb", "main")
            g("add", "-A")
            g("commit", "-qm", "base")
            sha = g("rev-parse", "HEAD")
            p.unlink() if texto is None else p.write_text(texto, encoding="utf-8")
            jp = ad._ferramenta("jornadas_do_pr", ad.JORNADAS_DO_PR_PY)
            out = []
            with mock.patch.object(ad, "R", raiz), mock.patch.object(ad.rr, "ler", lambda f: Path(raiz, f).read_text(encoding="utf-8")), \
                    mock.patch.object(ad, "_ferramenta", lambda *_: jp):
                for plat in ("and", "ios"):
                    for f in (ad._app_mudou, ad._igual_na_plataforma, ad.pontas_do_lote):
                        f.cache_clear()
                        self.addCleanup(f.cache_clear)
                    vence = ad._app_mudou(sha, (self.F,), plat=plat)
                    self.assertEqual(vence, bool(ad.jornadas_alteradas({self.F}, sha, plat)))
                    out += [plat] if vence else []
            return out

    def test_only_the_platform_that_runs_the_change_counts_it(self):
        self.assertEqual(self.changed(self.BASE.replace('"A"', '"B"')), ["ios"])
        self.assertEqual(self.changed(self.BASE.replace("  - and\n", "  - and\n  - ios\n")), ["ios"])
        self.assertEqual(self.changed("# note\n" + self.BASE), [])
        self.assertEqual(self.changed(self.BASE.replace("- back", "- hideKeyboard")), ["and", "ios"])

    def test_splitting_a_step_expires_only_the_platform_that_runs_something_else(self):
        block = "- runFlow:\n    when:\n      platform: {}\n    commands:\n      - {}\n"
        split = lambda android, ios: self.BASE.replace("- back\n", block.format("Android", android) + block.format("iOS", ios))
        self.assertEqual(self.changed(split("hideKeyboard", "back")), ["and"])
        self.assertEqual(self.changed(split("back", "hideKeyboard")), ["ios"])
        self.assertEqual(self.changed(split("back", "back")), [])
        self.assertEqual(self.changed(split("hideKeyboard", "scroll")), ["and", "ios"])
        # A line outside the blocks still runs on both, and one more condition may skip the step.
        self.assertEqual(self.changed(split("back", "back") + "- scroll\n"), ["and", "ios"])
        self.assertEqual(self.changed(split("back", "back").replace("platform: Android\n", "platform: Android\n      visible: \"A\"\n")), ["and"])

    def test_a_script_that_is_gone_counts_on_both(self):
        self.assertEqual(self.changed(None), ["and", "ios"])


class AttemptLogTest(unittest.TestCase):
    """DEC-2384: every attempt of a journey is kept, with the reason of the failure."""

    def test_each_run_adds_one_line_per_journey_that_was_asked(self):
        with tempfile.TemporaryDirectory() as pasta, mock.patch.object(ad, "raiz_imagens", return_value=os.path.join(pasta, "shots")), \
                mock.patch.dict(os.environ, {"MFP_ANDROID_DEVICE": "emulator-5554", "MFP_BUILD_S": "95"}):
            xml = os.path.join(pasta, "s.xml")
            Path(xml).write_text('<testsuites><testsuite><testcase name="a" time="61.5"/><testcase name="b" time="9"><failure>Element not found: Salvar'
                                 '</failure></testcase></testsuite></testsuites>', encoding="utf-8")
            meta = {"sha": "abc", "data": "d", "codigo_saida": 1}
            self.assertEqual(ad.registrar_tentativas(xml, meta, "app-android", {"a", "b", "c"}), 3)
            self.assertEqual(ad.registrar_tentativas(os.path.join(pasta, "none.xml"), meta, "app-android", {"a"}), 1)
            linhas = [json.loads(l) for l in Path(pasta, "shots", ad.TENTATIVAS).read_text(encoding="utf-8").splitlines()]
        self.assertEqual([(l["jornada"], l["resultado"], l["tempo_s"], l["motivo"]) for l in linhas],
                         [("a", "passou", 61.5, ""), ("b", "falhou", 9.0, "Element not found: Salvar"),
                          ("c", "sem resultado", 0.0, "o comando saiu com 1"), ("a", "sem resultado", 0.0, "o comando saiu com 1")])
        self.assertEqual({(l["aparelho"], l["build_s"], l["sha"]) for l in linhas}, {("emulator-5554", 95, "abc")})


class KeptFailureTest(unittest.TestCase):
    """DEC-2384: running a journey again does not erase the proof of why it failed before."""

    def test_only_a_failed_run_is_kept_and_the_oldest_go(self):
        with tempfile.TemporaryDirectory() as pasta, mock.patch.object(ad, "raiz_imagens", return_value=os.path.join(pasta, "shots")), \
                mock.patch.object(ad, "FALHAS_GUARDADAS", 2):
            saida, xml = Path(pasta, "out"), os.path.join(pasta, "s.xml")
            saida.mkdir()
            for f in ("tela.png", "video.mp4"):
                (saida / f).write_bytes(b"x")

            def keep(corpo, saiu, hora):
                Path(xml).write_text(f"<testsuites><testsuite><testcase name='a'>{corpo}</testcase></testsuite></testsuites>", encoding="utf-8")
                return ad.guardar_falha(xml, str(saida), {"sha": "abcdef0123", "data": f"2026-12-27T21:0{hora}:00", "codigo_saida": saiu}, "app-ios")

            self.assertEqual(keep("", 0, 0), "")
            ficou = [keep("<failure/>", 1, h) for h in (1, 2, 3)]
            self.assertEqual(sorted(os.listdir(ficou[2])), ["resultado.xml", "tela.png"])
            self.assertEqual([os.path.isdir(f) for f in ficou], [False, True, True])


class JourneyWarningTest(unittest.TestCase):
    """DEC-2385: a journey that went on without the keyboard says so in its result, not only in the log."""
    XML = '<testsuites><testsuite><testcase name="[RF-A] 01 x: y" time="1"/><testcase name="b" time="2"/></testsuite></testsuites>'

    def mark(self, pasta, *capturas):
        xml = os.path.join(pasta, "s.xml")
        Path(xml).write_text(self.XML, encoding="utf-8")
        for c in capturas:
            p = Path(pasta, "out/2026/[RF-A] 01 x_ y/takeScreenshot", c)
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(b"")
        return xml, ad.marcar_avisos(xml, os.path.join(pasta, "out"))

    def test_the_warning_goes_with_the_result_of_that_journey(self):
        with tempfile.TemporaryDirectory() as pasta:
            xml, avisos = self.mark(pasta, "aviso-sem-teclado-Nome.png", "ios-tela.png")
            a, b = ad.casos_junit(xml)
            self.assertEqual((len(avisos), a["status"], b.get("avisos")), (1, "passou", None))
            self.assertIn("RF-APP-TELA-001 C02", a["avisos"][0])
            self.assertIn("campo Nome", a["avisos"][0])
            meta = {"sha": "abc", "data": "d", "codigo_saida": 0}   # it stays when another journey runs alone afterwards
            antes = (Path(xml).read_text(encoding="utf-8"), meta)
            Path(xml).write_text('<testsuites><testsuite><testcase name="b"/></testsuite></testsuites>', encoding="utf-8")
            ad.juntar_rodada_parcial(antes, xml, meta, {"b"})
            casos = ad.casos_junit(xml)
        self.assertEqual([len(c.get("avisos", [])) for c in casos], [1, 0])
        lidos = ad.avisos_das_jornadas([("app-ios", "00")], lambda mod: {"casos_de_jornada": {"app-ios": casos}})
        self.assertEqual(len(lidos), 1)

    def test_the_quality_gate_shows_it_in_the_capability_of_the_journey(self):
        casos = {"casos_de_jornada": {"app-ios": [{"nome": "[RF-A] 01 x", "status": "passou", "avisos": ["sem teclado"]}]}}
        rf = lambda rid, cap: {"id": rid, "capacidade": cap, "componentes": [], "telas": [], "veredito": "completo"}
        with mock.patch.object(ad, "carregar_testes", return_value=casos), mock.patch.object(ad, "estado_do_modulo", return_value=([], [])), \
                mock.patch.object(ad, "cobrar_rf", return_value=([], [])), mock.patch.object(ad, "o_que_falta", return_value=[]):
            avisos = [ad.qualidade_da_capacidade("00", cap, {"rfs": [rf("RF-A", "a"), rf("RF-B", "b")]}, {"suites": []}, [])["avisos"] for cap in "ab"]
        self.assertEqual([len(x) for x in avisos], [1, 0])
        self.assertIn("sem teclado", avisos[0][0])

    def test_a_run_with_the_keyboard_has_no_warning(self):
        with tempfile.TemporaryDirectory() as pasta:
            xml, avisos = self.mark(pasta, "ios-tela.png")
            self.assertEqual((avisos, Path(xml).read_text(encoding="utf-8")), ([], self.XML))


class PartialRunTest(unittest.TestCase):
    """DEC-2020: a run of some journeys joins the result of the suite, and never passes for the whole suite."""

    SUITE = {"componente": "app-android", "nome": "e2e", "pasta": "codigo/e2e-mobile", "comando": 'sh scripts/rodar.sh and 03-a "{saida_dir}"'}
    FAIL = "<failure/>"

    def xml(self, **casos):
        return "<testsuites><testsuite>" + "".join(f'<testcase name="[{RF_A}] {n}">{x}</testcase>' for n, x in casos.items()) + "</testsuite></testsuites>"

    def join(self, antes, novo, pedidas, saida=0, saida_antes=0, jornadas=None, saida_de=None):
        with tempfile.TemporaryDirectory() as pasta:
            arq = os.path.join(pasta, "s.xml")
            if novo is not None:
                Path(arq).write_text(novo, encoding="utf-8")
            velho = {"sha": "old", "data": "d1", "codigo_saida": saida_antes, **({"jornadas": jornadas} if jornadas else {}),
                     **({"saida_de": [f"[{RF_A}] {x}" for x in saida_de]} if saida_de else {})}
            meta = ad.juntar_rodada_parcial((antes, velho) if antes else None, arq, {"sha": "new", "data": "d2", "codigo_saida": saida},
                                            {f"[{RF_A}] {x}" for x in pedidas})
            return meta, {c["nome"].split("] ")[1]: c["status"] for c in ad.casos_junit(arq)}

    def test_the_new_result_replaces_the_old_one_and_each_journey_keeps_its_sha(self):
        meta, casos = self.join(self.xml(a="", b=self.FAIL), self.xml(b=""), "b", saida_antes=1)
        self.assertEqual(casos, {"a": "passou", "b": "passou"})
        self.assertEqual({n.split("] ")[1]: v["sha"] for n, v in meta["jornadas"].items()}, {"a": "old", "b": "new"})
        self.assertEqual((meta["sha"], meta["codigo_saida"]), ("old", 0))

    def test_a_third_run_keeps_the_sha_of_the_second(self):
        sha = {f"[{RF_A}] b": {"sha": "mid", "data": "d"}}
        meta, _ = self.join(self.xml(a="", b=""), self.xml(a=""), "a", jornadas=sha)
        self.assertEqual({n.split("] ")[1]: v["sha"] for n, v in meta["jornadas"].items()}, {"a": "new", "b": "mid"})

    def test_a_run_that_wrote_nothing_drops_the_old_result_of_what_was_asked(self):
        meta, casos = self.join(self.xml(a="", b=""), None, "b", saida=2)
        self.assertEqual((casos, meta["codigo_saida"]), ({"a": "passou"}, 2))

    def test_an_old_failure_still_counts_while_its_journey_does_not_run_again(self):
        self.assertEqual(self.join(self.xml(a="", b=self.FAIL), self.xml(a=""), "a", saida_antes=1)[0]["codigo_saida"], 1)

    def test_an_old_exit_code_that_no_journey_explains_still_counts(self):
        self.assertEqual(self.join(self.xml(a="", b=""), self.xml(a=""), "a", saida_antes=1)[0]["codigo_saida"], 1)

    def test_the_exit_code_of_a_run_that_did_not_start_goes_away_when_its_journeys_run_again(self):
        meta, _ = self.join(self.xml(a="", b="", c=""), None, "b", saida=2)
        self.assertEqual((meta["codigo_saida"], meta["saida_de"]), (2, [f"[{RF_A}] b"]))
        again = {"saida_antes": 2, "saida_de": "b"}
        meta, _ = self.join(self.xml(a="", c=""), self.xml(b=""), "b", **again)
        self.assertEqual((meta["codigo_saida"], "saida_de" in meta), (0, False))
        meta, _ = self.join(self.xml(a="", c=""), self.xml(a=""), "a", **again)   # another journey does not clear it
        self.assertEqual((meta["codigo_saida"], meta["saida_de"]), (2, [f"[{RF_A}] b"]))
        meta, _ = self.join(self.xml(a="", c=self.FAIL), self.xml(b=""), "b", **again)   # nor hides an old failure
        self.assertEqual(meta["codigo_saida"], 2)
        meta, _ = self.join(self.xml(a="", c=""), None, "a", saida=2, saida_antes=1)   # the exit code of the whole suite stays unexplained
        self.assertNotIn("saida_de", meta)

    def test_the_suite_takes_the_new_sha_when_every_journey_ran_again(self):
        meta, _ = self.join(self.xml(a="", b=""), self.xml(a="", b=""), "ab", saida_antes=1)
        self.assertEqual((meta["sha"], meta["codigo_saida"]), ("new", 0))

    def test_a_first_partial_run_does_not_stand_for_the_suite(self):
        meta, casos = self.join(None, self.xml(b=""), "b")
        self.assertEqual((meta["sha"], casos), ("new", {"b": "passou"}))
        with tempfile.TemporaryDirectory() as raiz, mock.patch.object(ad, "R", raiz):
            fluxos = Path(raiz, "codigo/e2e-mobile/flows/03-a")
            fluxos.mkdir(parents=True)
            for nome, tag in (("a", "and"), ("b", "and"), ("c", "ios")):
                Path(fluxos, f"{nome}.yaml").write_text(f'appId: x\nname: "[{RF_A}] {nome}"\ntags:\n  - {tag}\n---\n', encoding="utf-8")
            arq = os.path.join(raiz, "s.xml")
            Path(arq).write_text(self.xml(b=""), encoding="utf-8")
            Path(arq + ".meta.json").write_text(json.dumps(meta), encoding="utf-8")
            with mock.patch.object(ad, "_ferramenta", return_value=cobertura_e2e), \
                    mock.patch.object(ad, "arquivo_da_suite", return_value=arq), mock.patch.object(ad, "mudou_desde", return_value=False):
                self.assertEqual(ad.estado_da_suite("03-a", self.SUITE), (["suíte app-android/e2e (03): resultado parcial, sem 1 jornada(s): a"], False))
                Path(arq).write_text(self.xml(a="", b=""), encoding="utf-8")
                self.assertEqual(ad.estado_da_suite("03-a", self.SUITE), ([], False))


class ProvaE2ETest(unittest.TestCase):
    """DEC-663: a `coberto` line of the matrix names the journey; only its run against dev proves the case."""

    MOD, WEB, AND = "03-a", "codigo/e2e-web/journeys/03-a/01-x.spec.mjs", "codigo/e2e-mobile/flows/03-a/01-x.yaml"
    MCP = "codigo/e2e-channels/journeys/03-a/01-x.spec.mjs"
    TITULO = f"[{RF_A}][{RF_B}] 01 the journey"

    def setUp(self):
        ad.R = ad.raiz()
        ad.carregar_modulos()

    def falta(self, casos, plat="web", comp="web-app", mudou=(), existe=True, publicado="def"):
        mudou = mudou if isinstance(mudou, dict) else {"abc": mudou, "def": mudou}
        with tempfile.TemporaryDirectory() as raiz, mock.patch.object(ad, "R", raiz):
            arq = {"web": self.WEB, "mcp-mem": self.MCP}.get(plat, self.AND)
            if existe:
                Path(raiz, arq).parent.mkdir(parents=True)
                Path(raiz, arq).write_text(f"test('{self.TITULO}', async () => {{}});" if plat != "and" else f'appId: x\nname: "{self.TITULO}"\n---\n',
                                           encoding="utf-8")
            testes = {"por_rf": {RF_A: {comp: [{"nome": n, "status": s, "sha": "abc", "sha_publicado": publicado} for n, s in casos]}}}
            with mock.patch.object(ad, "mudou_desde", lambda sha, pastas, fora=(): bool(set(pastas) & set(mudou.get(sha, ())))):
                return ad.falta_da_jornada(RF_A, plat, arq, testes, (["app/module"], []))

    def test_a_passing_run_of_the_journey_proves_the_case_on_each_platform(self):
        self.assertEqual(self.falta([(self.TITULO, "passou")]), "")
        self.assertEqual(self.falta([(self.TITULO, "passou")], plat="and", comp="app-android"), "")

    def test_a_journey_that_never_ran_does_not(self):
        self.assertIn("sem resultado contra dev", self.falta([]))

    def test_the_run_of_another_platform_or_of_another_test_does_not(self):
        self.assertIn("sem resultado", self.falta([(self.TITULO, "passou")], comp="app-android"))
        self.assertIn("sem resultado", self.falta([(f"[{RF_A}] C01 a unit test", "passou")]))

    def test_a_failed_or_skipped_run_does_not(self):
        for status in ("falhou", "pulou"):
            self.assertIn("não passou", self.falta([(self.TITULO, status)]))

    def test_a_run_older_than_the_journey_or_the_screen_does_not(self):
        self.assertIn("antes da última mudança nela", self.falta([(self.TITULO, "passou")], mudou=[self.WEB]))
        self.assertIn("versão da tela anterior", self.falta([(self.TITULO, "passou")], mudou=["app/module"]))

    def test_the_web_screen_is_compared_with_what_dev_published_not_with_the_worktree(self):
        """Review of PR 289, finding 3: a run on the branch before the deploy opened the old screen."""
        antes_do_deploy = {"abc": [], "def": ["app/module"]}
        self.assertIn("publique em dev", self.falta([(self.TITULO, "passou")], mudou=antes_do_deploy))
        self.assertEqual(self.falta([(self.TITULO, "passou")], plat="and", comp="app-android", mudou=antes_do_deploy), "")
        self.assertIn("sem o SHA publicado", self.falta([(self.TITULO, "passou")], publicado=""))

    def test_the_mcp_journey_is_compared_with_what_dev_published_too(self):
        """ADR-0085: the MCP client calls the published server, so a run before the deploy proves nothing."""
        passou = [(self.TITULO, "passou")]
        self.assertEqual(self.falta(passou, plat="mcp-mem", comp="mcp-membros"), "")
        self.assertIn("publique em dev", self.falta(passou, plat="mcp-mem", comp="mcp-membros", mudou={"abc": [], "def": ["app/module"]}))
        self.assertIn("sem o SHA publicado", self.falta(passou, plat="mcp-mem", comp="mcp-membros", publicado=""))
        self.assertIn("sem resultado", self.falta(passou, plat="mcp-mem", comp="web-app"))
        self.assertEqual(ad.pastas_do_rf("04-x", RF_A, "x", "mcp-mem"), (["codigo/servicos/mcp-membros"], []))

    def test_the_test_case_table_accepts_e2e_without_a_screen_only_for_the_mcp_server(self):
        def erros(comp):
            bloco = f"**Casos de teste**\n\n| Caso de teste | Unitário | Mockado | Screenshot | E2E |\n|---|---|---|---|---|\n| C01 Ver | — | — | — | {comp} |\n"
            return ad.rr.checar_casos(RF_A, "Cenário: Ver\n  Dado a\n", bloco, {comp})["erros"]
        self.assertEqual(erros("mcp-mem"), [])
        self.assertTrue(any("não tem interface" in e for e in erros("agente")))

    def test_a_deploy_run_with_the_deploy_job_skipped_is_not_what_dev_serves(self):
        """Review of PR 290: a run with every job skipped also ends `success`."""
        novo, velho = "a" * 40, "b" * 40
        def gh(cmd, **kw):
            a = cmd[1:]
            saida = (f"2 {novo}\n1 {velho}" if a[:2] == ["run", "list"] else
                     "skipped" if a[:3] == ["run", "view", "2"] else "success" if a[:3] == ["run", "view", "1"] else "")
            return mock.Mock(stdout=saida, returncode=0)
        with mock.patch.object(ad.subprocess, "run", side_effect=gh):
            self.assertEqual(ad.sha_em_dev(), velho)

    def test_a_landing_case_ages_with_the_landing(self):
        """Review of PR 289, finding 4."""
        with mock.patch.object(ad, "ler_json", return_value={}):
            self.assertEqual(ad.pastas_do_rf("06-landing-page", "RF-LAND-X-001", "x", "web", ["landing-page"]), (["codigo/apps/landing-page", "codigo/pacotes/ui-web"], []))
            self.assertEqual(ad.pastas_do_rf("01-x", RF_A, "x", "web", ["web-app", "landing-page"])[0], ad.RAIZ_PLAT["web"])

    def test_a_backoffice_case_is_web_and_ages_with_the_admin_app(self):
        """The backoffice (web-admin-app) is captured in the browser, but web-app changes do not touch it."""
        comps = ["web-admin-app", "servico-identidade-familia"]
        self.assertEqual((ad.PLATAFORMAS_UI["web-admin-app"], ad.PLAT_DE_ABREV["admin"]), ("web", "web"))
        with mock.patch.object(ad, "ler_json", return_value={}):
            self.assertEqual(ad.pastas_do_rf("05-backoffice", "RF-BKO-X-001", "x", "web", comps), (["codigo/apps/web-admin-app", "codigo/pacotes/ui-web"], []))
            self.assertEqual(ad.pastas_do_rf("01-x", RF_A, "x", "web", ["web-app", "web-admin-app"])[0], ad.RAIZ_PLAT["web"])
        self.assertNotIn("codigo/apps/web-admin-app", ad.RAIZ_PLAT["web"])

    def test_a_backoffice_capture_is_charged_against_the_admin_app(self):
        r = {"id": "RF-BKO-X-001", "checks": [{"chave": "registro", "status": ad.OK, "detalhe": ""}], "testes": {"web-admin-app": []},
             "componentes": ["web-admin-app"], "sem_linha": [], "cenarios": [], "plataformas_ui": ["web"]}
        d = {"modulo": "05-backoffice", "aderencia": {"comparacoes": [], "limiar": 0.95}, "rfs": [],
             "roteiro": [{"id": "busca", "tela": "Busca", "rfs": ["RF-BKO-X-001"], "plataformas": ["web"]}],
             "capturas": [{"roteiro": "busca", "plataforma": "web", "sha": "abc", "arquivo": "web-busca-large.png"}]}
        with mock.patch.object(ad, "captura_velha", return_value=True) as velha:
            bloqueios, _ = ad.cobrar_rf(r, d, [], {"web"}, com_e2e=False)
        self.assertEqual(velha.call_args.args[1:], (["codigo/apps/web-admin-app", "codigo/pacotes/ui-web"], []))
        self.assertTrue(any("captura `busca`" in b for b in bloqueios))

    def test_a_journey_without_file_is_named(self):
        self.assertIn("`01-x` não existe", self.falta([], existe=False))

    def test_the_matrix_says_what_each_case_lacks(self):
        linhas = [{"rf": RF_A, "cenario": "C01", "plataforma": "web", "situacao": "coberto", "jornada": "01-x"},
                  {"rf": RF_A, "cenario": "C02", "plataforma": "web", "situacao": "a-cobrir"},
                  {"rf": RF_A, "cenario": "C03", "plataforma": "web", "situacao": "nao-coberto", "motivo": "tempo"}]
        with mock.patch.object(ad, "ler_json", return_value={"linhas": linhas}), mock.patch.object(ad, "falta_da_jornada", return_value=""):
            e2e = ad.cobertura_e2e("01-identidade-e-familia", {"por_rf": {}}, {})
        self.assertEqual((e2e[(RF_A, "C01", "web")], e2e[(RF_A, "C02", "web")]), ("", ad.SEM_JORNADA))
        self.assertIn("`tempo`", e2e[(RF_A, "C03", "web")])

    def evidencia(self, e2e, crit=(), execs=None):
        rf = {"id": RF_A, "historia": "Cenário: Ver\n  Dado a\n  Quando b\n  Então c\n", "comps_abrev": ["web"], "casos_aprovados": True,
              "casos_bloco": "**Casos de teste**\n\n| Caso de teste | Unitário | Mockado | Screenshot | E2E |\n|---|---|---|---|---|\n| C01 Ver |  |  |  | web |\n"}
        return ad.evidencia_casos(rf, list(crit), [], e2e, [], execs)["faltas"]

    def test_the_case_is_complete_only_with_the_journey_run(self):
        self.assertEqual(self.evidencia({(RF_A, "C01", "web"): ""}), [])
        self.assertEqual(self.evidencia({(RF_A, "C01", "web"): "jornada `01-x` não passou"})[0]["motivo"], "jornada `01-x` não passou")
        self.assertEqual(self.evidencia({})[0]["motivo"], ad.SEM_JORNADA)

    def test_a_validation_record_counts_only_for_a_journey_run_against_dev(self):
        def linha(**x):
            return {"criterio": "C01 Ver", "componente": "web", "nivel": "E2E", "teste": f"`{self.WEB}`", "onde": "dev", "execucao": "E1",
                    "resultado": "passou", **x}
        self.assertEqual(self.evidencia({}, [linha()]), [])
        self.assertEqual(self.evidencia({}, [linha(onde="")], {"E1": {"onde": "dev: Playwright"}}), [])
        self.assertEqual(len(self.evidencia({}, [linha(onde="local")], {"E1": {"onde": "Local macOS: Maestro, variante mock"}})), 1)
        self.assertEqual(len(self.evidencia({}, [linha(teste="`codigo/apps/web-app/x.test.ts`")])), 1)


class SuitesDeJornadaTest(unittest.TestCase):
    """A module gets its E2E suites from the journeys it has, so writing the first journey needs no configuration."""

    def setUp(self):
        ad.R = ad.raiz()
        ad.carregar_modulos()

    def suites(self, arquivos, declaradas=()):
        with tempfile.TemporaryDirectory() as raiz, mock.patch.object(ad, "R", raiz), \
                mock.patch.object(ad.rr, "ler", lambda p: Path(raiz, p).read_text(encoding="utf-8")):
            for nome, texto in arquivos.items():
                Path(raiz, nome).parent.mkdir(parents=True, exist_ok=True)
                Path(raiz, nome).write_text(texto, encoding="utf-8")
            return ad.suites_de_jornada("03-a", list(declaradas))

    def test_each_platform_with_a_journey_gets_one(self):
        fluxo = {"codigo/e2e-mobile/flows/03-a/01-x.yaml": "name: x\ntags:\n  - and\n---\n- tapOn: ios\n"}
        web = {"codigo/e2e-web/journeys/03-a/01-x.spec.mjs": ""}
        mcp = {"codigo/e2e-channels/journeys/03-a/01-x.spec.mjs": ""}
        self.assertEqual(self.suites({}), [])
        self.assertEqual([s["componente"] for s in self.suites(mcp)], ["mcp-membros"])
        self.assertEqual([s["componente"] for s in self.suites({**fluxo, **web})], ["web-app", "app-android"])

    def test_a_declared_suite_whose_flows_do_not_exist_is_ignored(self):
        def suite(pasta):
            return {"pasta": "codigo/e2e-mobile", "comando": f"maestro --platform android test flows/{pasta} --config config.yaml"}
        self.assertTrue(ad.sem_fluxos(suite("no-such-module")))
        self.assertFalse(ad.sem_fluxos(suite("00-compartilhado")))
        self.assertFalse(ad.sem_fluxos({"pasta": "codigo/apps/app-ios", "comando": "swift test"}))

    def test_the_suite_the_module_already_declares_is_not_repeated(self):
        fluxo = {"codigo/e2e-mobile/flows/03-a/01-x.yaml": "name: x\ntags:\n  - and\n  - ios\n---\n"}
        declarada = {"componente": "app-android", "nome": "maestro", "comando": "sh scripts/rodar.sh and 03-a saida"}
        self.assertEqual([s["componente"] for s in self.suites(fluxo, [declarada])], ["app-ios"])


class MockMaestroSuiteTest(unittest.TestCase):
    """The old Maestro suites of the `mock` app expire only with what they run and the screens they open (DEC-2380)."""
    E2E, AND, IOS = "codigo/e2e-mobile", "codigo/apps/app-android", "codigo/apps/app-ios"

    def setUp(self):
        ad.R = ad.raiz()
        ad.carregar_modulos()
        self.suites = {s["componente"]: s for s in ad.config("03-saude-e-exercicios")["suites"] if s["nome"] == "maestro"}

    def expires(self, comp, arquivo):
        def mudados(ref, pastas):
            fora = [p.removeprefix(":(exclude)") for p in pastas if p.startswith(":(exclude)")]
            return {arquivo} if any(ad.na_pasta(arquivo, p) for p in pastas) and not any(ad.na_pasta(arquivo, p) for p in fora) else set()
        with mock.patch.object(ad, "_arquivos_mudados", mudados), mock.patch.object(ad, "pontas_do_lote", lambda sha: (sha,)):
            ad._app_mudou.cache_clear()
            try:
                return ad.suite_mock_mudou("abc", self.suites[comp])
            finally:
                ad._app_mudou.cache_clear()

    def test_what_the_suite_does_not_run_does_not_expire_it(self):
        for arq in ("flows/03-saude-e-exercicios/01-novo.yaml", "flows/02-alimentacao/32-x.yaml", "scripts/rodar.sh", "README.md",
                    "subflows/entrar-conta-de-teste.yaml", "flows/saude-e-exercicios/01-montar-plano.yaml"):   # the last one is iPhone only
            self.assertFalse(self.expires("app-android", f"{self.E2E}/{arq}"), arq)
        for arq in ("feature/foods/src/main/A.kt", "feature/workouts/src/test/A.kt", "app/src/main/A.kt"):
            self.assertFalse(self.expires("app-android", f"{self.AND}/{arq}"), arq)

    def test_what_the_suite_runs_expires_it(self):
        for arq in ("flows/saude-e-exercicios/fazer-treino-guiado.yaml", "subflows/entrar.yaml", "config.yaml"):
            self.assertTrue(self.expires("app-android", f"{self.E2E}/{arq}"), arq)
        for arq in ("feature/workouts/src/main/A.kt", "app/src/mock/kotlin/A.kt", "core/auth/fake/src/main/A.kt"):
            self.assertTrue(self.expires("app-android", f"{self.AND}/{arq}"), arq)
        for arq in ("Packages/Features/Workouts/Sources/A.swift", "MyFamilyPalMock/MockDependencies.swift",
                    "Packages/Core/Sources/MFPAuthFakes/InMemorySessionProvider.swift"):
            self.assertTrue(self.expires("app-ios", f"{self.IOS}/{arq}"), arq)

    def test_a_subflow_inside_a_subflow_counts_only_where_the_platform_runs_it(self):
        dentro, fora = f"{self.E2E}/subflows/entrar.yaml", f"{self.E2E}/subflows/abrir-treinos.yaml"
        self.assertTrue(self.expires("app-ios", dentro))    # through abrir-treinos.yaml, which only the iPhone flows call
        self.assertTrue(self.expires("app-ios", fora))
        self.assertFalse(self.expires("app-android", fora))

    def test_the_simulated_adapters_are_where_the_tool_looks(self):
        """git reports nothing for a folder that does not exist: a renamed one would stop expiring the suite in silence."""
        for pasta in (p for pastas in ad.SIMULADOS.values() for p in pastas):
            self.assertTrue(os.path.isdir(os.path.join(ad.R, pasta)), pasta)

    def test_the_other_suites_keep_their_own_rule(self):
        self.assertIsNone(ad.suite_mock_mudou("abc", {"componente": "app-android", "pasta": self.AND, "comando": "./gradlew test"}))
        self.assertIsNone(ad.suite_mock_mudou("abc", {"componente": "app-android", "pasta": self.E2E, "comando": "sh scripts/rodar.sh and 03-x"}))


class CobrarRfTest(unittest.TestCase):
    """What one RF owes: only in the components the PR changes, and the missing E2E case waits for the quality gate."""

    RID = "RF-X-A-001"

    def setUp(self):
        ad.R = ad.raiz()
        ad.carregar_modulos()

    def cobrar(self, com_e2e=False, afetados=("web-app",), **rf):
        base = {"id": self.RID, "componentes": ["web-app", "app-ios"], "plataformas_ui": ["web", "ios"], "a_revalidar": None,
                "testes": {"web-app": [{"nome": "t", "status": "passou"}]}, "sem_linha": [], "cenarios": [], "casos_faltas": [],
                "checks": [{"chave": k, "status": ad.OK, "detalhe": "base mudou"} for k in ("registro", "base", "criterios", "execucao", "casos")]}
        d = {"modulo": "04-x", "aderencia": {"comparacoes": [], "limiar": 0.95}, "roteiro": [], "capturas": []}
        return ad.cobrar_rf({**base, **rf}, d, list(afetados), {"web"}, com_e2e)

    def test_a_proved_rf_owes_nothing(self):
        self.assertEqual(self.cobrar(), ([], []))

    def test_a_component_the_pr_does_not_change_is_not_charged(self):
        self.assertEqual(len(self.cobrar(afetados=["web-app", "app-ios"])[0]), 1)

    def test_a_case_without_journey_warns_in_the_code_gate_and_blocks_in_the_quality_gate(self):
        faltas = [{"caso": "C01", "titulo": "Ver", "componente": "web-app", "camada": "e2e"},
                  {"caso": "C01", "titulo": "Ver", "componente": "web-app", "camada": "unitário"}]
        bloqueios, avisos = self.cobrar(casos_faltas=faltas)
        self.assertEqual(len(bloqueios), 1)
        self.assertIn("falta o E2E contra dev de C01 (Web: sem jornada)", avisos[0])
        self.assertEqual(len(self.cobrar(com_e2e=True, casos_faltas=faltas)[0]), 2)

    def test_the_revalidation_is_charged_only_in_the_changed_component(self):
        self.assertIn("revalidar --componentes", self.cobrar(a_revalidar=["web-app"])[0][0])
        bloqueios, avisos = self.cobrar(a_revalidar=["app-ios"])
        self.assertEqual(bloqueios, [])
        self.assertIn("ainda a revalidar em", avisos[0])

    def test_a_scoped_base_deferral_waives_only_its_component_in_the_gate(self):
        testes = {c: [{"nome": "t", "status": "passou"}] for c in ("web-app", "app-ios")}
        bloqueios, avisos = self.cobrar(afetados=["web-app", "app-ios"], testes=testes, a_revalidar=["web-app"],
                                        base_adiada={"app-ios": "DEC-901, retoma em: x"})
        self.assertEqual(len(bloqueios), 1)
        self.assertIn("Web", bloqueios[0])
        bloqueios, avisos = self.cobrar(afetados=["app-ios"], testes=testes, a_revalidar=None,
                                        base_adiada={"app-ios": "DEC-901, retoma em: x"})
        self.assertEqual(bloqueios, [])
        self.assertIn("DEC-901", avisos[0])

    def test_a_scoped_criteria_deferral_waives_only_its_component_and_scenario_in_the_gate(self):
        testes = {c: [{"nome": "t", "status": "passou"}] for c in ("web-app", "app-ios")}
        sem_linha = [{"cenario": "C03", "titulo": "x", "componente": c} for c in ("web-app", "app-ios")]
        bloqueios, avisos = self.cobrar(afetados=["web-app", "app-ios"], testes=testes, sem_linha=sem_linha,
                                        criterios_adiados={"app-ios|C03": "DEC-901, retoma em: x"})
        self.assertEqual(len(bloqueios), 1)
        self.assertIn("Web", bloqueios[0])
        self.assertIn("C03 em iOS adiado (DEC-901", avisos[0])

    def test_a_scoped_design_deferral_waives_only_its_platform_in_the_gate(self):
        adi = [{"rf": self.RID, "telas": ["Nav"], "verificacoes": ["design"], "componentes": ["app-ios"],
                "decisao": "DEC-901", "gatilho": "x"}]
        item = {"id": "nav", "tela": "Nav", "rfs": [self.RID], "plataformas": ["web", "ios"]}
        caps = [{"arquivo": f"{p}-nav.png", "tipo": "imagem", "plataforma": p, "roteiro": "nav", "sha": "", "origem": "x"} for p in ("web", "ios")]
        cmp = [{"arquivo": f"{p}-nav.png", "plataforma": p, "tela": "Nav", "aderencia": 0.8, "regioes": []} for p in ("web", "ios")]
        d = {"modulo": "04-x", "aderencia": {"comparacoes": cmp, "limiar": 0.95}, "roteiro": [item], "capturas": caps}
        r = {"id": self.RID, "componentes": ["web-app", "app-ios"], "plataformas_ui": ["web", "ios"], "a_revalidar": None,
             "testes": {c: [{"nome": "t", "status": "passou"}] for c in ("web-app", "app-ios")}, "sem_linha": [], "cenarios": [],
             "casos_faltas": [], "adiamentos": adi, "checks": [{"chave": k, "status": ad.OK, "detalhe": ""}
                                                              for k in ("registro", "base", "criterios", "execucao", "casos")]}
        with mock.patch.object(ad, "captura_velha", return_value=False), mock.patch.object(ad, "modulos_de_outras_telas", return_value=[]):
            bloqueios, avisos = ad.cobrar_rf(r, d, ["web-app", "app-ios"], {"web", "ios"}, False)
        self.assertEqual(len(bloqueios), 1)
        self.assertIn("web-nav.png", bloqueios[0])
        self.assertTrue(any("ios-nav.png" in w and "DEC-901" in w for w in avisos))

    def test_a_record_that_does_not_name_the_component_is_charged_everywhere(self):
        self.assertEqual(len(self.cobrar(a_revalidar=[])[0]), 1)

    def test_a_failing_test_blocks_in_any_component(self):
        testes = {"web-app": [{"nome": "t", "status": "passou"}], "app-ios": [{"nome": "u", "status": "falhou"}]}
        self.assertEqual(len(self.cobrar(testes=testes)[0]), 1)

    def test_a_failing_web_journey_warns_in_the_code_gate_and_blocks_in_the_quality_gate(self):
        """DEC-663: the journey opened the published app, so the PR that fixes the screen still sees it fail."""
        testes = {"web-app": [{"nome": "t", "status": "passou"}, {"nome": "07 x", "status": "falhou", "suite": "e2e"}]}
        bloqueios, avisos = self.cobrar(testes=testes)
        self.assertEqual(bloqueios, [])
        self.assertIn("07 x", avisos[0])
        self.assertEqual(len(self.cobrar(com_e2e=True, testes=testes)[0]), 1)
        testes = {"web-app": [{"nome": "t", "status": "passou"}], "app-android": [{"nome": "07 x", "status": "falhou", "suite": "e2e"}]}
        self.assertEqual(len(self.cobrar(testes=testes)[0]), 1)


class CapturasDeOutrosModulosTest(unittest.TestCase):
    """DIV-2088: the screen of another module that shows an RF of this one is captured there and proves it here."""

    RID, TELA = "RF-SAU-X-001", "Preferencias"
    ITEM = {"id": "pref", "tela": TELA, "rfs": [RID], "plataformas": ["web"], "criterios": [f"{RID}:C01"]}
    CAP = {"arquivo": "web-pref.png", "tipo": "imagem", "plataforma": "web", "roteiro": "pref", "tela": TELA, "rfs": [RID], "sha": "x", "origem": "x"}
    CMP = {"arquivo": "web-pref.png", "plataforma": "web", "tela": TELA, "aderencia": 0.9}

    def setUp(self):
        ad.R = ad.raiz()
        ad.carregar_modulos()

    def juntar(self, mod="03-b", minima=0.95, **trocas):
        arquivos = {"01-a/roteiro-de-captura.json": {"capturas": [self.ITEM, {**self.ITEM, "id": "outro", "rfs": ["RF-IDF-X-001"]}]},
                    "01-a/capturas.json": {"capturas": [self.CAP, {**self.CAP, "arquivo": "web-outro.png", "rfs": ["RF-IDF-X-001"]}]},
                    "01-a/aderencia-design.json": {"comparacoes": [self.CMP, {**self.CMP, "arquivo": "web-outro.png"}]},
                    "01-a/config.json": {"aderencia_minima": minima},
                    "03-b/capturas.json": {"capturas": [{**self.CAP, "arquivo": "web-propria.png"}]}, **trocas}
        ler = lambda p, padrao=None: json.loads(json.dumps(arquivos.get(p.removeprefix(f"{ad.PASTA}/"), padrao)))
        with mock.patch.object(ad, "ler_json", side_effect=ler), mock.patch.object(ad.rr, "listar_dirs", return_value=["01-a", "03-b"]), \
                mock.patch.object(ad, "suites_de_jornada", return_value=[]):
            return ad.capturas_de_outros_modulos(mod, {self.RID})

    def cobrar(self, de_fora, proprias=(), velha=False, **rf):
        d = {"modulo": "03-b", "rfs": [], "aderencia": {"comparacoes": [*de_fora["comparacoes"]], "limiar": 0.95},
             "roteiro": de_fora["roteiro"], "capturas": [*proprias, *de_fora["capturas"]]}
        r = {"id": self.RID, "componentes": ["web-app"], "plataformas_ui": ["web"], "a_revalidar": None,
             "testes": {"web-app": [{"nome": "t", "status": "passou"}]}, "sem_linha": [], "cenarios": [], "casos_faltas": [],
             "checks": [{"chave": k, "status": ad.OK, "detalhe": ""} for k in ("registro", "base", "criterios", "execucao", "casos")]}
        with mock.patch.object(ad, "captura_velha", return_value=velha), mock.patch.object(ad, "modulos_de_outras_telas", return_value=[]):
            return ad.cobrar_rf({**r, **rf}, d, ["web-app"], {"web"}, False)[0]

    def test_only_what_cites_the_rf_comes_with_its_module(self):
        out = self.juntar()
        self.assertEqual([(i["id"], i["modulo"]) for i in out["roteiro"]], [("pref", "01-a")])
        self.assertEqual([ad.chave_captura(c) for c in out["capturas"]], [("01-a", "web-pref.png")])
        self.assertEqual([(ad.chave_captura(c), c["status"]) for c in out["comparacoes"]], [(("01-a", "web-pref.png"), "abaixo")])

    def test_the_module_itself_is_not_read_twice(self):
        self.assertEqual(self.juntar(mod="01-a")["roteiro"], [])

    def test_the_gate_uses_the_adherence_and_the_minimum_of_the_module_that_keeps_the_capture(self):
        self.assertIn("aderência 90% ao protótipo (mínimo 95%)", self.cobrar(self.juntar())[0])
        self.assertEqual(self.cobrar(self.juntar(minima=0.85)), [])

    def test_a_capture_of_this_module_with_the_same_item_name_does_not_stand_in(self):
        sem = self.juntar(**{"01-a/capturas.json": {"capturas": []}})
        self.assertEqual(self.cobrar(sem, proprias=[self.CAP]), [f"{self.RID}: falta captura `pref` (Web)"])

    def test_the_capture_to_redo_is_listed_in_the_module_that_keeps_it(self):
        ad.A_REFAZER.clear()
        self.addCleanup(ad.A_REFAZER.clear)
        self.assertIn("é de antes da última mudança", self.cobrar(self.juntar(), velha=True)[0])
        self.assertEqual(ad.A_REFAZER, {("01-a", "web"): {"pref"}})

    def test_a_change_in_the_module_that_draws_the_screen_ages_the_capture(self):
        d = {"modulo": "03-saude-e-exercicios", "rfs": [{"id": self.RID, "capacidade": "treinos"}]}
        item = {**self.ITEM, "modulo": "01-identidade-e-familia"}
        for plat, pasta in (("web", "codigo/apps/web-app/modules/family"), ("ios", None), ("and", None)):
            fora = ad.modulos_de_outras_telas(item, plat, d)
            propria = pasta or ad.MODULOS_PLAT[plat].format(m="family", M="Family")
            self.assertIn(propria, ad.modulos_de_outras_telas(self.ITEM, plat, d))
            self.assertNotIn(propria, fora)
            self.assertTrue(fora)

    def test_the_audit_of_health_finds_the_preferences_captures(self):
        """The real case: RF-SAU-EXECUCAO-014 and RF-SAU-TREINO-019, whose screens are captured in module 01."""
        rfs = {r["id"]: r for r in ad.coletar("03-saude-e-exercicios")["rfs"]}
        for rid in ("RF-SAU-EXECUCAO-014", "RF-SAU-TREINO-019"):
            visual = next(c for c in rfs[rid]["checks"] if c["chave"] == "visual")
            self.assertEqual(visual["status"], ad.OK, visual["detalhe"])
            self.assertTrue(rfs[rid]["design"])


class CapturaVelhaTest(unittest.TestCase):
    """A capture grows old with the module that draws the screen and with the shared base, not with the other modules."""

    WEB = "codigo/apps/web-app/modules/"

    def setUp(self):
        ad.R = ad.raiz()
        ad.carregar_modulos()
        self.d = {"modulo": "03-saude-e-exercicios", "rfs": [{"id": "RF-T", "capacidade": "treinos"}, {"id": "RF-O", "capacidade": "objetivos"},
                                                            {"id": "RF-N", "capacidade": "sem-modulo"}]}

    def outras(self, rfs, plat="web", rota=""):
        return ad.modulos_de_outras_telas({"rfs": rfs, "web": {"rota": rota}}, plat, self.d)

    def test_the_other_modules_are_left_out(self):
        fora = self.outras(["RF-T"])
        self.assertIn(self.WEB + "family", fora)
        self.assertNotIn(self.WEB + "workouts", fora)

    def test_the_folder_name_follows_the_platform(self):
        self.assertIn("codigo/apps/app-android/feature/family", self.outras(["RF-T"], "and"))
        ios = self.outras(["RF-T"], "ios")
        self.assertIn("codigo/apps/app-ios/Packages/Features/Family", ios)
        self.assertNotIn("codigo/apps/app-ios/Packages/Features/Workouts", ios)

    def test_every_rf_and_the_route_count(self):
        fora = self.outras(["RF-T", "RF-O"], rota="family/members?state=lista")
        for m in ("workouts", "goals", "family"):
            self.assertNotIn(self.WEB + m, fora)

    def test_a_screen_without_a_known_module_looks_at_the_whole_app(self):
        self.assertEqual(self.outras(["RF-N"]), [])
        self.assertEqual(self.outras(["RF-T", "RF-DESCONHECIDO"]), [])
        self.assertEqual(self.outras([]), [])

    def test_the_gate_charges_the_capture_with_the_folders_left_out(self):
        item = {"id": "tela", "rfs": ["RF-T"], "plataformas": ["web"], "web": {"rota": ""}}
        d = {**self.d, "aderencia": {"comparacoes": [], "limiar": 0.95}, "roteiro": [item],
             "capturas": [{"roteiro": "tela", "plataforma": "web", "sha": "x", "arquivo": "tela.png", "tipo": "imagem"}]}
        rf = {"id": "RF-T", "componentes": [], "plataformas_ui": ["web"], "testes": {}, "sem_linha": [], "cenarios": [],
              "checks": [{"chave": k, "status": ad.OK, "detalhe": ""} for k in ("registro", "base")]}
        antes = ad.mudou_desde
        try:
            for mudou, velha in (("family", False), ("workouts", True)):
                ad.mudou_desde = lambda sha, pastas, fora=(), m=mudou: self.WEB + m not in fora
                bloqueios = ad.cobrar_rf(rf, d, ["web-app"], {"web"}, com_e2e=False)[0]
                self.assertEqual(any("é de antes da última mudança" in b for b in bloqueios), velha, mudou)
        finally:
            ad.mudou_desde = antes

    def test_a_change_in_a_folder_left_out_does_not_count(self):
        antes = ad.R
        with tempfile.TemporaryDirectory() as tmp:
            git = lambda *a: subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@example.com", *a], cwd=tmp, check=True,
                                            capture_output=True, text=True).stdout.strip()
            git("init", "-q")
            for m in ("a", "b"):
                os.makedirs(os.path.join(tmp, "app", m))
                Path(tmp, "app", m, "x.ts").write_text("1")
            git("add", ".")
            git("commit", "-qm", "x")
            sha = git("rev-parse", "HEAD")
            try:
                ad.R = tmp
                Path(tmp, "app", "b", "x.ts").write_text("2")
                Path(tmp, "app", "b", "novo.ts").write_text("2")
                self.assertTrue(ad.mudou_desde(sha, ["app"]))
                self.assertFalse(ad.mudou_desde(sha, ["app"], ["app/b"]))
                Path(tmp, "app", "a", "x.ts").write_text("2")
                ad._mudou_desde.cache_clear()
                self.assertTrue(ad.mudou_desde(sha, ["app"], ["app/b"]))
            finally:
                ad.R = antes
                ad._mudou_desde.cache_clear()


class CapturaDoPrTest(unittest.TestCase):
    """DEC-731: in the code gate a capture grows old only with what the PR itself changed after it, not with the base it brought."""

    def setUp(self):
        self.antes = ad.R
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = self.tmp.name
        ad._mudou_desde.cache_clear()
        ad._mudou_no_pr.cache_clear()

    def tearDown(self):
        ad.R = self.antes
        ad.BASE_DO_PR = None
        ad._mudou_desde.cache_clear()
        ad._mudou_no_pr.cache_clear()
        self.tmp.cleanup()

    def git(self, *a):
        return subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@example.com", *a], cwd=self.dir, check=True,
                              capture_output=True, text=True).stdout.strip()

    def escrever(self, rel, texto):
        os.makedirs(os.path.join(self.dir, os.path.dirname(rel)), exist_ok=True)
        Path(self.dir, rel).write_text(texto)

    def commit(self, msg):
        self.git("add", ".")
        self.git("commit", "-qm", msg)
        return self.git("rev-parse", "HEAD")

    def preparar(self):
        """main: a and b; the PR changes a and captures; main changes b and is merged into the PR."""
        self.git("init", "-q", "-b", "main")
        self.escrever("app/a/x.ts", "1")
        self.escrever("app/b/y.ts", "1")
        self.commit("base")
        self.git("checkout", "-qb", "pr")
        self.escrever("app/a/x.ts", "2")
        captura = self.commit("pr changes a")
        self.git("checkout", "-q", "main")
        self.escrever("app/b/y.ts", "2")
        self.commit("main changes b")
        self.git("checkout", "-q", "pr")
        self.git("merge", "-q", "--no-edit", "main")
        ad.R = self.dir
        ad.BASE_DO_PR = self.git("merge-base", "main", "HEAD")
        return captura

    def test_bringing_the_base_does_not_age_the_capture(self):
        captura = self.preparar()
        self.assertTrue(ad.mudou_desde(captura, ["app"]))
        self.assertFalse(ad.captura_velha(captura, ["app"]))

    def test_a_change_of_the_pr_after_the_capture_ages_it(self):
        captura = self.preparar()
        self.escrever("app/a/x.ts", "3")
        self.assertTrue(ad.captura_velha(captura, ["app"]))

    def test_the_quality_gate_still_charges_every_change(self):
        captura = self.preparar()
        ad.BASE_DO_PR = None
        self.assertTrue(ad.captura_velha(captura, ["app"]))

    def test_an_unknown_capture_commit_is_old(self):
        self.preparar()
        self.assertTrue(ad.captura_velha("0" * 40, ["app"]))

    def test_the_size_counts_only_the_product_code_and_the_merges_are_told_apart(self):
        self.preparar()
        base = ad.BASE_DO_PR
        self.assertEqual(ad.tamanho_do_pr(base, ["app/a/x.ts"]), 2)
        self.assertEqual(ad.merges_do_pr("main", base), (1, 0))
        # the PR's own remote copy (a review log pushed there) is not a stacked branch
        self.git("update-ref", "refs/remotes/origin/pr", "HEAD")
        self.git("checkout", "-q", "--detach", "origin/pr")
        self.escrever("log.md", "1")
        self.commit("review log")
        self.git("update-ref", "refs/remotes/origin/pr", "HEAD")
        self.git("checkout", "-q", "pr")
        self.escrever("app/a/w.ts", "1")
        self.commit("local work")
        self.git("merge", "-q", "--no-edit", "origin/pr")
        self.assertEqual(ad.merges_do_pr("main", base), (1, 0))
        # another branch that is not in the base yet is
        self.git("checkout", "-qb", "outra", "main")
        self.escrever("app/c/z.ts", "1")
        self.commit("other branch")
        self.git("update-ref", "refs/remotes/origin/outra", "HEAD")
        self.git("checkout", "-q", "pr")
        self.git("merge", "-q", "--no-edit", "outra")
        self.assertEqual(ad.merges_do_pr("main", base), (1, 1))

    def test_the_quality_gate_clears_the_pr_base(self):
        ad.BASE_DO_PR = "abc"
        with mock.patch.object(ad.sys, "exit", side_effect=SystemExit):
            with self.assertRaises(SystemExit):
                ad.portao_de_qualidade(SimpleNamespace(alvo=None, rfs=None, capacidades=None))
        self.assertIsNone(ad.BASE_DO_PR)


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


class RfsDoCodigoTest(unittest.TestCase):
    """The PR works on the RFs its own code and tests cite, on added or removed lines (ADR-0081)."""

    def diff(self, arquivo, *linhas, antes=None, depois=None):
        return "\n".join([f"diff --git a/{arquivo} b/{arquivo}", f"--- {antes or 'a/' + arquivo}", f"+++ {depois or 'b/' + arquivo}",
                          "@@ -1 +1 @@", *linhas])

    def test_added_and_removed_lines_count(self):
        d = self.diff("codigo/a.ts", f"+// {RF_A}", f"-// {RF_B}", " // RF-IDF-EXEMPLO-001")
        self.assertEqual(ad.rfs_do_codigo(d, set()), {RF_A, RF_B})

    def test_documents_logs_journeys_and_generated_files_do_not_count(self):
        for arquivo in ("06-qualidade/validacoes/01-x/README.md", "11-especificacoes/app-ios/x.md", "codigo/apps/web-app/README.md",
                        "08-governanca/revisoes-de-pr/log.md", "codigo/e2e-mobile/flows/01-x/login.yaml", "codigo/e2e-web/journeys/a.ts",
                        "codigo/gerado.ts"):
            with self.subTest(arquivo):
                self.assertEqual(ad.rfs_do_codigo(self.diff(arquivo, f"+{RF_A}"), {"codigo/gerado.ts"}), set())

    def test_a_log_before_and_after_a_code_file_does_not_leak_into_it(self):
        log = self.diff("08-governanca/log.md", f"+{RF_A}")
        self.assertEqual(ad.rfs_do_codigo("\n".join([log, self.diff("codigo/a.ts", f"+{RF_B}"), log]), set()), {RF_B})

    def test_a_deleted_test_counts(self):
        self.assertEqual(ad.rfs_do_codigo(self.diff("codigo/a.test.ts", f"-{RF_A}", depois="/dev/null"), set()), {RF_A})

    def test_a_removed_line_that_looks_like_a_header_is_content(self):
        d = self.diff("codigo/a.sql", f"--- {RF_A}", f"+{RF_B}")
        self.assertEqual(ad.rfs_do_codigo(d, set()), {RF_A, RF_B})


class ArquivoGeradoTest(unittest.TestCase):
    def test_only_a_header_written_by_the_generator_marks_the_file(self):
        with tempfile.TemporaryDirectory() as pasta, mock.patch.object(ad, "R", pasta):
            for texto, gerado in (("// GERADO por x.py a partir de y.json\n", True), ("<?xml version='1.0'?>\n<!-- GENERATED by x.ts -->\n", True),
                                  ('{\n  "$comment": "GERADO por x.mjs"\n}\n', True), ("/**\n * @generated\n */\n", True),
                                  (f"// About ({RF_A}).\n// Everything comes with the app (license lists generated by the builds).\n", False),
                                  ("// Pure lookups; the data is generated from the artifact.\n", False)):
                with self.subTest(texto):
                    Path(pasta, "a.ts").write_text(texto, encoding="utf-8")
                    self.assertEqual(ad.arquivo_gerado("a.ts", "HEAD"), gerado)

    def test_a_binary_file_that_moved_is_read_from_the_base_without_failing(self):
        with tempfile.TemporaryDirectory() as pasta, mock.patch.object(ad, "R", pasta):
            def git(*a):
                subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", *a], cwd=pasta, check=True, capture_output=True)
            git("init", "-q")
            Path(pasta, "a.wav").write_bytes(b"RIFF\xbc\x00\xff")
            git("add", "a.wav")
            git("commit", "-qm", "sound")
            Path(pasta, "a.wav").unlink()
            self.assertFalse(ad.arquivo_gerado("a.wav", "HEAD"))


class PlataformaDoPrTest(unittest.TestCase):
    """DEC-2941: README e gerado que só ganha linhas não cobram o app em que o PR não escreve à mão. Com git de verdade."""

    WEB = "codigo/apps/web-app/modules/workouts/src/a.tsx"
    SWIFT = "codigo/apps/app-ios/Packages/Features/Workouts/Sources/A.swift"
    TEXTOS_IOS = "codigo/apps/app-ios/Packages/Features/Workouts/Sources/Strings.swift"
    LEIAME_IOS = "codigo/apps/app-ios/README.md"
    TEXTOS_WEB = "codigo/apps/web-app/modules/goals/src/texts.generated.ts"
    CONTRATO = "codigo/contratos/health/d.json"
    GERADO = "// GERADO por catalogo_de_textos.py\nlet a = 1\nlet b = 2\n"
    COM_MAIS_UMA = GERADO + "let c = 3\n"

    def setUp(self):
        ad.R = ad.raiz()
        ad.carregar_modulos()
        pasta = tempfile.TemporaryDirectory()
        self.addCleanup(pasta.cleanup)
        self.raiz = pasta.name
        for modulo in (ad, ad.val):
            troca = mock.patch.object(modulo, "R", self.raiz)
            troca.start()
            self.addCleanup(troca.stop)
        self.git("init", "-q")
        self.grava({f: self.GERADO if f in (self.TEXTOS_IOS, self.TEXTOS_WEB) else "antes\n"
                    for f in (self.WEB, self.SWIFT, self.TEXTOS_IOS, self.LEIAME_IOS, self.TEXTOS_WEB, self.CONTRATO)})
        self.base = self.git("rev-parse", "HEAD").strip()

    def git(self, *a):
        return subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", *a],
                              cwd=self.raiz, check=True, capture_output=True, text=True).stdout

    def grava(self, arquivos):
        """Um commit com estes conteúdos; None apaga o arquivo."""
        for f, texto in arquivos.items():
            p = Path(self.raiz, f)
            p.parent.mkdir(parents=True, exist_ok=True)
            p.unlink() if texto is None else p.write_text(texto, encoding="utf-8")
        self.git("add", "-A")
        self.git("commit", "-qm", "x")

    def contam(self, arquivos):
        self.grava(arquivos)
        alterados, gerados, _ = ad.mudancas_do_pr(self.base)
        return ad.dizem_a_plataforma(alterados, gerados, ad.val.componentes_do_pr(self.base), self.base)

    def test_lines_only_added_to_a_generated_file_of_another_app_do_not_count(self):
        self.assertEqual(self.contam({self.WEB: "depois\n", self.TEXTOS_IOS: self.COM_MAIS_UMA, self.LEIAME_IOS: "depois\n"}), {self.WEB})

    def test_a_new_generated_file_of_another_app_does_not_count(self):
        novo = self.TEXTOS_IOS.replace("Strings", "MoreStrings")
        self.assertEqual(self.contam({self.WEB: "depois\n", novo: self.GERADO}), {self.WEB})

    def test_a_changed_line_in_a_generated_file_counts(self):
        self.assertIn(self.TEXTOS_IOS, self.contam({self.WEB: "depois\n", self.TEXTOS_IOS: self.GERADO.replace("b = 2", "b = 3")}))

    def test_a_removed_line_in_a_generated_file_counts(self):
        self.assertIn(self.TEXTOS_IOS, self.contam({self.WEB: "depois\n", self.TEXTOS_IOS: self.GERADO.replace("let b = 2\n", "")}))

    def test_a_deleted_generated_file_counts(self):
        self.assertIn(self.TEXTOS_IOS, self.contam({self.WEB: "depois\n", self.TEXTOS_IOS: None}))

    def test_handwritten_ios_code_charges_ios_with_its_generated_files(self):
        pr = {self.WEB: "depois\n", self.SWIFT: "depois\n", self.TEXTOS_IOS: self.COM_MAIS_UMA, self.LEIAME_IOS: "depois\n"}
        self.assertEqual(self.contam(pr), set(pr))

    def test_generated_file_of_another_module_of_the_same_app_counts(self):
        self.assertIn(self.TEXTOS_WEB, self.contam({self.WEB: "depois\n", self.TEXTOS_WEB: self.COM_MAIS_UMA}))

    def test_pr_without_code_of_a_component_is_charged_in_full(self):
        """Só contrato, pacote de vários componentes e só infra."""
        for outro in (self.CONTRATO, "codigo/pacotes/service-kit/a.ts", "codigo/infra/lib/a.ts"):
            with self.subTest(outro):
                self.git("reset", "-q", "--hard", self.base)
                pr = {outro: "depois\n", self.TEXTOS_IOS: self.COM_MAIS_UMA}
                self.assertEqual(self.contam(pr), set(pr))


class FaltaDeclararTest(unittest.TestCase):
    MAPA = {RF_A: "01-x/sobre"}

    def falta(self, produto=("codigo/apps/a.ts",), tocados=(), declaradas=(), compartilhado=False):
        return ad.falta_declarar(list(produto), set(tocados), list(declaradas), compartilhado, self.MAPA)

    def test_product_code_without_capability_blocks(self):
        self.assertEqual(len(self.falta()), 1)

    def test_documents_only_shared_or_found_capability_pass(self):
        self.assertEqual(self.falta(produto=()), [])
        self.assertEqual(self.falta(compartilhado=True), [])
        self.assertEqual(self.falta(tocados=[RF_A]), [])

    def test_a_declared_capability_needs_its_rf(self):
        self.assertIn("01/sobre", self.falta(declaradas=["01-x/sobre"])[0])
        self.assertEqual(self.falta(tocados=[RF_A], declaradas=["01-x/sobre"]), [])


class PortaoTest(unittest.TestCase):
    def test_the_pr_gate_refuses_the_old_module_argument_and_names_the_new_command(self):
        with self.assertRaises(SystemExit) as e:
            ad.portao_de_codigo(SimpleNamespace(alvo="03"))
        self.assertIn("gate 03 --fechamento", str(e.exception))

    def test_counting_the_capability_leaves_the_captures_of_other_rfs_out_of_the_pr_list(self):
        def cobra(*_):
            ad.A_REFAZER.setdefault(("01-x", "ios"), set()).add("de-outro-rf")
            return {"completos": 0}
        with mock.patch.dict(ad.A_REFAZER, {("01-x", "ios"): {"do-pr"}}, clear=True), mock.patch.object(ad, "qualidade_da_capacidade", cobra):
            self.assertEqual(ad.contagem_da_capacidade("01-x", "c", {}, {}, []), {"completos": 0})
            self.assertEqual(ad.A_REFAZER, {("01-x", "ios"): {"do-pr"}})

    def test_every_rf_has_one_capability(self):
        ad.R = ad.raiz()
        ad.carregar_modulos()
        self.assertEqual(ad.mapa_de_capacidades()["RF-SAU-EXECUCAO-002"], "03-saude-e-exercicios/execucao-de-treino")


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
                    ad.rodar_testes(SimpleNamespace(modulo="01-x", executar=True, componentes=None, jornadas=None))
                self.assertEqual(resultado.exists(), existe)

    def test_a_failed_suite_ends_with_error_after_every_result_is_kept_and_the_gate_refuses_it(self):
        ok, ruim = '<testcase name="ok"/>', '<testcase name="x"><failure/></testcase>'
        escreve = "echo '<testsuite>{}</testsuite>' > \"{{saida}}\"; exit {}"
        # The second suite always passes: the failure of the first neither stops it nor blames it.
        for primeira, falhou in ((escreve.format(ruim, 65), True), (escreve.format(ruim, 0), True), (escreve.format(ok, 1), True),
                                 ("exit 2", True), (escreve.format(ok, 0), False)):
            with self.subTest(primeira), tempfile.TemporaryDirectory() as pasta, mock.patch.object(ad, "R", pasta), \
                    mock.patch.object(ad, "rr", SimpleNamespace(resolver_modulo=lambda m: m), create=True), \
                    mock.patch.object(ad, "sha_atual", return_value="abc"), mock.patch.object(ad, "mudou_desde", return_value=False), \
                    mock.patch("builtins.print"):
                suites = [{"componente": "app-ios", "nome": n, "pasta": ".", "comando": c} for n, c in (("app", primeira), ("core", escreve.format(ok, 0)))]
                pedido = SimpleNamespace(modulo="01-x", executar=True, componentes=None, jornadas=None)
                with mock.patch.object(ad, "config", return_value={"suites": suites}):
                    if falhou:
                        with self.assertRaises(SystemExit) as e:
                            ad.cmd_testes(pedido)
                        self.assertIn("app-ios/app", str(e.exception.code))   # a message as the code: the process ends with 1
                        self.assertNotIn("app-ios/core", str(e.exception.code))
                    else:
                        ad.cmd_testes(pedido)
                self.assertEqual(bool(ad.estado_da_suite("01-x", suites[0])[0]), falhou)
                self.assertEqual(ad.estado_da_suite("01-x", suites[1]), ([], False))

    def test_a_partial_run_that_passes_is_not_blamed_for_the_failure_of_a_journey_it_did_not_run(self):
        self.lose_the_device(['<testcase name="b"/>'], jornadas="02-b", antes='<testcase name="a"><failure/></testcase>')
        self.assertEqual(self.falharam, [])

    def test_requested_journeys_that_did_not_run_end_with_error(self):
        """The list has a journey of the other platform, or the machine has no Maestro: nothing runs, and it cannot look like a pass."""
        suite = {"componente": "app-ios", "nome": "e2e", "pasta": ".", "comando": "exit 0", "requer": ["maestro"]}
        for jornadas, tem_maestro, motivo in (("01-a,02-android", True, "Nenhuma suíte"), ("01-a", False, "app-ios/e2e")):
            with self.subTest(jornadas), tempfile.TemporaryDirectory() as pasta, mock.patch.object(ad, "R", pasta), \
                    mock.patch.object(ad, "rr", SimpleNamespace(resolver_modulo=lambda m: m), create=True), \
                    mock.patch.object(ad, "jornadas_da_suite", return_value={"01-a": "a"}), \
                    mock.patch.object(ad, "disponivel", return_value=tem_maestro), \
                    mock.patch.object(ad, "config", return_value={"suites": [suite]}), mock.patch("builtins.print"):
                with self.assertRaises(SystemExit) as e:
                    ad.cmd_testes(SimpleNamespace(modulo="01-x", executar=True, componentes="app-ios/e2e", jornadas=jornadas))
                self.assertIn(motivo, str(e.exception.code))

    def test_a_partial_run_that_is_interrupted_leaves_the_previous_result(self):
        with tempfile.TemporaryDirectory() as pasta, mock.patch.object(ad, "R", pasta), \
                mock.patch.object(ad, "rr", SimpleNamespace(resolver_modulo=lambda m: m), create=True), \
                mock.patch.object(ad, "jornadas_da_suite", return_value={"01-a": "a", "02-b": "b"}), \
                mock.patch.object(ad, "sha_atual", return_value="new"), mock.patch("builtins.print"):
            resultado = Path(pasta, ad.pasta_mod("01-x"), ad.LOCAL, "testes", "app-ios__e2e.xml")
            resultado.parent.mkdir(parents=True)
            antes = '<testsuites><testsuite><testcase name="a"/><testcase name="b"/></testsuite></testsuites>'
            resultado.write_text(antes, encoding="utf-8")
            Path(f"{resultado}.meta.json").write_text('{"sha": "old", "codigo_saida": 0}', encoding="utf-8")
            suite = {"componente": "app-ios", "nome": "e2e", "pasta": ".", "comando": """echo '<testsuite><testcase name="b"/></testsuite>' > "{saida}\""""}
            pedido = SimpleNamespace(modulo="01-x", executar=True, componentes=None, jornadas="02-b")
            with mock.patch.object(ad, "config", return_value={"suites": [suite]}):
                with mock.patch.object(ad.subprocess, "run", side_effect=KeyboardInterrupt), self.assertRaises(KeyboardInterrupt):
                    ad.cmd_testes(pedido)
                self.assertEqual(resultado.read_text(encoding="utf-8"), antes)
                ad.cmd_testes(pedido)
            self.assertEqual({c["nome"] for c in ad.casos_junit(str(resultado))}, {"a", "b"})
            meta = json.loads(Path(f"{resultado}.meta.json").read_text(encoding="utf-8"))
            self.assertEqual((meta["jornadas"]["a"]["sha"], meta["jornadas"]["b"]["sha"]), ("old", "new"))

    def test_a_run_is_kept_even_when_its_attempts_cannot_be_logged(self):
        with tempfile.TemporaryDirectory() as pasta, mock.patch.object(ad, "R", pasta), \
                mock.patch.object(ad, "rr", SimpleNamespace(resolver_modulo=lambda m: m), create=True), \
                mock.patch.object(ad, "jornadas_da_suite", return_value={"01-a": "a"}), \
                mock.patch.object(ad, "raiz_imagens", return_value=os.path.join(pasta, "file", "shots")), \
                mock.patch.object(ad, "sha_atual", return_value="new"), mock.patch("builtins.print"):
            Path(pasta, "file").touch()   # a file where the folder should be: the log cannot be written
            Path(pasta, ad.JORNADAS_MOBILE).mkdir(parents=True)
            suite = {"componente": "app-ios", "nome": "e2e", "pasta": ad.JORNADAS_MOBILE,
                     "comando": """echo '<testsuite><testcase name="a"/></testsuite>' > "{saida}\""""}
            with mock.patch.object(ad, "config", return_value={"suites": [suite]}):
                ad.cmd_testes(SimpleNamespace(modulo="01-x", executar=True, componentes=None, jornadas="01-a"))
            resultado = Path(pasta, ad.pasta_mod("01-x"), ad.LOCAL, "testes", "app-ios__e2e.xml")
            self.assertEqual([c["nome"] for c in ad.casos_junit(str(resultado))], ["a"])
            self.assertEqual(json.loads(Path(f"{resultado}.meta.json").read_text(encoding="utf-8"))["sha"], "new")

    def test_the_simulator_keyboard_is_adjusted_once_before_the_journeys_and_only_with_a_device(self):
        with tempfile.TemporaryDirectory() as pasta, mock.patch.object(ad, "R", pasta), \
                mock.patch.object(ad, "rr", SimpleNamespace(resolver_modulo=lambda m: m), create=True), \
                mock.patch.object(ad, "sha_atual", return_value="new"), mock.patch("builtins.print"):
            Path(pasta, ad.JORNADAS_MOBILE).mkdir(parents=True)
            rodou, ajustes = Path(pasta, "ran"), []
            suite = {"componente": "app-ios", "nome": "e2e", "pasta": ad.JORNADAS_MOBILE, "comando": f"touch {rodou}"}
            for udid, esperado in (("UDID", [("UDID", False)]), ("", [])):
                rodou.unlink(missing_ok=True)
                ajustes.clear()
                with mock.patch.dict(os.environ, {"MFP_IOS_DEVICE": udid}), mock.patch.object(ad, "config", return_value={"suites": [suite]}), \
                        mock.patch.object(ad, "ajustar_teclado", side_effect=lambda u: ajustes.append((u, rodou.exists())) or []):
                    ad.rodar_testes(SimpleNamespace(modulo="01-x", executar=True, componentes=None, jornadas=None))
                self.assertTrue(rodou.exists())
                self.assertEqual(ajustes, esperado)

    def lose_the_device(self, falhas: list[str], reinicia=True, jornadas="01-a,02-b,03-c", antes=""):
        """Runs `testes` over a fake Maestro: each run writes the next XML of `falhas`. Returns (journeys of each run, result, log)."""
        with tempfile.TemporaryDirectory() as pasta, mock.patch.object(ad, "R", pasta), \
                mock.patch.object(ad, "rr", SimpleNamespace(resolver_modulo=lambda m: m), create=True), \
                mock.patch.object(ad, "jornadas_da_suite", return_value={"01-a": "a", "02-b": "b", "03-c": "c"}), \
                mock.patch.object(ad, "raiz_imagens", return_value=os.path.join(pasta, "shots")), \
                mock.patch.object(ad, "reiniciar_simulador", return_value=reinicia) as reinicio, \
                mock.patch.object(ad, "sha_atual", return_value="new"), mock.patch("builtins.print"):
            Path(pasta, ad.JORNADAS_MOBILE).mkdir(parents=True)
            if antes:
                velho = Path(pasta, ad.pasta_mod("01-x"), ad.LOCAL, "testes", "app-ios__e2e.xml")
                velho.parent.mkdir(parents=True)
                velho.write_text(f"<testsuite>{antes}</testsuite>", encoding="utf-8")
                Path(f"{velho}.meta.json").write_text('{"sha": "old", "codigo_saida": 1}', encoding="utf-8")
            for i, corpo in enumerate(falhas, 1):
                Path(pasta, f"{i}.xml").write_text(f"<testsuite>{corpo}</testsuite>", encoding="utf-8")
            comando = f'echo "$MFP_JORNADAS" >> {pasta}/runs; cp {pasta}/$(wc -l < {pasta}/runs | tr -d " ").xml "{{saida}}"; ! grep -q failure "{{saida}}"'
            suite = {"componente": "app-ios", "nome": "e2e", "pasta": ad.JORNADAS_MOBILE, "comando": comando}
            with mock.patch.object(ad, "config", return_value={"suites": [suite]}):
                self.falharam = ad.rodar_testes(SimpleNamespace(modulo="01-x", executar=True, componentes=None, jornadas=jornadas))
            resultado = Path(pasta, ad.pasta_mod("01-x"), ad.LOCAL, "testes", "app-ios__e2e.xml")
            casos = {c["nome"]: c["status"] for c in ad.casos_junit(str(resultado))}
            saiu = json.loads(Path(f"{resultado}.meta.json").read_text(encoding="utf-8"))["codigo_saida"]
            log = [(x["jornada"], x["resultado"]) for x in map(json.loads, Path(pasta, "shots", ad.TENTATIVAS).read_text(encoding="utf-8").splitlines())]
            return Path(pasta, "runs").read_text(encoding="utf-8").splitlines(), casos, saiu, log, reinicio.call_count

    def run_with_a_prepared_journey(self, jornadas, falha=""):
        """Runs `testes` with 03-c asking for a prepared device. Returns (journeys of each run, device preparations, result)."""
        with tempfile.TemporaryDirectory() as pasta, mock.patch.object(ad, "R", pasta), \
                mock.patch.object(ad, "rr", SimpleNamespace(resolver_modulo=lambda m: m), create=True), \
                mock.patch.object(ad, "jornadas_da_suite", return_value={"01-a": "a", "02-b": "b", "03-c": "c"}), \
                mock.patch.object(ad, "preparos_das_jornadas", lambda _, js: {j: "scripts/dark.mjs" for j in js if j == "03-c"}), \
                mock.patch.object(ad, "raiz_imagens", return_value=os.path.join(pasta, "shots")), \
                mock.patch.object(ad, "sha_atual", return_value="new"), mock.patch("builtins.print"), \
                mock.patch.dict(os.environ, {"MFP_ANDROID_DEVICE": "emulator-5554", "PATH": f"{pasta}:{os.environ['PATH']}"}):
            Path(pasta, ad.JORNADAS_MOBILE).mkdir(parents=True)
            node = Path(pasta, "node")   # what the script does: the device of its first argument, then the command
            node.write_text(f'#!/bin/sh\necho "$1 $2" >> {pasta}/prepared\nshift 3\nexec "$@"\n', encoding="utf-8")
            node.chmod(0o755)
            comando = (f'echo "$MFP_JORNADAS" >> {pasta}/runs; {{{{ echo "<testsuite>"; for j in $(echo $MFP_JORNADAS | tr , " "); do '
                       f'echo "<testcase name=\\"${{{{j#*-}}}}\\">$([ "$j" = "{falha}" ] && echo "<failure/>")</testcase>"; done; echo "</testsuite>"; }}}} > "{{saida}}"')
            suite = {"componente": "app-android", "nome": "e2e", "pasta": ad.JORNADAS_MOBILE, "comando": comando.replace("{{", "{").replace("}}", "}")}
            with mock.patch.object(ad, "config", return_value={"suites": [suite]}):
                falharam = ad.rodar_testes(SimpleNamespace(modulo="01-x", executar=True, componentes=None, jornadas=jornadas))
            resultado = Path(pasta, ad.pasta_mod("01-x"), ad.LOCAL, "testes", "app-android__e2e.xml")
            casos = {c["nome"]: c["status"] for c in ad.casos_junit(str(resultado))}
            preparos = Path(pasta, "prepared")
            return (Path(pasta, "runs").read_text(encoding="utf-8").split(), preparos.read_text(encoding="utf-8").splitlines() if preparos.exists() else [],
                    casos, falharam)

    def test_a_journey_that_needs_a_prepared_device_runs_apart_and_through_its_script(self):
        prepared = ["scripts/dark.mjs emulator-5554"]
        for jornadas, rodadas, nomes in ((None, ["01-a,02-b", "03-c"], "abc"), ("01-a,03-c", ["01-a", "03-c"], "ac"), ("03-c", ["03-c"], "c")):
            self.assertEqual(self.run_with_a_prepared_journey(jornadas), (rodadas, prepared, {n: "passou" for n in nomes}, []))
        self.assertEqual(self.run_with_a_prepared_journey("01-a,02-b")[:2], (["01-a,02-b"], []))

    def test_a_prepared_journey_that_fails_fails_the_whole_run(self):
        _, _, casos, falharam = self.run_with_a_prepared_journey(None, falha="03-c")
        self.assertEqual((casos, falharam), ({"a": "passou", "b": "passou", "c": "falhou"}, ["app-android/e2e"]))

    def test_without_maestro_a_full_run_skips_the_prepared_journey_and_an_asked_one_fails(self):
        suite = {"componente": "app-android", "nome": "e2e", "pasta": ad.JORNADAS_MOBILE, "comando": "exit 9", "requer": "no-such-maestro"}
        for jornadas, falharam in ((None, []), ("03-c", ["app-android/e2e"]), ("01-a,03-c", ["app-android/e2e"])):
            with tempfile.TemporaryDirectory() as pasta, mock.patch.object(ad, "R", pasta), mock.patch("builtins.print"), \
                    mock.patch.object(ad, "rr", SimpleNamespace(resolver_modulo=lambda m: m), create=True), \
                    mock.patch.object(ad, "jornadas_da_suite", return_value={"01-a": "a", "03-c": "c"}), \
                    mock.patch.object(ad, "preparos_das_jornadas", lambda _, js: {j: "scripts/dark.mjs" for j in js if j == "03-c"}), \
                    mock.patch.object(ad, "config", return_value={"suites": [suite]}):
                self.assertEqual(ad.rodar_testes(SimpleNamespace(modulo="01-x", executar=True, componentes=None, jornadas=jornadas)), falharam)

    def test_an_interrupted_run_lets_the_script_give_the_device_back(self):
        with tempfile.TemporaryDirectory() as pasta:
            Path(pasta, ad.JORNADAS_MOBILE).mkdir(parents=True)
            node = Path(pasta, "node")
            node.write_text(f'#!/bin/sh\ntrap : INT\ntouch {pasta}/started\nsleep 1\nsleep 1\ntouch {pasta}/restored\n', encoding="utf-8")
            node.chmod(0o755)
            code = (f"import sys; sys.path.insert(0, {os.path.dirname(os.path.abspath(ad.__file__))!r})\n"
                    f"import auditoria_dev as ad\nfrom types import SimpleNamespace as N\nad.R = {pasta!r}\nad.rr = N(resolver_modulo=lambda m: m)\n"
                    "ad.jornadas_da_suite = lambda *_: {'03-c': 'c'}\nad.preparos_das_jornadas = lambda *_: {'03-c': 'scripts/dark.mjs'}\n"
                    "ad.config = lambda *_: {'suites': [{'componente': 'app-android', 'nome': 'e2e', 'pasta': ad.JORNADAS_MOBILE, 'comando': 'true'}]}\n"
                    "ad.rodar_testes(N(modulo='01-x', executar=True, componentes=None, jornadas='03-c'))\n")
            p = subprocess.Popen([sys.executable, "-c", code], start_new_session=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                                 env={**os.environ, "MFP_ANDROID_DEVICE": "emulator-5554", "PATH": f"{pasta}:{os.environ['PATH']}"})
            limite = time.time() + 20
            while not Path(pasta, "started").exists() and time.time() < limite:
                time.sleep(0.05)
            os.killpg(p.pid, signal.SIGINT)   # Ctrl+C in the terminal
            p.wait(20)
            while not Path(pasta, "restored").exists() and time.time() < limite:
                time.sleep(0.05)
            self.assertTrue(Path(pasta, "restored").exists())

    LOST = '<testcase name="a"/><testcase name="b"><failure>maestro.DeviceUnreachableException: Device became unreachable during viewHierarchy</failure></testcase>'

    def test_a_lost_simulator_is_restarted_and_only_what_is_missing_runs_once_more(self):
        for jornadas in ("01-a,02-b,03-c", None):
            rodadas, casos, saiu, log, _ = self.lose_the_device([self.LOST, '<testcase name="b"/><testcase name="c"/>'], jornadas=jornadas)
            self.assertEqual(rodadas, [jornadas or "", "02-b,03-c"])
            self.assertEqual((casos, saiu, self.falharam), ({"a": "passou", "b": "passou", "c": "passou"}, 0, []))
            self.assertEqual(log, [("a", "passou"), ("b", "falhou"), ("c", "sem resultado"), ("b", "passou"), ("c", "passou")])

    def test_the_restart_touches_only_that_simulator_and_turns_its_keyboard_back_on(self):
        with mock.patch.object(ad.subprocess, "run", return_value=SimpleNamespace(returncode=0, stdout="1")) as run:
            self.assertTrue(ad.reiniciar_simulador("UDID"))
        comandos = [c.args[0] for c in run.call_args_list]
        self.assertEqual([c[2] for c in comandos], ["shutdown", "bootstatus", *["spawn"] * 2])
        self.assertTrue(all(c[3] == "UDID" for c in comandos))
        self.assertTrue(all(c[-3:] == ["AutomaticMinimizationEnabled", "-bool", "false"] for c in comandos[2:]))

        with mock.patch.object(ad.subprocess, "run", return_value=SimpleNamespace(returncode=1)) as run:
            self.assertFalse(ad.reiniciar_simulador("UDID"))   # não ligou: não mexe no teclado
            self.assertFalse(ad.reiniciar_simulador(""))
        self.assertEqual(run.call_count, 2)

    def test_without_xcrun_the_keyboard_is_reported_as_not_adjusted(self):
        with mock.patch.object(ad.subprocess, "run", side_effect=OSError):
            self.assertEqual(ad.ajustar_teclado("UDID"), list(ad.DOMINIOS_DO_TECLADO))

    def test_a_simulator_lost_twice_or_not_restarted_stays_failed(self):
        rodadas, casos, saiu, _, reinicios = self.lose_the_device([self.LOST, self.LOST.replace('<testcase name="a"/>', "")])
        self.assertEqual((len(rodadas), reinicios, casos["b"], saiu, self.falharam), (2, 1, "falhou", 1, ["app-ios/e2e"]))
        self.assertEqual(len(self.lose_the_device([self.LOST], reinicia=False)[0]), 1)
        self.assertEqual(self.falharam, ["app-ios/e2e"])

    def test_a_journey_that_really_failed_still_fails_the_run_after_the_others_are_recovered(self):
        real = self.LOST.replace('<testcase name="a"/>', '<testcase name="a"><failure>Element not found: Salvar</failure></testcase>')
        rodadas, casos, _, _, _ = self.lose_the_device([real, '<testcase name="b"/><testcase name="c"/>'])
        self.assertEqual((rodadas[1], casos), ("02-b,03-c", {"a": "falhou", "b": "passou", "c": "passou"}))
        self.assertEqual(self.falharam, ["app-ios/e2e"])

    def test_an_unknown_error_counts_as_the_lost_simulator_only_after_the_loss(self):
        caso = '<testcase name="{}" timestamp="2026-12-27T17:0{}:00"><failure>{}</failure></testcase>'
        perda, desconhecido, real = "Device became unreachable during touch", "Unknown error", "Element not found: Salvar"
        titulos = {"01-a": "a", "02-b": "b", "03-c": "c"}
        with tempfile.TemporaryDirectory() as pasta:
            xml = Path(pasta, "s.xml")
            for (a, b, c), esperado in (((desconhecido, perda, desconhecido), ["02-b", "03-c"]), ((perda, real, desconhecido), ["01-a", "03-c"]),
                                        ((desconhecido, real, desconhecido), [])):
                casos = [caso.format("c", 3, c), caso.format("a", 1, a), caso.format("b", 2, b)]   # the file is not always in order
                xml.write_text(f"<testsuite>{''.join(casos)}</testsuite>", encoding="utf-8")
                self.assertEqual(ad.jornadas_a_retomar(str(xml), "", titulos), esperado)

    def test_an_unknown_error_after_a_journey_that_passed_is_not_the_lost_simulator(self):
        caso = '<testcase name="{}" timestamp="2026-12-27T17:0{}:00">{}</testcase>'
        with tempfile.TemporaryDirectory() as pasta:
            xml = Path(pasta, "s.xml")
            xml.write_text("<testsuite>" + caso.format("a", 1, "<failure>Device became unreachable</failure>") + caso.format("b", 2, "")
                           + caso.format("c", 3, "<failure>Unknown error</failure>") + "</testsuite>", encoding="utf-8")
            self.assertEqual(ad.jornadas_a_retomar(str(xml), "", {"01-a": "a", "02-b": "b", "03-c": "c"}), ["01-a"])

    def test_without_a_junit_the_journey_that_really_failed_is_not_repeated(self):
        titulos = {"01-a": "jornada a", "02-b": "jornada b", "03-c": "jornada c"}
        texto = "[Passed] jornada a (10s)\n[Failed] jornada b (20s) (Element not found: Salvar)\n{}Device became unreachable during touch"
        for queda in ("", "[Failed] jornada c (3s) (", "[Failed] jornada c (3s) (Unknown error)\n"):
            self.assertEqual(ad.jornadas_a_retomar("/nao/existe.xml", texto.format(queda), titulos), ["01-a", "03-c"])
        self.assertEqual(ad.jornadas_a_retomar("/nao/existe.xml", "[Failed] jornada b (20s) (Element not found)", titulos), [])

    def test_a_journey_that_really_fails_is_never_repeated(self):
        falha = '<testcase name="a"/><testcase name="b"><failure>Element not found: Salvar</failure></testcase>'
        rodadas, casos, _, _, reinicios = self.lose_the_device([falha])
        self.assertEqual((len(rodadas), casos["b"], reinicios), (1, "falhou", 0))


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


class OutroServicoTest(unittest.TestCase):
    """A screen may read a query of another service: its sample answer is checked against that service's contract."""

    def dados(self, result):
        schema = {"properties": {"result": {"type": "object", "properties": {"access": {"enum": ["granted"]}}, "required": ["access"]}}}
        fixture = {"contrato": "agent", "data_de_referencia": "2026-12-08", "respostas": {},
                   "respostas_de_outros_servicos": {"family": {"GetMyMcpAccess": [{"caso": "a", "result": result}]}}}
        ctx = {"rfs": [{"telas": ["T"], "contratos": ["QRY-GetMyMcpAccess"]}]}
        with mock.patch.object(ad, "ler_json", side_effect=lambda p, d=None: schema if "/family/queries/" in p else fixture if p.endswith("04-x.json") else d), \
                mock.patch.object(ad, "config", return_value={}), mock.patch.object(ad, "_telas_do_modulo", return_value={}):
            return ad.dados_do_modulo("04-x", ctx)

    def test_a_valid_answer_counts_as_the_example(self):
        d = self.dados({"access": "granted"})
        self.assertEqual((d["erros"], d["com_exemplo"]), ([], ["GetMyMcpAccess"]))

    def test_an_answer_outside_the_contract_is_an_error(self):
        self.assertTrue(self.dados({})["erros"])

    def test_a_backoffice_query_is_checked_against_the_admin_contract(self):
        schema = {"properties": {"result": {"type": "object", "required": ["role"]}}}
        fixture = {"contrato": "backoffice", "data_de_referencia": "2026-12-08",
                   "respostas": {"AdminGetMyOperator": [{"caso": "a", "result": {}}]}}
        ctx = {"rfs": [{"telas": ["T"], "contratos": ["QRY-AdminGetMyOperator"]}]}
        with mock.patch.object(ad, "ler_json", side_effect=lambda p, d=None: schema if "/backoffice/admin/queries/" in p else fixture if p.endswith("05-x.json") else d), \
                mock.patch.object(ad, "config", return_value={}), mock.patch.object(ad, "_telas_do_modulo", return_value={}):
            erros = ad.dados_do_modulo("05-x", ctx)["erros"]
        self.assertEqual(len(erros), 1)
        self.assertIn("role", erros[0])


class NomesDosTestesSwiftTest(unittest.TestCase):
    """DIV-2071: two suites may use the same function name; each result keeps the title of its own suite."""

    SUITE = '@Suite("x")\nstruct {s} {{\n    @Test("[{rf}] C0{n} Dependente", arguments: [Erro(.rede)])\n    @MainActor func dependent() async throws {{}}\n}}\n'
    XML = ('<testsuites><testsuite name="s"><testcase classname="PTests.ATests" name="dependent()"/><testcase classname="PTests.BTests" name="dependent()">'
           '<failure message="x"/></testcase><testcase classname="PTests.CTests" name="dependent()"/></testsuite></testsuites>')

    def test_same_function_name_in_two_suites(self):
        with tempfile.TemporaryDirectory() as tmp, mock.patch.object(ad, "R", tmp):
            testes = os.path.join(tmp, "codigo/apps/app-ios/Packages/P/Tests/PTests")
            xml = os.path.join(tmp, ad.PASTA, "03-b", ad.LOCAL, "testes")
            os.makedirs(testes)
            os.makedirs(xml)
            for s, rf, n in (("ATests", "RF-SAU-A-001", 1), ("BTests", "RF-SAU-B-002", 2)):
                with open(os.path.join(testes, f"{s}.swift"), "w", encoding="utf-8") as f:
                    f.write(self.SUITE.format(s=s, rf=rf, n=n))
            with open(os.path.join(xml, "app-ios__p.xml"), "w", encoding="utf-8") as f:
                f.write(self.XML)
            por_rf = ad.carregar_testes("03-b")["por_rf"]
        achado = {rf: [(c["criterios"], c["status"]) for c in comps["app-ios"]] for rf, comps in por_rf.items()}
        # the result of a suite without that title in the repository (CTests) proves nothing
        self.assertEqual(achado, {"RF-SAU-A-001": [(["C01"], "passou")], "RF-SAU-B-002": [(["C02"], "falhou")]})

    def test_same_suite_and_function_in_two_packages(self):
        with tempfile.TemporaryDirectory() as tmp, mock.patch.object(ad, "R", tmp):
            for alvo, rf, n in (("HomeTests", "RF-INI-A-001", 1), ("GoalsTests", "RF-SAU-B-002", 2)):
                pasta = os.path.join(tmp, "codigo/apps/app-ios/Packages", alvo, "Tests", alvo)
                os.makedirs(pasta)
                with open(os.path.join(pasta, "SameTests.swift"), "w", encoding="utf-8") as f:
                    f.write(self.SUITE.format(s="SameTests", rf=rf, n=n))
            nomes = ad.nomes_swift()
        self.assertEqual(nomes, {("HomeTests.SameTests", "dependent"): "[RF-INI-A-001] C01 Dependente",
                                 ("GoalsTests.SameTests", "dependent"): "[RF-SAU-B-002] C02 Dependente"})


class PythonDoMacTest(unittest.TestCase):
    """The `python3` of the MacBook Air is 3.9, which rejects what f-strings only accept since 3.12."""

    @unittest.skipUnless(hasattr(tokenize, "FSTRING_START"), "only Python 3.12+ splits an f-string into tokens")
    def test_no_tool_needs_the_f_strings_of_python_3_12(self):
        raiz = Path(__file__).resolve().parents[3]
        erros = []
        for arq in sorted(raiz.glob("*/**/_ferramentas/*.py")):
            if {"node_modules", ".claude"} & set(arq.relative_to(raiz).parts):
                continue
            aspas = []
            with open(arq, encoding="utf-8") as f:
                for t in tokenize.generate_tokens(f.readline):
                    if t.type == tokenize.FSTRING_START:
                        nova = t.string.lstrip("rRfFbB")
                    elif t.type == tokenize.STRING:
                        nova = t.string.lstrip("rRbBuU")
                        nova = nova[:3] if nova[:3] in ('"""', "'''") else nova[0]
                    elif t.type == tokenize.FSTRING_END:
                        aspas.pop()
                        continue
                    else:
                        continue
                    if aspas and (nova in aspas or "\\" in t.string):
                        erros.append(f"{arq.relative_to(raiz)}:{t.start[0]}")
                    if t.type == tokenize.FSTRING_START:
                        aspas.append(nova)
        self.assertEqual(erros, [])


if __name__ == "__main__":
    unittest.main()
