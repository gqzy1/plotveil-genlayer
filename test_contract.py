import json
import unittest
from pathlib import Path
from types import SimpleNamespace

# Exercise the exact pure functions without a VM or a model.
scope = {"gl": SimpleNamespace(vm=SimpleNamespace(UserError=ValueError))}
source = Path("contract.py").read_text()
exec(source[source.index("RULES ="):source.index("class ")],scope)
solve = scope["solve"]
checked = scope["checked"]


class Decision(unittest.TestCase):
    def test_unknown_stops(self):
        self.assertEqual(solve(["?", "?"]), {"ready":False,"unclear":[0,1]})

    def test_reject_bad_observations(self):
        for row in [[], ["x","?"], ["??","?"], [1,1], "??"]:
            with self.assertRaises(ValueError):
                checked(row,2)

    def test_replay(self):
        for state in json.loads(Path("evidence.json").read_text())["states"]:
            self.assertEqual(solve(state["codes"]),state["proof"])

    def test_feasible(self):
        self.assertTrue(solve("031")["editions"] == [[0],[0,2],[0,2],[0,1,2]])

    def test_conflict(self):
        self.assertTrue(not solve("23")["ready"])
