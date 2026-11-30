#!/usr/bin/env python3
"""Stage 9b: fix the last reported stragglers from stage 9 (release notes,
workflow comments, stale .gitattributes path) — everything user-visible."""
from pathlib import Path

R = Path(__file__).resolve().parents[1]

FIXES = {
    ".gitattributes": [
        ("packages/core/src/plugin/skill/opencode/",
         "packages/core/src/plugin/skill/eisencode/"),
        ("# test/opencode-api-skill.test.ts compares",
         "# test/eisencode-api-skill.test.ts compares"),
    ],
    ".github/workflows/eisen-release.yml": [
        ("builds the opencode CLI for every platform",
         "builds the eisencode CLI for every platform"),
        ("eisencode — opencode fork with the eisen provider built in.",
         "eisencode — the eisen-series CLI with the eisen provider built in."),
        ("put \\`opencode\\` on PATH", "put \\`eisencode\\` on PATH"),
        ("run \\`opencode auth login\\`", "run \\`eisencode auth login\\`"),
        ("\\`opencode models\\` then lists", "\\`eisencode models\\` then lists"),
    ],
    ".github/workflows/eisen-desktop.yml": [
        ("eisencode — opencode fork with the eisen provider built in.",
         "eisencode — the eisen-series CLI with the eisen provider built in."),
    ],
}

for rel, pairs in FIXES.items():
    p = R / rel
    t = p.read_text()
    orig = t
    for old, new in pairs:
        if old in t:
            t = t.replace(old, new)
            print(f"fixed [{rel}]: {old[:50]}")
        else:
            print(f"not-found [{rel}]: {old[:50]}")
    if t != orig:
        p.write_text(t)
print("done")
