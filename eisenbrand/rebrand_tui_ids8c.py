#!/usr/bin/env python3
"""Stage 8c: align house provider/integration IDs in TUI tests/src and app e2e mocks.
ID positions only -> "eisen". Display names, Go-tier ids, and non-provider ids stay."""
import re
import subprocess
from pathlib import Path

R = Path(__file__).resolve().parents[1]
SCOPES = ["packages/tui/test", "packages/tui/src", "packages/app/e2e", "packages/app/src", "packages/desktop"]

ID_PATTERNS = [
    (re.compile(r'providerID: "eisencode"'), 'providerID: "eisen"'),
    (re.compile(r'providerId: "eisencode"'), 'providerId: "eisen"'),
    (re.compile(r'id: "eisencode"(?![-.a-zA-Z0-9])'), 'id: "eisen"'),  # not "eisencode-go"/"eisencode.diffs"
]

total = 0
for scope in SCOPES:
    for f in sorted((R / scope).rglob("*.ts*")):
        if "node_modules" in f.as_posix():
            continue
        try:
            t = f.read_text()
        except (UnicodeDecodeError, IsADirectoryError):
            continue
        orig = t
        # app e2e: skill ids and app/pack ids are NOT provider ids; restrict id: pattern there
        # by requiring a provider-ish neighbor on the same or previous line
        if scope == "packages/app/e2e":
            for pat, rep in [(re.compile(r'(\n\s*name: "eisencode",\n\s*)id: "eisencode"'), r'\1id: "eisen"'),
                             (re.compile(r'id: "eisencode",\n(\s*name: "eisencode")'), 'id: "eisen",\n\1')]:
                t = pat.sub(rep, t)
        else:
            for pat, rep in ID_PATTERNS:
                t = pat.sub(rep, t)
        if t != orig:
            total += 1
            f.write_text(t)
            print("edited", f.relative_to(R))
print(f"files edited: {total}")
