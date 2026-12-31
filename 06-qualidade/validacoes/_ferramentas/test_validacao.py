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


class CriterioCobertoTest(unittest.TestCase):
    def coberto(self, teste, resultado):
        return val.criterio_coberto({"teste": teste, "resultado": resultado})

    def test_na_with_a_reason_covers_the_criterion(self):
        self.assertTrue(self.coberto("N/A — a tela não tem esse caso", "N/A"))
        self.assertTrue(self.coberto("N/A — a tela não tem esse caso", "—"))

    def test_na_marked_pendente_does_not_cover_the_criterion(self):
        self.assertFalse(self.coberto("N/A — entra no PR do iPhone; pendente", "pendente"))
        self.assertFalse(self.coberto("`N/A — entra no PR do iPhone`", "Pendente"))

    def test_a_test_covers_the_criterion_only_when_it_passed(self):
        self.assertTrue(self.coberto("`codigo/a.test.ts`", "passou"))
        self.assertFalse(self.coberto("`codigo/a.test.ts`", "pendente"))
        self.assertFalse(self.coberto("", "passou"))


class RfsMudadosNoPrTest(unittest.TestCase):
    """DEC-933: só o RF que o PR muda fica estrito; a pendência antiga dos outros continua aviso."""

    HIST = "01-requisitos-funcionais/06-x/capacidades/c/historias-de-usuario/README.md"

    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.addCleanup(lambda: __import__("shutil").rmtree(self.tmp))
        p = Path(self.tmp, self.HIST)
        p.parent.mkdir(parents=True)
        p.write_text("# historias\n\n### RF-X-A-001 — Um\n\nCenário: a\n\n### RF-X-A-002 — Dois\n\nCenário: b\n", encoding="utf-8")
        self.rr = SimpleNamespace(PASTA_RF="01-requisitos-funcionais")

    def mudados(self, diff):
        saida = SimpleNamespace(stdout=diff)
        with mock.patch.object(val, "R", self.tmp), mock.patch.object(val, "rr", self.rr), \
                mock.patch.object(val.subprocess, "run", return_value=saida):
            return val.rfs_mudados("origin/main")

    def test_linha_mudada_na_secao_marca_so_aquele_rf(self):
        diff = f"--- a/{self.HIST}\n+++ b/{self.HIST}\n@@ -9 +9 @@\n-Cenário: x\n+Cenário: b\n"
        self.assertEqual(self.mudados(diff), {"RF-X-A-002"})

    def test_regra_e_registro_mudados_marcam_os_rfs_citados(self):
        regras = "01-requisitos-funcionais/06-x/capacidades/c/regras-de-negocio/README.md"
        diff = (f"--- a/{regras}\n+++ b/{regras}\n@@ -5 +5 @@\n-| RN-X-A-001 | velha | pedido | RF-X-A-001 |\n"
                "+| RN-X-A-001 | nova | pedido | RF-X-A-001 |\n"
                "--- a/06-qualidade/validacoes/06-x/c/RF-X-B-003.md\n+++ b/06-qualidade/validacoes/06-x/c/RF-X-B-003.md\n@@ -1 +1 @@\n-a\n+b\n")
        self.assertEqual(self.mudados(diff), {"RF-X-A-001", "RF-X-B-003"})

    def test_titulo_do_modulo_e_indice_gerado_nao_marcam_rf(self):
        indice = "06-qualidade/validacoes/06-x/README.md"
        diff = (f"--- a/{self.HIST}\n+++ b/{self.HIST}\n@@ -1 +1 @@\n-# h\n+# historias\n"
                f"--- a/{indice}\n+++ b/{indice}\n@@ -3 +3 @@\n-| RF-X-A-001 | NI |\n+| RF-X-A-001 | AUT |\n")
        self.assertEqual(self.mudados(diff), set())


