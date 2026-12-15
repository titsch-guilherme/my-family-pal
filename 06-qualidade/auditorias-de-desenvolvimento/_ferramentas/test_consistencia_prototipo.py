"""Tests for the prototype consistency checks (a partial layout change against the whole RF and capability scope).

    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/test_consistencia_prototipo.py
"""
import copy
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder out of the path
import consistencia_prototipo as cp  # noqa: E402


def el(b, t, v=(), em=(), reg="corpo", w=18, x=1, fs=16):
    return {"b": b, "t": t, "v": list(v), "em": list(em), "reg": reg, "w": w, "x": x, "fs": fs}


def cel(elementos, nav="sem", paineis=1, grade=1, dock="", textos=None):
    textos = textos if textos is not None else [e["t"] for e in elementos if e["t"]]
    return {"nav": nav, "paineis": paineis, "grade": grade, "dock": dock, "sobre": "", "textos": list(textos), "corpo": list(textos),
            "elementos": elementos}


def tela(estados, elementos):
    """The same elements in every state and size, with the navigation each size asks for."""
    nav = {"compact": "barra", "medium": "rail", "expanded": "rail", "large": "gaveta"}
    return {"hash": "h", "celulas": {f"{e}@{z}": cel(copy.deepcopy(elementos), nav=nav[z]) for e in estados for z in cp.TAMANHOS}}


BASE_ELS = [el("top-bar", "Convidar", reg="topo"), el("banner", "Convite por link", v=["info"]), el("button", "Enviar", v=["primary"])]


def analisar(head, base, escopo=None, irmaos=(), cenarios=None):
    return cp.Analise({"telas": head}, {"telas": base} if base else None, escopo or {}, list(irmaos), cenarios or {}).tudo()


def checagens(res, bloqueia=None):
    return sorted(a["checagem"] for a in res["achados"] if bloqueia is None or a["bloqueia"] is bloqueia)


class SemMudancaTest(unittest.TestCase):
    def test_same_prototype_has_no_finding(self):
        base = {"Convite": tela(["vazio", "erro"], BASE_ELS)}
        self.assertEqual(analisar(copy.deepcopy(base), base)["achados"], [])

    def test_change_applied_to_every_size_and_state_has_no_finding(self):
        base = {"Convite": tela(["vazio", "erro"], BASE_ELS)}
        head = copy.deepcopy(base)
        for c in head["Convite"]["celulas"].values():
            c["elementos"][2]["v"] = ["secondary"]
        res = analisar(head, base)
        self.assertEqual(res["achados"], [])
        self.assertEqual(sorted(res["mudou"]["Convite"]), ["erro", "vazio"])


