"""Tests for the queue that hands Maestro journeys to the devices of one Mac (DEC-2381).

    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/test_fila_de_jornadas.py
"""
import contextlib
import io
import json
import signal
import subprocess
import sys
import tempfile
import threading
import time
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder out of the path
import fila_de_jornadas as fj  # noqa: E402

SUITE = "app-ios/e2e"
# Stands for `auditoria_dev.py testes`: writes the JUnit and its meta file like the real one, after the time the test asks for.
FAKE = r'''
import json, pathlib, sys, time
destino, titulo, modo, espera = pathlib.Path(sys.argv[1]), sys.argv[2], sys.argv[3], float(sys.argv[4])
time.sleep(espera)
if modo == "nada":
    sys.exit(2)
falha = {"falhou": "<failure>Assertion is false</failure>", "caiu": "<failure>maestro.DeviceUnreachableException: Device became unreachable</failure>"}.get(modo, "")
arq = destino / "app-ios__e2e.xml"
arq.write_text(f'<testsuites><testsuite name="e2e"><testcase name="{titulo}" time="1">{falha}</testcase></testsuite></testsuites>')
saida = 0 if modo == "passou" else 1
pathlib.Path(str(arq) + ".meta.json").write_text(json.dumps({"sha": "novo", "data": "agora", "comando": "x", "codigo_saida": saida}))
sys.exit(saida)
'''


def jornada(nome, segundos=60, plat="ios"):
    return fj.Jornada(plat, "02-x", nome, SUITE, f"[RF] {nome}", segundos)


class QueueTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.pasta = Path(tmp.name)
        self.final = self.pasta / "testes" / "app-ios__e2e.xml"
        self.inicio, self.usos = {}, []
        for alvo, nome, valor in ((fj.ad, "config", lambda m: {"suites": [{"componente": "app-ios", "nome": "e2e"}]}),
                                  (fj.ad, "arquivo_da_suite", lambda m, s: str(self.final)), (fj.ad, "R", str(self.pasta))):
            p = mock.patch.object(alvo, nome, valor)
            p.start()
            self.addCleanup(p.stop)

    def run_queue(self, fila, aparelhos, modos=None, espera=0.0):
        def comando(j, a, destino):
            self.usos.append((a.nome, j.nome))
            return [sys.executable, "-I", "-c", FAKE, str(destino), j.titulo, (modos or {}).get(j.nome, "passou"), str(espera)], {}
        f = fj.Fila(fila, aparelhos, self.pasta / "fila", "novo")
        with mock.patch.object(fj, "comando", comando), contextlib.redirect_stdout(io.StringIO()):
            f.rodar()
        return f

    def results(self):
        return {c["nome"]: c["status"] for c in fj.ad.casos_junit(str(self.final))}

    def test_every_journey_runs_once_and_lands_in_the_module_result(self):
        fila = [jornada(str(n)) for n in range(6)]
        f = self.run_queue(fila, fj.aparelhos(["A", "B"], [], []), espera=0.1)
        self.assertEqual(sorted(j for _, j in self.usos), [str(n) for n in range(6)])
        self.assertEqual({a for a, _ in self.usos}, {"iPhone 1", "iPhone 2"})
        self.assertEqual(self.results(), {j.titulo: "passou" for j in fila})
        meta = json.loads(Path(f"{self.final}.meta.json").read_text())
        self.assertEqual((set(meta["jornadas"]), meta["codigo_saida"]), ({j.titulo for j in fila}, 0))
        self.assertTrue(fj.resumo(fila, f.resultados, "s", "q")[1])

    def test_a_device_never_runs_two_journeys_at_once(self):
        juntas, vivas, trava = [], {}, threading.Lock()
        original = fj.Fila._jornada

        def medir(fila, j, a):
            with trava:
                vivas[a.nome] = vivas.get(a.nome, 0) + 1
                juntas.append(vivas[a.nome])
            try:
                return original(fila, j, a)
            finally:
                with trava:
                    vivas[a.nome] -= 1
        with mock.patch.object(fj.Fila, "_jornada", medir):
            self.run_queue([jornada(str(n)) for n in range(5)], fj.aparelhos(["A", "B"], [], []))
        self.assertEqual(max(juntas), 1)

    def test_a_failed_journey_is_not_repeated_and_the_device_goes_on(self):
        fila = [jornada("1"), jornada("2")]
        f = self.run_queue(fila, fj.aparelhos(["A"], [], []), {"1": "falhou"})
        self.assertEqual([j for _, j in self.usos], ["1", "2"])
        self.assertEqual([f.resultados[j][0] for j in fila], ["falhou", "passou"])
        self.assertFalse(fj.resumo(fila, f.resultados, "s", "q")[1])

    def test_a_lost_device_leaves_the_rest_to_the_others(self):
        for modo in ("caiu", "nada"):
            with self.subTest(modo):
                self.usos.clear()
                fila = [jornada(str(n)) for n in range(4)]
                f = self.run_queue(fila, fj.aparelhos(["A", "B"], [], []), {"0": modo}, espera=0.1)
                perdido = next(a for a, j in self.usos if j == "0")
                self.assertEqual([j for a, j in self.usos if a == perdido], ["0"])
                self.assertEqual([f.resultados[j][0] for j in fila[1:]], ["passou"] * 3)
                self.assertNotEqual(f.resultados[fila[0]][0], "passou")

    def test_with_no_device_left_the_rest_is_reported_and_the_run_fails(self):
        fila = [jornada("0"), jornada("1")]
        f = self.run_queue(fila, fj.aparelhos(["A"], [], []), {"0": "nada"})
        texto, passou = fj.resumo(fila, f.resultados, "s", "q")
        self.assertIn("02-x/1 (iOS)` | sem rodar | nenhum", texto)
        self.assertFalse(passou)

    def test_the_old_result_of_the_other_journeys_stays(self):
        self.final.parent.mkdir(parents=True)
        self.final.write_text('<testsuites><testsuite><testcase name="[RF] antiga"/><testcase name="[RF] 1"><failure>x</failure></testcase></testsuite></testsuites>')
        Path(f"{self.final}.meta.json").write_text(json.dumps({"sha": "velho", "data": "ontem", "codigo_saida": 1}))
        self.run_queue([jornada("1")], fj.aparelhos(["A"], [], []))
        self.assertEqual(self.results(), {"[RF] antiga": "passou", "[RF] 1": "passou"})
        meta = json.loads(Path(f"{self.final}.meta.json").read_text())
        self.assertEqual((meta["jornadas"]["[RF] antiga"]["sha"], meta["jornadas"]["[RF] 1"]["sha"], meta["codigo_saida"]), ("velho", "novo", 0))

    def test_a_journey_that_never_started_keeps_the_old_result(self):
        self.final.parent.mkdir(parents=True)
        self.final.write_text('<testsuites><testsuite><testcase name="[RF] 1"/></testsuite></testsuites>')
        self.run_queue([jornada("1")], fj.aparelhos(["A"], [], []), {"1": "nada"})
        self.assertEqual(self.results(), {"[RF] 1": "passou"})

    def test_stopping_kills_what_runs_and_keeps_the_old_result(self):
        fila = [jornada("1"), jornada("2")]
        antigo = signal.signal(signal.SIGALRM, signal.default_int_handler)
        self.addCleanup(signal.signal, signal.SIGALRM, antigo)
        signal.setitimer(signal.ITIMER_REAL, 0.7)
        comeco = time.monotonic()
        f = self.run_queue(fila, fj.aparelhos(["A"], [], []), espera=30)
        self.assertLess(time.monotonic() - comeco, 10)
        self.assertEqual((f.resultados[fila[0]][0], fila[1] in f.resultados, self.final.exists()), ("interrompida", False, False))

    def test_a_commit_made_during_the_queue_is_not_what_the_result_proves(self):
        with mock.patch.object(sys.modules[__name__], "FAKE", FAKE.replace('"sha": "novo"', '"sha": "outro"')):
            self.run_queue([jornada("1")], fj.aparelhos(["A"], [], []))
        meta = json.loads(Path(f"{self.final}.meta.json").read_text())
        self.assertEqual((meta["sha"], meta["jornadas"]["[RF] 1"]["sha"]), ("novo", "novo"))

    def test_the_old_exit_code_is_not_blamed_on_the_new_journey(self):
        """An old run that ended in error with every test green keeps its error until all of it runs again."""
        self.final.parent.mkdir(parents=True)
        self.final.write_text('<testsuites><testsuite><testcase name="[RF] antiga"/></testsuite></testsuites>')
        Path(f"{self.final}.meta.json").write_text(json.dumps({"sha": "velho", "data": "ontem", "codigo_saida": 1}))
        xml = self.pasta / "x.xml"
        Path(f"{xml}.meta.json").write_text(json.dumps({"sha": "novo", "data": "agora", "codigo_saida": 2, "saida_de": ["[RF] 1"]}))
        fj.juntar(jornada("1"), xml, "novo")
        self.run_queue([jornada("1")], fj.aparelhos(["A"], [], []))
        self.assertNotEqual(json.loads(Path(f"{self.final}.meta.json").read_text())["codigo_saida"], 0)

    def test_a_process_that_ignores_the_stop_does_not_outlive_the_queue(self):
        pid = self.pasta / "pid"
        teimoso = f"import os,signal,time; signal.signal(signal.SIGTERM, signal.SIG_IGN); open({str(pid)!r},'w').write(str(os.getpid())); time.sleep(60)"
        cmd = ["sh", "-c", f'"{sys.executable}" -I -c "$0" & wait', teimoso]
        antigo = signal.signal(signal.SIGALRM, signal.default_int_handler)
        self.addCleanup(signal.signal, signal.SIGALRM, antigo)
        f = fj.Fila([jornada("1")], fj.aparelhos(["A"], [], []), self.pasta / "fila", "novo")
        signal.setitimer(signal.ITIMER_REAL, 1)
        with mock.patch.object(fj, "comando", lambda *a: (cmd, {})), mock.patch.object(fj, "ESPERA_DO_FIM", 0.3), contextlib.redirect_stdout(io.StringIO()):
            f.rodar()
        for _ in range(50):   # the init process may take a moment to reap it
            estado = subprocess.run(["ps", "-o", "stat=", "-p", pid.read_text()], capture_output=True, text=True).stdout.strip()
            if not estado or estado.startswith("Z"):
                return
            time.sleep(0.1)
        self.fail(f"still alive: {estado}")

    def test_a_run_by_hand_and_a_queue_never_share_a_worktree(self):
        by_hand = lambda destino=None: fj.ad.cmd_testes(SimpleNamespace(modulo="02-x", executar=True, componentes=None, jornadas="1", destino=destino))
        with mock.patch.object(fj.ad, "rr", SimpleNamespace(resolver_modulo=lambda m: m)), mock.patch.object(fj.ad, "roda_jornadas", lambda m, s: "ios"), \
                mock.patch.object(fj.ad, "raiz_imagens", lambda: str(self.pasta)), mock.patch.object(fj.ad, "rodar_testes") as rodar:
            presas = fj.travar(fj.aparelhos(["A"], [], []))
            with self.assertRaisesRegex(SystemExit, "fila de jornadas"):
                by_hand()
            rodar.assert_not_called()
            rodar.return_value = []
            by_hand("/d")   # the queue's own child, with a folder of its own
            for f in presas:
                f.close()

            def queue_starts(a):
                with self.assertRaisesRegex(SystemExit, "esta worktree"):
                    fj.travar(fj.aparelhos(["B"], [], []))
                return []
            rodar.side_effect = queue_starts
            by_hand()
            self.assertEqual(rodar.call_count, 2)
            for f in fj.travar(fj.aparelhos(["B"], [], [])):   # free again once the run ends
                f.close()


