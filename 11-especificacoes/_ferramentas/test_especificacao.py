"""Tests for the component tables of the spec generator.

    python3 -I 11-especificacoes/_ferramentas/test_especificacao.py
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder out of the path
import especificacao as esp  # noqa: E402


class ComponentesTest(unittest.TestCase):
    """Every component a requirement can name needs its tables: module 05 broke on `web-admin-app`, which had none."""

    @classmethod
    def setUpClass(cls):
        esp.R = esp.raiz()
        esp.carregar_modulos()

    def test_every_component_has_its_folder_levels_and_template(self):
        for comp in esp.ABREV.values():
            with self.subTest(comp):
                p = esp.PLAT["servico" if comp in esp.SERVICOS else comp]
                self.assertTrue(Path(esp.R, p["pr"]).is_file())
                self.assertIn(comp, esp.ORDEM_COMP)

    def test_every_interface_has_a_stack_and_a_test_path(self):
        for comp in esp.UI:
            with self.subTest(comp):
                self.assertIn(comp, esp.mapa.stacks)
                self.assertIn(comp, esp.PLATAFORMA_NA_DECISAO)
                nivel, teste = esp.nivel_e_teste(comp, {"id": "RF-BKO-VISAO-001", "modulo_cliente": "users-families"}, "")
                self.assertTrue(nivel)
                self.assertTrue(teste.startswith(esp.PLAT[comp]["raiz"]))

    def test_a_suggested_pnpm_command_does_not_chain_scripts(self):
        """`pnpm typecheck test` runs only typecheck, with `test` as its argument."""
        for comp, p in esp.PLAT.items():
            with self.subTest(comp):
                self.assertNotRegex(p["verificar"], r"pnpm [^`&]*\b(typecheck|test|lint|build) (typecheck|test|lint|build)\b")

    def test_the_backoffice_generates_every_spec(self):
        ctx = esp.contexto("05-backoffice")
        comps = set()
        for r in ctx["rfs"]:
            for comp in r["comps"]:
                comps.add(comp)
                _, txt, _ = esp.gerar_spec(ctx, r, comp)
                self.assertIn(r["id"], txt)
        self.assertIn("web-admin-app", comps)

    def test_the_member_mcp_server_gets_a_spec_for_every_requirement(self):
        ctx = esp.contexto("04-assistente-ia")
        rfs = [r for r in ctx["rfs"] if r["id"].startswith("RF-IA-MCP-")]
        self.assertEqual(len(rfs), 9)
        self.assertNotIn("mcp-mem", esp.siglas_sem_spec(ctx))
        for r in rfs:
            self.assertIn("mcp-membros", r["comps"])
            _, txt, _ = esp.gerar_spec(ctx, r, "mcp-membros")
            self.assertIn("codigo/servicos/mcp-membros", txt)

    def test_an_unknown_component_is_reported_instead_of_dropped_in_silence(self):
        rfs = [{"linha": {"componentes": "admin, mcp"}}, {"linha": {"componentes": "apps; mcp"}}]
        self.assertEqual(esp.siglas_sem_spec({"rfs": rfs}), {"mcp": 2})


if __name__ == "__main__":
    unittest.main()
