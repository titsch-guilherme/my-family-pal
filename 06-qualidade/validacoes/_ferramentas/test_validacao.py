"""Tests for the validated base kept per component (`validacao.py revalidar --componentes`, ADR-0081).

    python3 -I 06-qualidade/validacoes/_ferramentas/test_validacao.py
"""
import sys
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder out of the path
import validacao as val  # noqa: E402

RID = "RF-X-A-001"
RF, TELA = ("RF", RID), ("Tela", "Lista")
REGISTRO = f"""---
rf: {RID}
status_teste: automatizado
atualizado: 2026-12-01
---
# {RID}

## 0. Base validada

{{base}}

## 1. Critérios de aceite

| Critério | Componente | Teste | Nível | Evidência | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ver | web | `a.test.ts` | unitário |  | {{web}} | passou |
| C01 Ver | ios | `A.swift` | unitário |  | E1 | passou |
| C01 Ver | sau | `s.test.ts` | unitário |  | E1 | passou |

## 2. Execuções

| Execução | Data | SHA | Onde | Resultado | Evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-01 | abc | local | passou |  |
| E2 | 2026-12-02 | def | local | passou |  |

## 4. Revalidações

| Rodada | Data | Artefatos alterados | Reexecutados | Sem impacto | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-01 | validação inicial | C01 | — | E1 |
"""


class RevalidarPorComponenteTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.arq = Path(tmp.name, "r.md")
        self.atual = {RF: "aaaa1111", TELA: "bbbb2222"}
        val.R = val.raiz()
        rr = val.carregar_revisao()
        rr.R = tmp.name
        for p in (mock.patch.object(val, "R", tmp.name), mock.patch.object(val, "rr", rr),
                  mock.patch.object(val, "caminho_por_id", return_value="r.md"),
                  mock.patch.object(val, "base_atual", side_effect=lambda rid: self.atual), mock.patch("builtins.print")):
            p.start()
            self.addCleanup(p.stop)
        self.escreve(web="E1")

    def escreve(self, web):
        self.arq.write_text(REGISTRO.format(base=val.tabela_base({RF: "aaaa1111", TELA: "bbbb2222"}, {}, "E1", {RF, TELA}), web=web),
                            encoding="utf-8")

    def pendentes(self):
        return {d["artefato"]: d["componentes"] for d in val.diferencas(val.ler_registro("r.md"), self.atual)}

    def revalidar(self, execucao="E2", componentes=""):
        val.cmd_revalidar(SimpleNamespace(requisito=RID, execucao=execucao, reexecutados="C01", sem_impacto="", componentes=componentes))

    def test_a_closed_base_has_no_extra_column(self):
        self.assertNotIn("Falta revalidar", self.arq.read_text(encoding="utf-8"))
        self.assertEqual(self.pendentes(), {})

    def test_a_changed_requirement_is_pending_everywhere_and_a_screen_only_in_the_interface(self):
        self.atual = {RF: "cccc3333", TELA: "dddd4444"}
        self.assertEqual(self.pendentes(), {RID: ["ios", "sau", "web"], "Lista": ["ios", "web"]})

    def test_one_component_revalidates_and_the_others_stay_pending(self):
        self.escreve(web="E2")
        self.atual = {RF: "cccc3333", TELA: "bbbb2222"}
        self.revalidar(componentes="web")
        self.assertEqual(self.pendentes(), {RID: ["ios", "sau"]})

    def test_a_new_change_makes_every_component_pending_again(self):
        self.escreve(web="E2")
        self.atual = {RF: "cccc3333", TELA: "bbbb2222"}
        self.revalidar(componentes="web")
        self.atual = {RF: "eeee5555", TELA: "bbbb2222"}
        self.assertEqual(self.pendentes(), {RID: ["ios", "sau", "web"]})

    def test_the_component_asked_for_needs_its_own_passing_run(self):
        self.atual = {RF: "cccc3333", TELA: "bbbb2222"}
        with self.assertRaises(SystemExit):
            self.revalidar(componentes="web")   # web still points to E1

    def test_a_removed_artifact_stays_pending_in_the_other_components(self):
        self.escreve(web="E2")
        self.atual = {RF: "aaaa1111"}
        self.revalidar(componentes="web")
        self.assertEqual(self.pendentes(), {RID: ["ios"]})

    def test_the_last_component_closes_the_base(self):
        self.escreve(web="E2")
        self.atual = {RF: "cccc3333", TELA: "bbbb2222"}
        self.revalidar(componentes="web")
        txt = self.arq.read_text(encoding="utf-8").replace("|  | E1 | passou |", "|  | E2 | passou |")
        self.arq.write_text(txt, encoding="utf-8")
        self.revalidar(componentes="ios,sau")
        self.assertEqual(self.pendentes(), {})
        self.assertNotIn("Falta revalidar", self.arq.read_text(encoding="utf-8"))

    def test_an_unknown_component_is_refused(self):
        self.atual = {RF: "cccc3333", TELA: "bbbb2222"}
        with self.assertRaises(SystemExit):
            self.revalidar(componentes="and")


if __name__ == "__main__":
    unittest.main()