class PlataformaDoPrTest(unittest.TestCase):
    """DEC-2661: com código no PR, só o que falta nos componentes que ele muda é erro; o resto é aviso."""

    REG = {"criterios": [{"componente": c} for c in ("web", "and", "ios", "sau")]}
    FALTA_NOS_APPS = {"artefato": "RN-X", "componentes": ["and", "ios"]}
    FALTA_EM_TODOS = {"artefato": "RN-Y", "componentes": ["and", "ios", "sau", "web"]}

    def do_pr(self, *arquivos, gerados=()):
        """`gerados`: arquivos do PR com o cabeçalho de um gerador."""
        tmp = tempfile.mkdtemp()
        self.addCleanup(lambda: __import__("shutil").rmtree(tmp))
        for arq in [*arquivos, *gerados]:
            p = Path(tmp, arq)
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text("// GENERATED by a tool. DO NOT EDIT.\n" if arq in gerados else "à mão\n", encoding="utf-8")
        saida = SimpleNamespace(stdout="\n".join([*arquivos, *gerados]))
        with mock.patch.object(val, "R", tmp), mock.patch.object(val.subprocess, "run", return_value=saida):
            return val.componentes_do_pr("origin/main")

    def separar(self, do_pr):
        dele, outros = val.separar_do_pr(self.REG, [self.FALTA_NOS_APPS, self.FALTA_EM_TODOS], do_pr)
        return [d["artefato"] for d in dele], [d["artefato"] for d in outros]

    def test_o_caminho_diz_o_componente(self):
        self.assertEqual(self.do_pr("codigo/apps/web-app/modules/goals/a.ts", "codigo/servicos/servicos-cqrs/servico-saude/b.ts",
                                    "codigo/servicos/api-agente/c.ts", "codigo/contratos/health/d.json", "11-especificacoes/e.md"),
                         {"web", "sau", "agente"})
        self.assertEqual(self.do_pr("codigo/apps/app-ios/x.swift"), {"ios"})

    def test_readme_dentro_do_componente_nao_conta(self):
        self.assertEqual(self.do_pr("codigo/apps/app-ios/README.md", "01-requisitos-funcionais/a.md"), set())

    def test_arquivo_gerado_nao_conta(self):
        self.assertEqual(self.do_pr("codigo/contratos/health/d.json", gerados=["codigo/servicos/api-agente/src/catalog.generated.ts"]), set())
        self.assertEqual(self.do_pr("codigo/apps/web-app/a.ts", gerados=["codigo/apps/app-android/core/strings.xml"]), {"web"})

    def test_pr_so_de_contrato_segue_cobrado_por_inteiro(self):
        do_pr = self.do_pr("codigo/contratos/health/d.json")
        self.assertEqual(do_pr, set())
        self.assertEqual(self.separar(do_pr), (["RN-X", "RN-Y"], []))

    def test_infra_conta_como_componente(self):
        self.assertEqual(self.do_pr("codigo/apps/web-app/a.ts", "codigo/infra/lib/b.ts"), {"web", "infra"})

    def test_o_aviso_diz_que_componentes_faltam(self):
        base = {"tipo": "Tela", "artefato": "x/Y", "antes": "a" * 16, "depois": "b" * 16, "componentes": ["and", "ios"]}
        self.assertEqual(val.descrever_falta({**base, "mudanca": "alterado"}), "Tela `x/Y` aaaaaaaa→bbbbbbbb falta em and, ios")
        self.assertEqual(val.descrever_falta({**base, "mudanca": "novo"}), "Tela `x/Y` novo falta em and, ios")
        self.assertEqual(val.descrever_falta({**base, "mudanca": "pendente"}), "Tela `x/Y` falta em and, ios")

    def test_pacote_de_varios_componentes_cobra_tudo(self):
        self.assertIn("web", self.do_pr("codigo/pacotes/ui-web/a.tsx"))
        self.assertIsNone(self.do_pr("codigo/apps/web-app/a.ts", "codigo/pacotes/service-kit/b.ts"))

    def test_so_cobra_o_que_falta_no_componente_do_pr(self):
        self.assertEqual(self.separar({"web"}), (["RN-Y"], ["RN-X"]))
        self.assertEqual(self.separar({"ios"}), (["RN-X", "RN-Y"], []))

    def test_sem_codigo_ou_com_codigo_alheio_ao_rf_cobra_tudo(self):
        for do_pr in (set(), None, {"land"}):
            self.assertEqual(self.separar(do_pr), (["RN-X", "RN-Y"], []))


if __name__ == "__main__":
    unittest.main()