class PlanTest(unittest.TestCase):
    def test_each_platform_only_uses_its_devices(self):
        lista = fj.aparelhos(["A", "B"], ["C"], ["D"])
        self.assertEqual([(a.nome, a.plat, a.telefone) for a in lista],
                         [("iPhone 1", "ios", False), ("iPhone 2", "ios", False), ("emulador 1", "and", False), ("telefone 1", "and", True)])
        fila = [jornada("1", 100), jornada("2", 60), jornada("3", 50), jornada("4", 500, "and")]
        self.assertEqual(fj.previsao(fila[:3], lista), 110)
        self.assertEqual(fj.previsao(fila, lista), 500)

    def test_the_same_device_twice_is_refused(self):
        with self.assertRaises(SystemExit):
            fj.aparelhos(["A"], ["A"], [])

    def test_a_busy_device_is_seen_and_other_devices_are_not_in_the_way(self):
        lista = fj.aparelhos(["AAA"], [], [])
        java = "java -cp x maestro.cli.AppKt --platform ios"
        self.assertEqual(fj.ocupados(lista, f"{java} --device BBB test y\nvim maestro.md"), [])
        self.assertEqual(fj.ocupados(lista, f"{java} --device AAA test y"), ["iPhone 1 já está com outro Maestro"])
        self.assertEqual(fj.ocupados(lista, f"{java} --device=AAA test y"), ["iPhone 1 já está com outro Maestro"])
        self.assertEqual(len(fj.ocupados(lista, f"{java} test y")), 1)

    def test_a_second_queue_does_not_share_a_device_or_a_worktree(self):
        with tempfile.TemporaryDirectory() as d, mock.patch.object(fj.ad, "raiz_imagens", lambda: d):
            a, b, c = (fj.aparelhos([x], [], []) for x in "ABC")
            def travar(lista, worktree):
                with mock.patch.object(fj.ad, "R", str(Path(d, worktree))):
                    return fj.travar(lista)
            primeira = travar(a, "w1")
            for lista, pasta, quem in ((a, "w2", "iPhone 1"), (b, "w1", "esta worktree")):
                with self.assertRaisesRegex(SystemExit, quem):
                    travar(lista, pasta)
            outra = travar(c, "w3")
            for f in primeira:
                f.close()
            for f in (*outra, *travar(a, "w1")):
                f.close()

    def test_measured_time_is_the_median_of_the_last_passes(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d, "t.jsonl")
            linha = lambda t, r="passou": json.dumps({"componente": "app-ios", "jornada": "j", "resultado": r, "tempo_s": t})
            p.write_text("\n".join([linha(9999), *(linha(t) for t in (10, 20, 30, 40, 50)), linha(1, "falhou"), '{"cortada']))
            self.assertEqual(fj.tempos(p), {("app-ios", "j"): 30})
            self.assertEqual(fj.tempos(Path(d, "nada")), {})

    def test_the_command_names_the_device_and_the_phone_goes_through_its_script(self):
        iphone, telefone = fj.aparelhos(["U"], [], ["S"])
        cmd, env = fj.comando(jornada("1"), iphone, Path("/d"))
        self.assertEqual((env, cmd[-6:]), ({"MFP_IOS_DEVICE": "U"}, ["--componentes", SUITE, "--jornadas", "1", "--destino", "/d"]))
        cmd, env = fj.comando(jornada("1", plat="and"), telefone, Path("/d"))
        self.assertEqual((env, cmd[0], cmd[2]), ({"MFP_ANDROID_DEVICE": "S"}, "sh", "S"))
        self.assertTrue(cmd[1].endswith("scripts/telefone-android.sh"))

    def test_a_short_name_picks_one_journey_and_an_unknown_one_stops(self):
        todas = {("03-y", "04-a"): 0, ("03-y", "47-b"): 0}
        args = lambda x: SimpleNamespace(jornadas=x, todas=False, modulo=None)
        with mock.patch.object(fj.jp, "jornadas", lambda e, p: todas), mock.patch.object(fj.ad, "R", "/"):
            self.assertEqual(fj.escolher(args("03/47, 03-y/47-b"), {"ios"}), [("ios", "03-y", "47-b")])
            for x in ("03/4", "03", "09/47"):
                with self.assertRaises(SystemExit):
                    fj.escolher(args(x), {"ios"})


if __name__ == "__main__":
    unittest.main()
