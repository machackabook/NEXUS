"""Golden Atlas Forge core: deterministic scoring and bounded feedback.

This module deliberately does not execute generated code. It produces routing
decisions and proposal records that a separately authorized adapter may act on.
"""
from __future__ import annotations

from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from enum import Enum
from hashlib import sha256
from math import log10
from typing import Any, Iterable


class Route(str, Enum):
    REJECT = "REJECT"
    WATCH = "WATCH"
    SANDBOX = "SANDBOX"
    HUMAN_REVIEW = "HUMAN_REVIEW"


@dataclass(frozen=True)
class Candidate:
    name: str
    url: str
    description: str = ""
    stars: int = 0
    pushed_at: str | None = None
    license_spdx: str | None = None
    archived: bool = False
    language: str | None = None
    topics: tuple[str, ...] = ()
    tests_evidence: bool = False
    provenance_verified: bool = False


@dataclass(frozen=True)
class Decision:
    route: Route
    score: float
    reasons: tuple[str, ...]
    fingerprint: str


@dataclass
class HyphyState:
    energy: float = 1.0
    fluidity: float = 1.0
    max_queue: int = 64
    max_depth: int = 8
    queue: list[dict[str, Any]] = field(default_factory=list)
    seen: set[str] = field(default_factory=set)
    cycle_count: int = 0

    def inject_energy(self, amount: float) -> float:
        if amount < 0:
            raise ValueError("energy injection must be non-negative")
        self.energy = min(1000.0, self.energy + amount)
        return self.energy

    def enqueue(self, payload: dict[str, Any], depth: int = 0) -> bool:
        if depth >= self.max_depth or len(self.queue) >= self.max_queue:
            return False
        fingerprint = sha256(repr(sorted(payload.items())).encode()).hexdigest()
        if fingerprint in self.seen:
            return False
        self.seen.add(fingerprint)
        self.queue.append({"payload": payload, "depth": depth, "fingerprint": fingerprint})
        return True

    def drain_one(self) -> dict[str, Any] | None:
        return self.queue.pop(0) if self.queue else None


class OracleDecisionEngine:
    """Conservative, explainable heuristic; scores prioritize review only."""

    COMPATIBLE_LICENSES = {"MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC"}

    @staticmethod
    def _age_days(pushed_at: str | None) -> int | None:
        if not pushed_at:
            return None
        try:
            stamp = datetime.fromisoformat(pushed_at.replace("Z", "+00:00"))
            return max(0, int((datetime.now(timezone.utc) - stamp).total_seconds() / 86400))
        except (ValueError, TypeError):
            return None

    def evaluate(self, candidate: Candidate) -> Decision:
        score = 0.0
        reasons: list[str] = []

        if candidate.archived:
            reasons.append("repository is archived")
            score -= 50
        else:
            score += 10
            reasons.append("repository is not marked archived")

        score += min(15.0, log10(max(candidate.stars, 0) + 1) * 3.0)
        reasons.append("community activity contributes a capped signal, not proof of quality")

        age = self._age_days(candidate.pushed_at)
        if age is None:
            reasons.append("maintenance recency unknown")
        elif age <= 90:
            score += 15
            reasons.append("updated within 90 days")
        elif age <= 365:
            score += 9
            reasons.append("updated within one year")
        elif age <= 730:
            score += 3
            reasons.append("updated within two years")
        else:
            score -= 5
            reasons.append("no recent update evidence")

        if candidate.license_spdx in self.COMPATIBLE_LICENSES:
            score += 15
            reasons.append(f"recognized permissive license: {candidate.license_spdx}")
        elif candidate.license_spdx:
            score += 2
            reasons.append(f"license requires compatibility review: {candidate.license_spdx}")
        else:
            reasons.append("license unknown; source import blocked")

        if candidate.tests_evidence:
            score += 10
            reasons.append("test/CI evidence found")
        else:
            reasons.append("test/CI evidence not yet established")

        if candidate.provenance_verified:
            score += 10
            reasons.append("provenance verified")
        else:
            reasons.append("provenance not independently verified")

        if candidate.description:
            score += 5
        if candidate.language in {"Python", "TypeScript", "JavaScript", "Rust", "Go", "C", "C++"}:
            score += 5
            reasons.append(f"language has a planned adapter path: {candidate.language}")

        score = max(0.0, min(100.0, score))
        digest_input = f"{candidate.url}|{candidate.license_spdx}|{candidate.pushed_at}|{score:.2f}"
        fingerprint = sha256(digest_input.encode()).hexdigest()

        if candidate.archived:
            route = Route.REJECT
        elif not candidate.license_spdx or not candidate.provenance_verified:
            route = Route.HUMAN_REVIEW
        elif score >= 65:
            route = Route.SANDBOX
        elif score >= 35:
            route = Route.WATCH
        else:
            route = Route.REJECT

        return Decision(route, round(score, 2), tuple(reasons), fingerprint)


class StrangeLoop:
    """Bounded observe→decide→record loop; no recursive self-modification."""

    def __init__(self, max_cycles: int = 32, max_queue: int = 64):
        if max_cycles < 1 or max_queue < 1:
            raise ValueError("cycle and queue limits must be positive")
        self.max_cycles = max_cycles
        self.state = HyphyState(max_queue=max_queue)
        self.decisions: list[dict[str, Any]] = []

    def run(self, candidates: Iterable[Candidate]) -> list[dict[str, Any]]:
        engine = OracleDecisionEngine()
        for candidate in candidates:
            if self.state.cycle_count >= self.max_cycles:
                break
            decision = engine.evaluate(candidate)
            record = {
                "candidate": asdict(candidate),
                "decision": {
                    "route": decision.route.value,
                    "score": decision.score,
                    "reasons": list(decision.reasons),
                    "fingerprint": decision.fingerprint,
                },
                "policy": "golden-atlas-v1",
            }
            if self.state.enqueue(record):
                self.decisions.append(record)
                self.state.cycle_count += 1
        return self.decisions
