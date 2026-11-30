#!/usr/bin/env python3
"""Stage 1: rename internal workspace scope @opencode/* -> @eisencode/*.

- Renames every workspace package named @opencode/<x> EXCEPT @opencode/pty
  (external npm dependency, version-pinned 0.6.0).
- Rewrites all tracked text files that reference those specifiers (imports,
  dependency keys, fixture strings, workflows, docs).
- Root package name opencode -> eisencode; sdks/vscode name opencode -> eisencode.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
KEEP = {"@opencode/pty"}  # external npm package


def tracked_files():
    out = subprocess.run(["git", "ls-files"], cwd=REPO, capture_output=True, text=True, check=True).stdout
    return [REPO / line for line in out.splitlines() if line.strip()]


# 1. collect workspace package names
names = set()
pkg_files = []
for f in tracked_files():
    if f.name != "package.json":
        continue
    try:
        d = json.loads(f.read_text())
    except Exception:
        continue
    n = d.get("name", "")
    if n.startswith("@opencode/"):
        names.add(n)
        pkg_files.append((f, d))
    elif n == "opencode":
        pkg_files.append((f, d))

to_rename = {n for n in names if n not in KEEP}
print(f"workspace @opencode/* packages: {len(names)}; renaming {len(to_rename)} (keeping {sorted(KEEP)})")

# 2. rename package.json name fields
for f, d in pkg_files:
    n = d.get("name", "")
    if n in to_rename:
        d["name"] = "@eisencode/" + n.split("/", 1)[1]
    elif n == "opencode":
        d["name"] = "eisencode"
    f.write_text(json.dumps(d, indent=2, ensure_ascii=False) + "\n")
    print(f"  name: {n} -> {d['name']}  ({f.relative_to(REPO)})")

# 3. rewrite references in all tracked text files
seg_re = re.compile(r"@opencode/([A-Za-z0-9][A-Za-z0-9._-]*)")
renamed_segs = {n.split("/", 1)[1]: "@eisencode/" + n.split("/", 1)[1] for n in to_rename}
changed = 0
total = 0
for f in tracked_files():
    if f.name == "package.json" and f in [p for p, _ in pkg_files]:
        pass  # still scan: dependency keys live here too
    if f.suffix.lower() in {".png", ".ico", ".icns", ".jpg", ".jpeg", ".gif", ".webp", ".woff", ".woff2", ".ttf", ".otf", ".zip", ".gz", ".node", ".exe", ".bin", ".mp4", ".webm", ".pdf", ".wasm"}:
        continue
    try:
        text = f.read_text()
    except (UnicodeDecodeError, IsADirectoryError):
        continue
    if "@opencode/" not in text:
        continue

    def sub(m):
        global total
        seg = m.group(1)
        if seg in renamed_segs:
            total += 1
            return renamed_segs[seg]
        return m.group(0)

    new = seg_re.sub(sub, text)
    if new != text:
        f.write_text(new)
        changed += 1

print(f"rewrote {total} specifier references across {changed} files")
