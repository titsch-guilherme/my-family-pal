"""Testes do protótipo do ADR-0083 (rastro.py), numa cópia do escopo em pasta temporária.

    python3 -I -m unittest discover -s 06-qualidade/rastreabilidade/_ferramentas -p 'test_*.py'
"""
import contextlib
import io
import json
import os
import shutil
import sys
import tempfile
import unittest

AQUI = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(AQUI, "..", "..", ".."))
sys.path.insert(0, AQUI)
import rastro  # noqa: E402

CAP = "01-requisitos-funcionais/06-landing-page/capacidades/pagina-nao-encontrada"
TELA = "05-design/telas/3-aprovado/landing-page/Landing404"
DOMINIO = "codigo/apps/landing-page/src/modules/marketing/domain/not-found.ts"
TESTE = "codigo/apps/landing-page/tests/rf-lnd-inexistente.test.tsx"


class Rastro(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        for rel in (CAP, TELA):
            shutil.copytree(os.path.join(REPO, rel), os.path.join(self.tmp, rel))
        for rel in (DOMINIO, TESTE):
            os.makedirs(os.path.dirname(os.path.join(self.tmp, rel)), exist_ok=True)
            shutil.copy(os.path.join(REPO, rel), os.path.join(self.tmp, rel))
        os.makedirs(os.path.join(self.tmp, "lock"))
        with open(os.path.join(self.tmp, "lock", "escopo.json"), "w") as f:
            json.dump({"capacidades": [CAP], "codigo": ["codigo"], "parcial": True}, f)
        self.rodar("gerar", "--por", "teste")

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def rodar(self, *args):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = rastro.main([*args, "--lock", "lock", "--raiz-repo", self.tmp])
        return code, out.getvalue()

    def editar(self, rel, antigo, novo):
        p = os.path.join(self.tmp, rel)
        with open(p, encoding="utf-8") as f:
            txt = f.read()
        self.assertIn(antigo, txt)
        with open(p, "w", encoding="utf-8") as f:
            f.write(txt.replace(antigo, novo, 1))

    def test_linha_de_base_passa(self):
        self.assertEqual(self.rodar("verificar")[0], 0)

    def test_espaco_e_quebra_de_linha_nao_geram_suspeita(self):
        self.editar(f"{CAP}/historias-de-usuario/README.md", "quero** entender", "quero**\n   entender")
        self.assertEqual(self.rodar("verificar")[0], 0)

    def test_mudanca_no_rf_deixa_dependentes_diretos_suspeitos_e_mostra_o_transitivo(self):
        self.editar(f"{CAP}/historias-de-usuario/README.md", "a resposta tem o código 404", "a resposta tem o código 410")
        code, out = self.rodar("verificar")
        self.assertEqual(code, 1)
        self.assertIn("SUSPEITO RN-LND-INEXISTENTE-001 -> RF-LND-INEXISTENTE-001", out)
        self.assertIn("SUSPEITO TELA:Landing404 -> RF-LND-INEXISTENTE-001", out)
        self.assertIn(f"SUSPEITO {TESTE} -> RF-LND-INEXISTENTE-001", out)
        self.assertIn(f"SUSPEITO {DOMINIO} -> RF-LND-INEXISTENTE-001", out)
        self.assertIn("impacto (não bloqueia): RN-LND-INEXISTENTE-001 suspeito; depende dele, indiretamente: " + DOMINIO, out)
        self.assertNotIn("SUSPEITO RN-LND-INEXISTENTE-003", out)

    def test_revalidar_grava_o_hash_novo_no_log_encadeado(self):
        self.editar(f"{CAP}/regras-de-negocio/README.md", "nunca com a página inicial", "jamais com a página inicial")
        self.assertEqual(self.rodar("verificar")[0], 1)
        self.rodar("revalidar", "--para", "RN-LND-INEXISTENTE-001", "--por", "teste", "--nao-substantiva", "sinônimo")
        self.assertEqual(self.rodar("verificar")[0], 0)
        with open(os.path.join(self.tmp, "lock", "rastreabilidade.log")) as f:
            ultima = json.loads(f.read().splitlines()[-1])
        self.assertEqual((ultima["acao"], ultima["motivo"]), ("nao-substantiva", "sinônimo"))

    def test_log_ou_lock_adulterados_bloqueiam(self):
        p = os.path.join(self.tmp, "lock", "rastreabilidade.log")
        with open(p) as f:
            linhas = f.read().splitlines()
        e = json.loads(linhas[0])
        e["por"] = "outra pessoa"
        linhas[0] = json.dumps(e, ensure_ascii=False, sort_keys=True)
        with open(p, "w") as f:
            f.write("\n".join(linhas) + "\n")
        code, out = self.rodar("verificar")
        self.assertEqual(code, 1)
        self.assertIn("log adulterado na entrada 1", out)

    def test_citacao_nova_sem_validacao_bloqueia(self):
        self.editar(DOMINIO, "RN-LND-INEXISTENTE-002", "RN-LND-INEXISTENTE-002, RN-LND-INEXISTENTE-003")
        code, out = self.rodar("verificar")
        self.assertEqual(code, 1)
        self.assertIn(f"link novo sem validação: {DOMINIO} -> RN-LND-INEXISTENTE-003", out)


if __name__ == "__main__":
    unittest.main()
