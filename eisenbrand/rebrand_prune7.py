#!/usr/bin/env python3
"""Stage 7: prune upstream leftovers, move .opencode -> .eisencode, rename
every opencode-named file/dir in the shipped tree, drop site/dev scripts.

Run from anywhere (absolute paths).
"""
import subprocess
from pathlib import Path

R = Path(__file__).resolve().parents[1]


def sh(*args, check=True):
    r = subprocess.run(args, cwd=R, capture_output=True, text=True)
    if check and r.returncode != 0:
        raise SystemExit(f"FAILED {' '.join(args)}\n{r.stdout}\n{r.stderr}")
    return r


# ---- 1. prune upstream-only trees ----------------------------------------
PRUNE_DIRS = [
    "packages/cli-rs",       # Rust CLI (not shipped)
    "services",              # site/legacy/data/update/files workers (not shipped)
    "packages/data",         # data package (not shipped)
    "salesforce",           # force-app demo (not shipped)
    "nix",                   # nix packaging (not shipped)
]
PRUNE_FILES = ["flake.nix", "flake.lock"]

for d in PRUNE_DIRS:
    if (R / d).exists():
        sh("git", "rm", "-r", "-q", "-f", "--ignore-unmatch", d)
        print("pruned", d)
for f in PRUNE_FILES:
    if (R / f).exists():
        sh("git", "rm", "-q", "-f", "--ignore-unmatch", f)
        print("pruned", f)

# ---- 2. .github: keep check + the fork's own eisen release workflows --------
GITHUB_WF = R / ".github/workflows"
KEEP_WF = {"check.yml", "check-test.yml", "eisen-release.yml", "eisen-desktop.yml"}
for f in sorted(GITHUB_WF.iterdir()):
    if f.name not in KEEP_WF:
        sh("git", "rm", "-q", "-f", "--ignore-unmatch", f.relative_to(R).as_posix())
        print("pruned workflow", f.name)
RELEASE = R / ".github/release"
if RELEASE.exists():
    sh("git", "rm", "-r", "-q", "-f", "--ignore-unmatch", ".github/release")
    print("pruned .github/release")

# check workflows: branch triggers dev -> main
for wf in ("check.yml", "check-test.yml"):
    p = GITHUB_WF / wf
    t = p.read_text()
    n = t.count("dev")
    t2 = t.replace("branches: [dev]", "branches: [main]").replace(
        "      - dev\n", "      - main\n").replace("- dev\n", "- main\n").replace(
        "branches: [dev, beta]", "branches: [main]")
    if t2 != t:
        p.write_text(t2)
        print(f"retargeted {wf} (dev->main)")

# ---- 3. .opencode -> .eisencode -----------------------------------------
if (R / ".opencode").exists():
    sh("git", "mv", ".opencode", ".eisencode")
    print("moved .opencode -> .eisencode")
    # rename inner files/dirs carrying opencode in name, sweep contents
    for p in sorted((R / ".eisencode").rglob("*")):
        if "opencode" in p.name.lower():
            dest = p.with_name(p.name.lower().replace("opencode", "eisencode"))
            p.rename(dest)
            print("renamed", dest.relative_to(R))
    # sweep text contents of the moved tree
    n = 0
    for p in (R / ".eisencode").rglob("*"):
        if p.is_file() and p.suffix.lower() in {".md", ".json", ".jsonc", ".ts", ".txt"}:
            try:
                t = p.read_text()
            except UnicodeDecodeError:
                continue
            for old, new in (("OPENCODE", "EISENCODE"), ("Opencode", "Eisencode"),
                             ("OpenCode", "Eisencode"), ("opencode", "eisencode")):
                t = t.replace(old, new)
            if t != p.read_text():
                p.write_text(t)
                n += 1
    print(f"swept {n} .eisencode files")

# ---- 4. rename opencode-named files/dirs in shipped tree ------------------
renames = []
for line in sh("git", "ls-files").stdout.splitlines():
    if "opencode" not in line.lower():
        continue
    if line.startswith(tuple(PRUNE_DIRS)) or line in PRUNE_FILES or line.startswith(".eisencode"):
        continue  # already handled / pruned
    renames.append(line)

# longest paths first so dirs are handled after their files
for rel in sorted(renames, key=len, reverse=True):
    src = R / rel
    if not src.exists():
        continue
    parts = rel.split("/")
    parts[-1] = parts[-1].replace("opencode", "eisencode").replace("OpenCode", "Eisencode")
    dst = R / "/".join(parts)
    if dst == src:
        continue
    if dst.exists():
        print("SKIP (dst exists):", rel)
        continue
    dst.parent.mkdir(parents=True, exist_ok=True)
    sh("git", "mv", rel, dst.relative_to(R).as_posix())
    print("renamed", rel, "->", dst.relative_to(R).as_posix())

# also rename remaining DIRECTORIES named *opencode* (e.g. providers/opencode/)
for p in sorted(R.glob("packages/**/*opencode*")):
    if "node_modules" in p.parts:  # untracked external deps — never touch
        continue
    if p.is_dir():
        dst = p.with_name(p.name.replace("opencode", "eisencode"))
        if not dst.exists():
            sh("git", "mv", p.relative_to(R).as_posix(), dst.relative_to(R).as_posix())
            print("renamed dir", p.name, "->", dst.name)

# ---- 5. root package.json: drop site script -------------------------------
pkg = R / "package.json"
t = pkg.read_text()
if '"dev:site"' in t:
    import json
    d = json.loads(t)
    d["scripts"].pop("dev:site", None)
    pkg.write_text(json.dumps(d, indent=2) + "\n")
    print("removed dev:site script")

# ---- 6. report ------------------------------------------------------------
left = sh("git", "ls-files").stdout.splitlines()
res = [l for l in left if "opencode" in l.lower() and not l.startswith(".eisencode")
       and "@opencode" not in l]
print("\nfiles still carrying opencode in path (expect only @opencode/pty-related):")
for l in res:
    print("  ", l)
