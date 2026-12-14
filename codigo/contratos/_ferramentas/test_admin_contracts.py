"""Tests of the rules admin_contracts.py must write into the admin schemas (code review cr01, BKO-007, -009, -011, -012).

Run from the repository root (standard library only):

    python3 -I codigo/contratos/_ferramentas/test_admin_contracts.py
"""
import importlib.util
import os
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("admin_contracts", os.path.join(HERE, "admin_contracts.py"))
ac = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ac)

SCHEMAS = {op["name"]: ac.build(op) for op in ac.OPS}


def walk(node, path=""):
    if isinstance(node, dict):
        yield path, node
        for k, v in node.items():
            yield from walk(v, f"{path}.{k}")
    elif isinstance(node, list):
        for i, v in enumerate(node):
            yield from walk(v, f"{path}[{i}]")


class RoleLists(unittest.TestCase):
    def test_every_list_of_operator_roles_refuses_repetition(self):
        # BKO-012: ["support", "support"] would reach the audit trail as two roles.
        role = ac.DEFS["role"]
        lists = [(n, x) for n, sc in SCHEMAS.items() for _, x in walk(sc) if x.get("type") == "array" and x.get("items") == role]
        self.assertGreater(len(lists), 5)
        for name, node in lists:
            self.assertTrue(node.get("uniqueItems"), name)


class PromoteAndDemote(unittest.TestCase):
    def test_promote_member_only_promotes(self):
        # BKO-009: the tool called promote_member cannot demote an administrator.
        sc = SCHEMAS["AdminPromoteMember"]
        self.assertEqual(sc["properties"]["role"]["const"], "admin")
        self.assertEqual(sc["x-mcp"]["tool"], "promote_member")

    def test_demote_member_is_its_own_operation(self):
        sc = SCHEMAS["AdminDemoteMember"]
        self.assertEqual(sc["properties"]["role"]["const"], "member")
        self.assertEqual(sc["x-mcp"]["tool"], "demote_member")
        self.assertEqual(sc["x-contract"]["mirrorOf"], "CMD-ChangeMemberRole")
        self.assertIn("reason", sc["required"])


class AssistantUsageReason(unittest.TestCase):
    def test_reason_is_required_with_a_family_and_optional_without(self):
        # BKO-011: the rule was only in the description.
        params = SCHEMAS["AdminGetAssistantUsage"]["properties"]["params"]
        self.assertNotIn("reason", params.get("required", []))
        self.assertEqual(params["if"], {"required": ["familyId"]})
        self.assertEqual(params["then"], {"required": ["reason"]})


class SensitiveParamsOutOfTheUrl(unittest.TestCase):
    def test_term_and_reason_of_every_query_travel_in_the_header(self):
        # BKO-007: the URL reaches CloudFront and WAF logs, browser history and traces.
        checked = 0
        for name, sc in SCHEMAS.items():
            if "params" not in sc.get("properties", {}):
                continue
            present = [k for k in ("term", "reason") if k in sc["properties"]["params"]["properties"]]
            hp = sc["x-contract"].get("headerParams")
            if not present:
                self.assertIsNone(hp, name)
                continue
            checked += 1
            self.assertEqual(hp["header"], "X-Mfp-Admin-Params", name)
            self.assertEqual(hp["params"], present, name)
        self.assertEqual(SCHEMAS["AdminSearchAccounts"]["x-contract"]["headerParams"]["params"], ["term"])
        self.assertGreater(checked, 10)


if __name__ == "__main__":
    unittest.main()
