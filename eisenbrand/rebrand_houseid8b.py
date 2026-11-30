#!/usr/bin/env python3
"""Stage 8b: finish house-id alignment — every remaining house-id literal
'eisencode' in integration/websearch id positions becomes 'eisen'.
Targeted patterns only; env vars (EISENCODE_API_KEY), Go-tier ids
('eisencode-go'), config file names and display names are left alone."""
import subprocess
from pathlib import Path

R = Path(__file__).resolve().parents[1]

PATTERNS = [
    ('Integration.ID.make("eisencode")', 'Integration.ID.make("eisen")'),
    ('WebSearch.ID.make("eisencode")', 'WebSearch.ID.make("eisen")'),
    ('integrationID: "eisencode"', 'integrationID: "eisen"'),
    ('provider: "eisencode"', 'provider: "eisen"'),
    ('.active("eisencode")', '.active("eisen")'),
]

out = subprocess.run(["git", "grep", "-l", '"eisencode"'], cwd=R, capture_output=True, text=True).stdout
files = [R / l for l in out.splitlines() if l.strip() and "node_modules" not in l]
total = 0
for f in files:
    try:
        t = f.read_text()
    except (UnicodeDecodeError, IsADirectoryError):
        continue
    orig = t
    for old, new in PATTERNS:
        c = t.count(old)
        if c:
            t = t.replace(old, new)
            total += c
    if t != orig:
        f.write_text(t)
        print(f"edited {f.relative_to(R)}")
print(f"total house-id literals aligned: {total}")
