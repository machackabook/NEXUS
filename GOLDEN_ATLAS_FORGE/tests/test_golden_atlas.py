import unittest

from GOLDEN_ATLAS_FORGE.src.golden_atlas import Candidate, OracleDecisionEngine, Route, StrangeLoop


class GoldenAtlasTests(unittest.TestCase):
    def test_unknown_license_requires_review(self):
        candidate = Candidate(name="x", url="https://example.invalid/x", provenance_verified=True)
        self.assertEqual(OracleDecisionEngine().evaluate(candidate).route, Route.HUMAN_REVIEW)

    def test_archived_repository_is_rejected(self):
        candidate = Candidate(
            name="x", url="https://example.invalid/x", archived=True,
            license_spdx="MIT", provenance_verified=True,
        )
        self.assertEqual(OracleDecisionEngine().evaluate(candidate).route, Route.REJECT)

    def test_loop_is_bounded_and_deduplicates(self):
        loop = StrangeLoop(max_cycles=2, max_queue=2)
        candidates = [
            Candidate(name=str(i), url=f"https://example.invalid/{i}", license_spdx="MIT", provenance_verified=True)
            for i in range(5)
        ]
        result = loop.run(candidates)
        self.assertEqual(len(result), 2)
        self.assertLessEqual(loop.state.cycle_count, 2)

    def test_negative_energy_is_rejected(self):
        from GOLDEN_ATLAS_FORGE.src.golden_atlas import HyphyState
        with self.assertRaises(ValueError):
            HyphyState().inject_energy(-1)


if __name__ == "__main__":
    unittest.main()
