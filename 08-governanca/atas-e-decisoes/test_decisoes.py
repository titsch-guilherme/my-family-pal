"""Tests for archiving implementation decisions.

    python3 -I 08-governanca/atas-e-decisoes/test_decisoes.py
"""
import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder out of the path
import decisoes  # noqa: E402

LINHA = '| {} | 2026-12-12 | Texto | config | Thread | vigente | temporária até módulo 00 fechado |'


class ArquivarTest(unittest.TestCase):
    """A decision a config.json still stands on stays in the register, even when its trigger was reported."""

    def arquiva(self, config, trocas=()):
        with tempfile.TemporaryDirectory() as pasta:
            raiz = Path(pasta)
            registro, arquivo = raiz / 'decisoes', raiz / 'arquivo.md'
            registro.mkdir()
            for dec in ('DEC-901', 'DEC-902'):
                texto = LINHA.format(dec) + '\n'
                for de, para in trocas:
                    texto = texto.replace(de, para)
                (registro / f'{dec}.md').write_text(texto)
            cfg = raiz / '06-qualidade/auditorias-de-desenvolvimento/00-x/config.json'
            cfg.parent.mkdir(parents=True)
            cfg.write_text(json.dumps(config))
            citadas = decisoes.citadas_nas_configs(raiz)
            saida = io.StringIO()
            with mock.patch.multiple(decisoes, RAIZ=raiz, REGISTRO=registro, ARQUIVO=arquivo, indice=lambda: 0,
                                     citadas_nas_configs=lambda: citadas), \
                    contextlib.redirect_stdout(saida), contextlib.redirect_stderr(saida):
                decisoes.arquivar({'módulo 00 fechado'}, sem_gh=True, dry_run=False)
            return ''.join(p.read_text() for p in sorted(registro.iterdir())), arquivo.read_text(), saida.getvalue()

    def test_cited_decision_stays_and_the_other_is_archived(self):
        registro, arquivo, saida = self.arquiva({'adiamentos': [{'rf': 'RF-X', 'decisao': 'DEC-901'}]})
        self.assertIn('DEC-901', registro)
        self.assertNotIn('DEC-902', registro)
        self.assertIn('DEC-902', arquivo)
        self.assertNotIn('DEC-901', arquivo)
        self.assertIn('a config.json de 00-x ainda depende dela', saida)

    def test_a_replaced_decision_leaves_even_when_cited(self):
        registro, arquivo, _ = self.arquiva({'adiamentos': [{'rf': 'RF-X', 'decisao': 'DEC-901'}]},
                                            [('| vigente |', '| substituída por DEC-903 |')])
        self.assertNotIn('DEC-901', registro)
        self.assertIn('DEC-901', arquivo)

    def test_a_mention_in_free_text_does_not_hold_the_decision(self):
        registro, _, _ = self.arquiva({'sem_captura': [{'motivo': 'Provado por teste (DEC-901)'}]})
        self.assertNotIn('DEC-901', registro)


if __name__ == '__main__':
    unittest.main()
