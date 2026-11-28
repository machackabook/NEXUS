#!/usr/bin/env python3
"""Discover candidate algorithm repositories; never downloads or executes code."""
from __future__ import annotations

import json
import os
import random
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / "reports"
QUERIES = [
    ("polyglot-parsing", "tree-sitter parser generator language grammar"),
    ("agent-orchestration", "agent workflow orchestration graph checkpoint"),
    ("policy-engine", "policy engine policy-as-code authorization"),
    ("durable-workflows", "durable workflow engine retries event history"),
    ("memory-retrieval", "open source vector retrieval memory indexing"),
    ("code-analysis", "static analysis AST code transformation"),
]


def github_search(query: str, token: str | None) -> list[dict]:
    params = urllib.parse.urlencode({"q": query, "sort": "updated", "order": "desc", "per_page": 15})
    request = urllib.request.Request(
        f"https://api.github.com/search/repositories?{params}",
        headers={
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "GoldenAtlasForge-Scout/1.0",
            **({"Authorization": f"Bearer {token}"} if token else {}),
        },
    )
    with urllib.request.urlopen(request, timeout=20) as response:
        return json.loads(response.read().decode("utf-8")).get("items", [])


def normalize(repo: dict, category: str) -> dict:
    lic = repo.get("license") or {}
    return {
        "category": category,
        "full_name": repo.get("full_name"),
        "url": repo.get("html_url"),
        "description": repo.get("description"),
        "stars": repo.get("stargazers_count", 0),
        "language": repo.get("language"),
        "license_spdx": lic.get("spdx_id"),
        "archived": repo.get("archived", False),
        "pushed_at": repo.get("pushed_at"),
        "default_branch": repo.get("default_branch"),
        "topics": repo.get("topics", []),
        "fork": repo.get("fork", False),
        "source": "GitHub repository search metadata",
        "integration_status": "candidate_only",
        "code_downloaded": False,
        "code_executed": False,
    }


def main() -> int:
    token = os.environ.get("GITHUB_TOKEN")
    now = datetime.now(timezone.utc)
    hour_key = now.strftime("%Y-%m-%dT%H")
    rng = random.Random(hour_key)
    selected = rng.sample(QUERIES, k=2)
    rows: list[dict] = []
    errors: list[str] = []

    for category, terms in selected:
        try:
            for repo in github_search(terms, token):
                rows.append(normalize(repo, category))
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
            errors.append(f"{category}: {type(exc).__name__}: {exc}")

    unique = {item["full_name"]: item for item in rows if item.get("full_name")}
    rows = sorted(unique.values(), key=lambda x: (x["archived"], -(x["stars"] or 0), x["full_name"]))
    REPORTS.mkdir(parents=True, exist_ok=True)
    payload = {
        "schema": "golden-atlas-candidate-report/v1",
        "generated_at": now.isoformat(),
        "hour_slot": hour_key,
        "selected_categories": [category for category, _ in selected],
        "candidate_count": len(rows),
        "errors": errors,
        "candidates": rows,
        "policy_note": "Metadata discovery only. No source download, dependency install, code execution, merge, or deployment.",
    }
    (REPORTS / "candidates-latest.json").write_text(
        json.dumps(payload, indent=2, sort_keys=True) + "\n", encoding="utf-8"
    )

    lines = [
        "# Golden Atlas Forge — Candidate Scout",
        "",
        f"- Generated: {now.isoformat()}",
        f"- UTC hour slot: {hour_key}",
        f"- Categories: {', '.join(payload['selected_categories'])}",
        f"- Candidates: {len(rows)}",
        "- Scope: public GitHub metadata only; no source code downloaded or executed.",
        "",
        "| Candidate | Category | Stars | Language | License | Last push |",
        "|---|---|---:|---|---|---|",
    ]
    for item in rows[:30]:
        name = item["full_name"] or "unknown"
        url = item["url"] or ""
        lines.append(
            f"| [{name}]({url}) | {item['category']} | {item['stars']} | "
            f"{item['language'] or 'unknown'} | {item['license_spdx'] or 'unknown'} | "
            f"{item['pushed_at'] or 'unknown'} |"
        )
    if errors:
        lines += ["", "## Retrieval errors", *[f"- {e}" for e in errors]]
    lines += [
        "",
        "## Promotion gate",
        "Candidates remain untrusted metadata. Before import, verify exact source commit, license text, provenance, dependencies, advisories, build scripts, tests, and compatibility. Promote only through a reviewed pull request.",
        "",
    ]
    (REPORTS / "candidates-latest.md").write_text("\n".join(lines), encoding="utf-8")
    print(f"Golden Atlas scout complete: {len(rows)} candidates; errors={len(errors)}")
    return 0 if rows or not errors else 1


if __name__ == "__main__":
    sys.exit(main())
