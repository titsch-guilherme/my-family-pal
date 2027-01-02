"""Tests for the choice of the Maestro journeys a pull request runs (DEC-2020).

    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/test_jornadas_do_pr.py
"""
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder out of the path
import jornadas_do_pr as jp  # noqa: E402

RF = "RF-X-A-001"
MOD = "02-x"


def fluxo(corpo, *tags):
    return "appId: x\nname: n\ntags:\n" + "".join(f"  - {t}\n" for t in tags) + "---\n" + corpo


def por_plataforma(plat, sub):
    return f"- runFlow:\n    when:\n      platform: {plat}\n    commands:\n      - runFlow: ../../subflows/{sub}.yaml\n"


class ChoiceTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.e2e = Path(tmp.name)
        self.write("subflows/common.yaml", "appId: x\n---\n- back\n")
        self.write("subflows/deep.yaml", "appId: x\n---\n- back\n")
        self.write("subflows/middle.yaml", "appId: x\n---\n- runFlow:\n    file: deep.yaml\n    env:\n      A: b\n")
        self.write("subflows/only-ios.yaml", "appId: x\n---\n- openLink: y\n")
        self.write("scripts/pre-voo.js", "")
        base = "- runScript: ../../scripts/pre-voo.js\n- runFlow: ../../subflows/common.yaml\n"
        self.write(f"flows/{MOD}/01-long.yaml", fluxo(base + "- back\n" * 20 + "- runFlow: ../../subflows/middle.yaml\n", "and", "ios"))
        self.write(f"flows/{MOD}/02-short.yaml", fluxo(base + "- back\n" + por_plataforma("iOS", "only-ios"), "and", "ios"))
        self.write(f"flows/{MOD}/03-iphone.yaml", fluxo(base + "- back\n" * 5, "ios"))
        self.write("flows/x/old-mock.yaml", fluxo("- back\n", "and"))

    def write(self, nome, texto):
        p = Path(self.e2e, nome)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(texto, encoding="utf-8")

    def choose(self, *alterados, plat="and", tocados=(), muda_app=True, situacao="coberto"):
        matriz = [{"modulo": MOD, "rf": RF, "plataforma": p, "situacao": situacao, "jornada": "01-long"} for p in ("and", "ios")]
        jp.percurso.cache_clear()
        js, sem = jp.escolher(self.e2e, plat, set(alterados), set(tocados), matriz, muda_app)
        return [j for _, j in js], sem

    def test_a_touched_rf_brings_the_journey_of_the_matrix(self):
        self.assertEqual(self.choose(tocados=[RF]), (["01-long"], []))

    def test_only_on_the_platform_the_pull_request_changes(self):
        self.assertEqual(self.choose(tocados=[RF], muda_app=False), ([], []))

    def test_common_code_brings_the_first_access_journey(self):
        mod, nome = jp.ad.PRIMEIRO_ACESSO
        self.write(f"flows/{mod}/{nome}.yaml", fluxo("- back\n", "and"))
        for plat, muda, esperado in (("and", True, [nome]), ("and", False, []), ("ios", True, [])):
            js, _ = jp.escolher(self.e2e, plat, set(), set(), [], True, muda)
            self.assertEqual([j for _, j in js], esperado)

    def test_a_touched_rf_without_a_journey_is_named(self):
        self.assertEqual(self.choose(tocados=[RF], situacao="a-cobrir"), ([], [RF]))

    def test_a_changed_journey_runs_on_its_platforms(self):
        f = f"flows/{MOD}/03-iphone.yaml"
        self.assertEqual(self.choose(f, plat="ios")[0], ["03-iphone"])
        self.assertEqual(self.choose(f)[0], [])

    def test_a_journey_names_the_script_that_prepares_the_device_and_runs_when_it_changes(self):
        nome = f"flows/{MOD}/04-dark.yaml"
        self.write("scripts/screen-off.mjs", "")
        self.write(nome, fluxo("- back\n# - preparo-other\n", "and", "preparo-screen-off"))
        self.assertEqual(jp.preparo_da_jornada(Path(self.e2e, nome)), "scripts/screen-off.mjs")
        self.assertEqual(jp.preparo_da_jornada(Path(self.e2e, f"flows/{MOD}/01-long.yaml")), "")
        self.assertEqual(self.choose("scripts/screen-off.mjs")[0], ["04-dark"])

    def test_the_script_that_builds_a_media_file_brings_the_journey_that_uses_it(self):
        self.write("scripts/big-photo.mjs", "")
        self.write(f"flows/{MOD}/05-photo.yaml", fluxo("- addMedia:\n    - ../../media/gerado/big-photo.jpg\n", "and"))
        self.assertEqual(self.choose("scripts/big-photo.mjs")[0], ["05-photo"])
        self.assertEqual(self.choose("scripts/big-photo.mjs", plat="ios")[0], [])
        self.write(f"flows/{MOD}/06-photo.yaml", fluxo("- addMedia:\n    - ../../media/gerado/no-script.jpg\n", "and"))
        with self.assertRaisesRegex(SystemExit, r"06-photo\.yaml .* falta scripts/no-script\.mjs"):
            self.choose("scripts/big-photo.mjs")

    def test_a_changed_subflow_brings_the_shortest_journey_that_uses_it(self):
        self.assertEqual(self.choose("subflows/common.yaml")[0], ["02-short"])
        self.assertEqual(self.choose("subflows/deep.yaml")[0], ["01-long"])   # through another subflow

    def test_a_journey_already_chosen_proves_the_subflow(self):
        self.assertEqual(self.choose("subflows/common.yaml", tocados=[RF])[0], ["01-long"])

    def test_a_subflow_of_the_other_platform_brings_nothing(self):
        self.assertEqual(self.choose("subflows/only-ios.yaml")[0], [])
        self.assertEqual(self.choose("subflows/only-ios.yaml", plat="ios")[0], ["02-short"])

    def test_a_step_split_by_platform_stays_the_same_where_it_did_not_change(self):
        old = "- back\n- runFlow:\n    file: a.yaml\n    env:\n      A: b\n- tapOn: \"X\"\n"
        split = ("- back\n- runFlow:\n    when:\n      platform: Android\n    commands:\n      - tapOn: \"Y\"\n"
                 "- runFlow:\n    when:\n      platform: iOS\n    commands:\n      - runFlow:\n          file: a.yaml\n          env:\n            A: b\n- tapOn: \"X\"\n")
        self.assertEqual(jp.linhas_da_plataforma(split, "ios"), old.splitlines())
        self.assertNotEqual(jp.linhas_da_plataforma(split, "and"), old.splitlines())
        with_condition = split.replace("      platform: iOS\n", "      platform: iOS\n      visible: \"X\"\n")
        self.assertNotEqual(jp.linhas_da_plataforma(with_condition, "ios"), old.splitlines())

    def test_scripts_the_runner_and_documents(self):
        self.assertEqual(self.choose("scripts/pre-voo.js")[0], ["02-short"])
        self.assertEqual(self.choose("scripts/rodar.sh")[0], ["02-short"])
        self.assertEqual(self.choose("README.md", "scripts/check-black-box.mjs", "subflows/removed.yaml")[0], [])

    def test_the_old_mock_flows_stay_out(self):
        self.assertEqual({m for m, _ in jp.jornadas(self.e2e, "and")}, {MOD})


