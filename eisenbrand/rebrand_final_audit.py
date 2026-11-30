#!/usr/bin/env python3
"""Final isolation audit for the eisencode rebrand tree.

Prints every remaining 'opencode' occurrence (any case) in the repo, bucketed:
  KEEP  — external npm package names (@opencode/pty*, gitlab-ai-provider protocol
          values), wire-protocol constants (machine-link Noise prologue, push
          crypto context, notification relay URLs), MIT attribution line in
          LICENSE, bun.lock
  FIX   — anything in the shipped product surface
Run: python3 rebrand_final_audit.py
"""
import subprocess
from pathlib import Path

R = Path(__file__).resolve().parents[1]

out = subprocess.run(["git", "grep", "-n", "-i", "opencode"], cwd=R,
                     capture_output=True, text=True).stdout

KEEP_PREFIXES = ("bun.lock",)
KEEP_CONTAINS = [
    "@opencode/pty",          # external npm dependency (functional)
    "opencode-pty",           # its bin/socket/error marker internals
    "@brendonovich/vite-plugin-opencode",  # external npm dep (patched via patches/)
    "@textjs/opencode",       # external npm dep (bunfig release-age excludes)
    'Copyright (c) 2025 opencode',  # MIT attribution (legally required)
    "eisen0xx/eisencode-opencode",  # the fork repo's own URL (repo name)
    "issues/51727", "issues/44442", "issues/new",
    "opencode-link-v1",       # machine-link Noise prologue: wire constant (src, tests, recorded transcript)
    "OpenCode mobile notifications v2",  # push crypto ECIES context: wire constant
    "opencode-notify-relay.anomalyco.workers.dev",  # deployed notification relay (external service)
    "notify.dev.opencode.ai",  # dev notification relay (external service)
]
# directories that are third-party or non-shipped
KEEP_DIR = ("node_modules/", ".git")

buckets = {"keep": [], "fix": [], "review": []}
for line in out.splitlines():
    if not line:
        continue
    path, _, rest = line.partition(":")
    if any(path.startswith(p) or path == p for p in KEEP_DIR + KEEP_PREFIXES):
        buckets["keep"].append(line)
        continue
    if any(k in line for k in KEEP_CONTAINS):
        buckets["keep"].append(line)
        continue
    # anything else in tracked product source
    # the desktop picker wraps the external @brendonovich/vite-plugin-opencode: its
    # virtual module ids and the FROM-side of its rewrite map must keep the opencode spelling
    if any(path.startswith(d) for d in ("packages/process-daemon/", "patches/", "packages/desktop/script/picker.ts")):
        buckets["review"].append(line)
    else:
        buckets["fix"].append(line)

print(f"KEEP (external deps / attribution / repo URL): {len(buckets['keep'])} lines")
print(f"REVIEW (vendored pty wrapper, patches, picker rewrite): {len(buckets['review'])} lines")
for l in buckets["review"][:12]:
    print("  ", l)
print(f"FIX (product surface): {len(buckets['fix'])} lines")
for l in buckets["fix"][:40]:
    print("  ", l)