class ParcialTest(unittest.TestCase):
    def setUp(self):
        self.base = {"Convite": tela(["vazio", "erro"], BASE_ELS), "Compartilhar": tela(["nativo"], BASE_ELS)}
        self.escopo = {"Convite": {"rfs": ["RF-X-001"], "capacidades": ["convites"], "telas": ["Compartilhar"]}}

    def test_variant_changed_in_one_size_blocks_for_the_other_sizes_of_the_state(self):
        head = copy.deepcopy(self.base)
        head["Convite"]["celulas"]["vazio@compact"]["elementos"][2]["v"] = ["secondary"]
        res = analisar(head, self.base, self.escopo)
        forte = [a for a in res["achados"] if a["checagem"] == "parcial" and a["bloqueia"]]
        self.assertEqual(len(forte), 1)
        self.assertEqual(forte[0]["onde"], ["Convite:vazio@expanded", "Convite:vazio@large", "Convite:vazio@medium"])

    def test_other_states_and_other_screens_of_the_capability_are_listed_to_check(self):
        head = copy.deepcopy(self.base)
        head["Convite"]["celulas"]["vazio@compact"]["elementos"][2]["v"] = ["secondary"]
        res = analisar(head, self.base, self.escopo)
        fraco = [a for a in res["achados"] if a["checagem"] == "parcial" and not a["bloqueia"]]
        self.assertEqual(len(fraco), 1)
        self.assertIn("Compartilhar:nativo@compact", fraco[0]["onde"])
        self.assertIn("Convite:erro@compact", fraco[0]["onde"])

    def test_screen_outside_the_capability_is_not_in_scope(self):
        head = copy.deepcopy(self.base)
        head["Convite"]["celulas"]["vazio@compact"]["elementos"][2]["v"] = ["secondary"]
        res = analisar(head, self.base, {})
        self.assertFalse(any("Compartilhar" in o for a in res["achados"] for o in a["onde"]))

    def test_removed_in_some_sizes_blocks(self):
        head = copy.deepcopy(self.base)
        for z in ("medium", "expanded", "large"):
            c = head["Convite"]["celulas"][f"vazio@{z}"]
            del c["elementos"][1]
            c["textos"].remove("Convite por link")
        res = analisar(head, self.base, self.escopo)
        forte = [a for a in res["achados"] if a["bloqueia"]]
        self.assertEqual([a["checagem"] for a in forte], ["parcial"])      # the text finding does not repeat the block
        self.assertEqual(forte[0]["onde"], ["Convite:vazio@compact"])

    def test_sibling_prototype_left_behind_blocks(self):
        irmaos = [{"item": "convite", "a": ("Convite", "vazio"), "b": ("Compartilhar", "nativo"), "tamanho": "expanded", "cobertos": ["expanded"]}]
        head = copy.deepcopy(self.base)
        for z in cp.TAMANHOS:
            head["Convite"]["celulas"][f"vazio@{z}"]["elementos"][2]["v"] = ["secondary"]
        res = analisar(head, self.base, self.escopo, irmaos)
        forte = [a for a in res["achados"] if a["checagem"] == "parcial" and a["bloqueia"]]
        self.assertEqual([a["onde"] for a in forte], [["Compartilhar:nativo@expanded"]])

    def test_position_change_in_one_state_is_compared_within_the_same_size(self):
        head = copy.deepcopy(self.base)
        head["Convite"]["celulas"]["vazio@compact"]["elementos"][2]["w"] = 9
        res = analisar(head, self.base, self.escopo)
        achados = [a for a in res["achados"] if a["checagem"] == "parcial"]
        self.assertEqual(len(achados), 1)
        self.assertFalse(achados[0]["bloqueia"])
        self.assertTrue(all(o.endswith("@compact") for o in achados[0]["onde"]))


class EntrouOrdemTextoTest(unittest.TestCase):
    def setUp(self):
        self.base = {"Convite": tela(["vazio"], BASE_ELS)}

    def test_block_added_in_one_size_only(self):
        head = copy.deepcopy(self.base)
        c = head["Convite"]["celulas"]["vazio@compact"]
        c["elementos"].insert(2, el("text-caption", "Novo aviso"))
        c["textos"].append("Novo aviso")
        res = analisar(head, self.base)
        self.assertEqual(checagens(res, True), ["entrou"])
        self.assertEqual(res["achados"][0]["ocorrencias"], 3)

    def test_block_added_in_every_size_has_no_finding(self):
        head = copy.deepcopy(self.base)
        for c in head["Convite"]["celulas"].values():
            c["elementos"].insert(2, el("text-caption", "Novo aviso"))
            c["textos"].append("Novo aviso")
        self.assertEqual(checagens(analisar(head, self.base), True), [])

    def test_order_swapped_in_one_size_only(self):
        head = copy.deepcopy(self.base)
        c = head["Convite"]["celulas"]["vazio@compact"]["elementos"]
        c[1], c[2] = c[2], c[1]
        res = analisar(head, self.base)
        self.assertEqual(checagens(res, True), ["ordem"])

    def test_text_outside_any_block_changed_in_one_size_only(self):
        base = copy.deepcopy(self.base)
        for c in base["Convite"]["celulas"].values():
            c["textos"].append("Título solto")
        head = copy.deepcopy(base)
        head["Convite"]["celulas"]["vazio@compact"]["textos"].remove("Título solto")
        res = analisar(head, base)
        self.assertEqual(checagens(res, True), ["texto"])

    def test_partial_size_summary_is_only_to_check(self):
        head = copy.deepcopy(self.base)
        head["Convite"]["celulas"]["vazio@compact"]["grade"] = 2
        res = analisar(head, self.base)
        self.assertEqual(checagens(res), ["tamanho"])
        self.assertFalse(res["achados"][0]["bloqueia"])


