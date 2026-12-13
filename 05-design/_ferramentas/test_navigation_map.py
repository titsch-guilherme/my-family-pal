"""Tests for `navigation_map.py verificar`: it has to fail when the map drifts from the flows and screens.

    python3 -I 05-design/_ferramentas/test_navigation_map.py
"""
import copy
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder out of the path
import navigation_map as nm  # noqa: E402


def graph_without(screen):
    """The diagrams with every node of one screen removed, along with its edges."""
    diagrams = []
    for group, title, note, nodes, edges in copy.deepcopy(nm.DIAGRAMS):
        gone = {node[0] for node in nodes if node[5] == screen}
        diagrams.append((group, title, note, [n for n in nodes if n[0] not in gone],
                         [e for e in edges if e[0] not in gone and e[1] not in gone]))
    return diagrams


class VerifyMapTest(unittest.TestCase):
    def test_repository_passes(self):
        self.assertEqual(nm.check(), [])

    def test_fails_when_a_screen_of_a_flow_is_removed_from_the_graph(self):
        screen = "identidade-e-familia/Convite"
        with mock.patch.object(nm, "DIAGRAMS", graph_without(screen)):
            errors = nm.check()
        self.assertTrue(any(screen in e and "nenhum nó" in e for e in errors), errors)

    def test_fails_when_a_node_points_to_a_missing_screen(self):
        diagrams = copy.deepcopy(nm.DIAGRAMS)
        diagrams[0][3].append(nm.S("ghost", 0, 0, "Ghost", "", "identidade-e-familia/DoesNotExist"))
        with mock.patch.object(nm, "DIAGRAMS", diagrams):
            errors = nm.check()
        self.assertTrue(any("DoesNotExist" in e and "não existe" in e for e in errors), errors)

    def test_fails_when_the_committed_page_is_stale(self):
        with tempfile.TemporaryDirectory() as folder:
            stale = Path(folder) / "mapa-geral.html"
            stale.write_text(nm.render() + "<!-- edited by hand -->", encoding="utf-8")
            with mock.patch.object(nm, "PAGE", stale):
                errors = nm.check()
        self.assertEqual(len(errors), 1, errors)
        self.assertIn("difere", errors[0])


if __name__ == "__main__":
    unittest.main()
