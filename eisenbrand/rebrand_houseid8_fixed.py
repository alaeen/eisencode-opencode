#!/usr/bin/env python3
"""Stage 8 (CORRECTED): align the house INTEGRATION id to "eisen".

Fork design (from HEAD + stage 4b):
  - house PROVIDER id:  "eisen"   (eisen.ts, /api/v1, EISEN_API_KEY — untouched, correct)
  - house INTEGRATION id: "eisen" (ex-"opencode" console integration; matches the
    CLI login filter `choice.value === "eisen"`, integrationPriority [["eisen",0]]
    and the app i18n keys "provider.connect.eisen.*")
  - ex-upstream PROVIDER ids: "eisencode" / "eisencode-go" (models hidden by the
    model.ts gate — Provider.ID.eisencode references stay as-is)

The previous session's rebrand_houseid8.py was written under a misreading (it
would have duplicated the schema "eisen" key and collided provider ids); this
script applies only the integration-id alignment.
"""
import re
import subprocess
from pathlib import Path

R = Path(__file__).resolve().parents[1]

GLOBAL_PATTERNS = [
    ('Integration.ID.make("eisencode")', 'Integration.ID.make("eisen")'),
    ('integrationID: "eisencode"', 'integrationID: "eisen"'),
    ('.active("eisencode")', '.active("eisen")'),
    ('editor.update("eisencode"', 'editor.update("eisen"'),
    ('WebSearch.ID.make("eisencode")', 'WebSearch.ID.make("eisen")'),
    ('ProviderRefresh.onSwitch("eisencode"', 'ProviderRefresh.onSwitch("eisen"'),
]

# targeted per-file fixes
FILE_PATTERNS = {
    # console plugin: plugin id + integration ids
    "packages/core/src/plugin/provider/eisencode.ts": [
        ('id: "eisencode.provider.eisencode"', 'id: "eisen.provider.eisen"'),
        ('integrationID: Integration.ID.make("eisen")', 'integrationID: Integration.ID.make("eisen")'),
    ],
    # app console integration constant (dual-role: provider + integration id)
    "packages/app/src/providers/connect/dialog-machine.ts": [
        ('export const CONSOLE_INTEGRATION = "eisencode"', 'export const CONSOLE_INTEGRATION = "eisen"'),
    ],
    "packages/app/src/settings/providers/console-link.tsx": [
        ('integration.id === "eisencode"', 'integration.id === "eisen"'),
    ],
    "packages/app/src/components-lab/dialog-story-runtime.tsx": [
        ('integrationID === "eisencode"', 'integrationID === "eisen"'),
    ],
    # e2e console integration list mock: integration id becomes "eisen",
    # display name stays "eisencode" (skill mocks use `path:` — not matched)
    "packages/app/e2e/regression/settings.spec.ts": [
        ('{\n    id: "eisencode",\n    name: "eisencode",\n    methods: [', '{\n    id: "eisen",\n    name: "eisencode",\n    methods: ['),
    ],
}


def tracked():
    out = subprocess.run(["git", "ls-files"], cwd=R, capture_output=True, text=True, check=True).stdout
    return [R / l for l in out.splitlines() if l.strip()]


total = 0
for f in tracked():
    try:
        t = f.read_text()
    except (UnicodeDecodeError, IsADirectoryError):
        continue
    orig = t
    for old, new in GLOBAL_PATTERNS:
        if old in t:
            total += t.count(old)
            t = t.replace(old, new)
    rel = f.relative_to(R).as_posix()
    for old, new in FILE_PATTERNS.get(rel, []):
        if old in t:
            total += t.count(old)
            t = t.replace(old, new)
        else:
            print(f"NO MATCH ({rel}): {old[:60]!r}")
    if t != orig:
        f.write_text(t)
        print("edited", rel)

print(f"\ntotal integration-id alignments: {total}")

# residual report: every remaining "eisencode" in production src (non-test)
out = subprocess.run(["git", "grep", "-n", '"eisencode"', "--", "packages/*/src"],
                     cwd=R, capture_output=True, text=True).stdout
idish = [l for l in out.splitlines()
         if re.search(r'(integration|Integration|WebSearch|active|CONSOLE)', l)]
print(f"\nresidual integration-position lines (expect none): {len(idish)}")
for l in idish[:10]:
    print("  ", l[:130])