class CenarioTest(unittest.TestCase):
    def test_text_cited_by_a_scenario_left_every_prototype(self):
        base = {"Convite": tela(["vazio"], BASE_ELS)}
        head = copy.deepcopy(base)
        for c in head["Convite"]["celulas"].values():
            del c["elementos"][1]
            c["textos"].remove("Convite por link")
        res = analisar(head, base, cenarios={"Convite": [("RF-IDF-CONVITE-001", "C02", "Convite por link")]})
        self.assertEqual(checagens(res, True), ["cenario"])

    def test_text_still_shown_by_another_screen_of_the_module_is_fine(self):
        base = {"Convite": tela(["vazio"], BASE_ELS), "Outra": tela(["a"], BASE_ELS)}
        head = copy.deepcopy(base)
        for c in head["Convite"]["celulas"].values():
            del c["elementos"][1]
            c["textos"].remove("Convite por link")
        res = analisar(head, base, cenarios={"Convite": [("RF-IDF-CONVITE-001", "C02", "Convite por link")]})
        self.assertNotIn("cenario", checagens(res))


class IrmaoRegraTest(unittest.TestCase):
    def setUp(self):
        self.head = {"Perfil": tela(["proprio"], BASE_ELS), "Adaptativa": tela(["marina"], BASE_ELS[:1])}
        self.irmaos = [{"item": "membro", "a": ("Perfil", "proprio"), "b": ("Adaptativa", "marina"), "tamanho": "expanded", "cobertos": ["expanded"]}]

    def test_sibling_missing_a_text_is_to_check_when_nothing_changed(self):
        res = analisar(self.head, None, irmaos=self.irmaos)
        self.assertEqual(checagens(res), ["irmao"])
        self.assertFalse(res["achados"][0]["bloqueia"])
        self.assertIn("Convite por link", res["achados"][0]["detalhe"])

    def test_sibling_missing_a_text_blocks_when_one_of_the_two_changed(self):
        base = copy.deepcopy(self.head)
        for c in self.head["Perfil"]["celulas"].values():
            c["elementos"][2]["v"] = ["secondary"]
        res = analisar(self.head, base, irmaos=self.irmaos)
        self.assertTrue(next(a for a in res["achados"] if a["checagem"] == "irmao")["bloqueia"])

    def test_tab_bar_outside_compact_breaks_the_rule(self):
        self.head["Perfil"]["celulas"]["proprio@expanded"]["nav"] = "barra"
        res = analisar(self.head, None)
        self.assertEqual(checagens(res, True), ["regra"])

    def test_navigation_already_decided_in_the_capture_script_is_not_a_finding(self):
        self.head["Adaptativa"]["celulas"]["marina@large"]["nav"] = "rail"
        irmaos = [dict(self.irmaos[0], tamanho="large", navegacao=True)]
        res = analisar(self.head, None, irmaos=irmaos)
        self.assertNotIn("regra", checagens(res))

    def test_size_rules_are_skipped_for_a_desktop_only_module(self):
        self.head["Perfil"]["celulas"]["proprio@compact"]["nav"] = "rail"
        res = cp.Analise({"telas": self.head}, None, {}, [], {}, regras_de_tamanho=False).tudo()
        self.assertNotIn("regra", checagens(res))

    def test_dock_button_must_follow_the_size(self):
        self.head["Perfil"]["celulas"]["proprio@medium"]["dock"] = "total"
        self.assertEqual(checagens(analisar(self.head, None), True), ["regra"])


class TabelaAceitosTest(unittest.TestCase):
    def test_table_per_size(self):
        head = {"Perfil": tela(["a", "b"], BASE_ELS)}
        head["Perfil"]["celulas"]["a@expanded"]["paineis"] = 2
        head["Perfil"]["celulas"]["b@expanded"]["paineis"] = 2
        t = analisar(head, None)["por_tamanho"]["Perfil"]
        self.assertEqual((t["compact"]["nav"], t["compact"]["paineis"]), ("barra", 1))
        self.assertEqual((t["expanded"]["nav"], t["expanded"]["paineis"]), ("rail", 2))
        self.assertEqual(t["large"]["nav"], "gaveta")

    def test_accepted_finding_leaves_the_list_with_its_decision(self):
        achados = [{"checagem": "regra", "tela": "Perfil", "detalhe": "em expanded a navegação é TabBar", "bloqueia": True}]
        ficam, saem = cp.aplicar_aceitos(achados, [{"tela": "Perfil", "checagem": "regra", "contem": "expanded", "decisao": "DEC-999"}])
        self.assertEqual(ficam, [])
        self.assertEqual(saem[0]["decisao"], "DEC-999")


if __name__ == "__main__":
    unittest.main()