class CompleteRunSummaryTest(unittest.TestCase):
    def test_names_each_journey_that_did_not_pass(self):
        texto, passou = jp.resumo_da_rodada("and", {MOD: {"01-a": "passou", "02-b": "falhou", "03-c": "sem resultado"}}, "abc", "d")
        self.assertFalse(passou)
        self.assertIn("1 de 3 jornadas passaram", texto)
        self.assertIn(f"| `{MOD}/02-b` | falhou |", texto)
        self.assertIn(f"| `{MOD}/03-c` | sem resultado |", texto)

    def test_a_clean_run(self):
        texto, passou = jp.resumo_da_rodada("ios", {MOD: {"01-a": "passou"}}, "abc", "d")
        self.assertTrue(passou)
        self.assertNotIn("| Jornada |", texto)


class CompleteRunTest(unittest.TestCase):
    def test_a_skipped_suite_does_not_pass_with_the_result_of_an_earlier_run(self):
        """`testes` skips the suite when the Maestro is missing and leaves the old file where it was."""
        with tempfile.TemporaryDirectory() as raiz:
            resultado = Path(raiz, "app-android__e2e.xml")
            resultado.write_text('<testsuites><testsuite><testcase name="a"/></testsuite></testsuites>', encoding="utf-8")
            suite = {"componente": "app-android", "nome": "e2e"}
            with mock.patch.multiple(jp.ad, R=raiz, config=lambda m: {"suites": [suite]}, roda_jornadas=lambda m, s: "and",
                                     arquivo_da_suite=lambda m, s: str(resultado), jornadas_da_suite=lambda m, s: {"01-a": "a"},
                                     sha_atual=lambda: "abc"), \
                    mock.patch.object(jp, "jornadas", lambda e2e, plat: {(MOD, "01-a"): None}), \
                    mock.patch.object(jp.subprocess, "run"), mock.patch("builtins.print"):
                self.assertEqual(jp.rodar_completa("and", None), 1)
            self.assertIn("sem resultado", Path(raiz, jp.ad.PASTA, jp.ad.LOCAL, "rodada-completa-and.md").read_text(encoding="utf-8"))


class RepositoryTest(unittest.TestCase):
    def test_every_file_a_journey_names_exists(self):
        """A reference the reader gets wrong would drop a journey from the list without a word."""
        e2e = jp.cob.RAIZ / "codigo" / "e2e-mobile"
        for plat in ("and", "ios"):
            achadas = jp.jornadas(e2e, plat)
            self.assertTrue(achadas)
            for arq in achadas.values():
                arquivos, passos = jp.percurso(arq.resolve(), plat)
                self.assertGreater(passos, 10, arq.name)
                for a in arquivos:
                    for l in a.read_text(encoding="utf-8").splitlines():
                        if a.suffix != ".js" and (m := jp.REFERENCIA.match(l)):
                            self.assertTrue((a.parent / m[1]).is_file(), f"{a.name}: {m[1]}")


if __name__ == "__main__":
    unittest.main()
