#!/usr/bin/env python3
"""Stage 7b: restore the EXTERNAL package name @brendonovich/vite-plugin-opencode
where the blanket sweep wrongly renamed it (dep declaration, patchedDependencies
key + path, patch filename, bunfig release-age excludes), and @textjs/opencode
in bunfig."""
import json
import subprocess
from pathlib import Path

R = Path(__file__).resolve().parents[1]


def sh(*args):
    r = subprocess.run(args, cwd=R, capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f"FAILED {' '.join(args)}\n{r.stderr}")
    return r


# 1. desktop dep declaration
p = R / "packages/desktop/package.json"
d = json.loads(p.read_text())
deps = d.get("devDependencies") or d.get("dependencies") or {}
if "@brendonovich/vite-plugin-eisencode" in deps:
    deps["@brendonovich/vite-plugin-opencode"] = deps.pop("@brendonovich/vite-plugin-eisencode")
    p.write_text(json.dumps(d, indent=2) + "\n")
    print("restored desktop dep: @brendonovich/vite-plugin-opencode")

# 2. root patchedDependencies
p = R / "package.json"
d = json.loads(p.read_text())
pd = d.get("patchedDependencies", {})
old_key = "@brendonovich/vite-plugin-eisencode@0.1.3"
if old_key in pd:
    pd["@brendonovich/vite-plugin-opencode@0.1.3"] = "patches/@brendonovich%2Fvite-plugin-opencode@0.1.3.patch"
    del pd[old_key]
    p.write_text(json.dumps(d, indent=2) + "\n")
    print("restored root patchedDependencies key")

# 3. patch filename
src = R / "patches/@brendonovich%2Fvite-plugin-eisencode@0.1.3.patch"
dst = R / "patches/@brendonovich%2Fvite-plugin-opencode@0.1.3.patch"
if src.exists():
    sh("git", "mv", src.relative_to(R).as_posix(), dst.relative_to(R).as_posix())
    print("restored patch filename")

# 4. bunfig.toml excludes
p = R / "bunfig.toml"
t = p.read_text()
for old, new in (('"@brendonovich/vite-plugin-eisencode"', '"@brendonovich/vite-plugin-opencode"'),
                 ('"@textjs/eisencode"', '"@textjs/opencode"')):
    if old in t:
        t = t.replace(old, new)
        print(f"restored bunfig: {old} -> {new}")
p.write_text(t)

# 5. verification: no *eisencode* package names remain that are not workspace packages
lock_ext = set()
for line in (R / "bun.lock").read_text().splitlines():
    pass
out = sh("git", "grep", "-hoE", '"@[^"]*eisencode[^"]*"', "--", "*.json", "*.toml").stdout
for name in sorted(set(x.strip('"') for x in out.splitlines())):
    if name.startswith("@eisencode/") or "@" not in name or name in ("@textjs/eisencode",):
        continue
    print("check dep name:", name)
print("done")
