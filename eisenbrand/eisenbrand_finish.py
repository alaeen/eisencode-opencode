#!/usr/bin/env python3
"""Stage 10: finish the eisencode rebrand — last failing surface (desktop picker).

Known failure at resume point (2026-11-30): packages/desktop/script/picker.test.ts
expects eisencode picker ids, but the picker SOURCE still ships opencode ids:
  0 pass / 2 fail — "serves browser-loadable picker scripts with bundled dev = %s"

This script renames, repo-wide (excluding node_modules/.git/bun.lock),
case-preserving, with the functional-external protect-list:
  opencodePickerUi        -> eisencodePickerUi
  opencode_picker (snake) -> eisencode_picker
  opencode-picker (kebab) -> eisencode-picker
  OpenCodePicker / OpencodePicker / opencodePicker -> EisencodePicker...
  vite-opencode-picker-active -> vite-eisencode-picker-active (covered by kebab)
  __vite_opencode_picker  -> __vite_eisencode_picker (covered by snake)

Protect-list (external npm deps, must NOT be renamed):
  @opencode/pty, @opencode/pty-* , opencode-pty*, @brendonovich/vite-plugin-opencode,
  @textjs/opencode, github.com/.../opencode-pty, "opencode-pty" socket paths,
  MIT LICENSE attribution line, eisen0xx/eisencode-opencode repo URL.

Run: python3 eisenbrand_finish.py [--dry]
"""
import re
import subprocess
import sys
from pathlib import Path

R = Path(__file__).resolve().parents[1]
DRY = "--dry" in sys.argv

# (regex, replacement) — case handled by mapping table below
WORD_MAP = {
    "opencodePickerUi": "eisencodePickerUi",
    "OpenCodePickerUi": "EisencodePickerUi",
    "opencodePicker": "eisencodePicker",
    "OpenCodePicker": "EisencodePicker",
    "OpencodePicker": "EisencodePicker",
    "opencode-picker": "eisencode-picker",
    "OpenCode-Picker": "Eisencode-Picker",
    "opencode_picker": "eisencode_picker",
    "OPCODE_PICKER": "EISENCODE_PICKER",
    "OPENCODE_PICKER": "EISENCODE_PICKER",
}

PROTECT = [
    "@opencode/pty",
    "@brendonovich/vite-plugin-opencode",
    "@textjs/opencode",
    "opencode-pty",
    "Copyright (c) 2025 opencode",
    "eisen0xx/eisencode-opencode",
]

SKIP_DIRS = {"node_modules", ".git", "dist", ".cache"}
SKIP_FILES = {"bun.lock"}


def iter_files():
    out = subprocess.run(
        ["git", "ls-files"], cwd=R, capture_output=True, text=True
    ).stdout.splitlines()
    for rel in out:
        p = R / rel
        if not p.is_file():
            continue
        parts = set(Path(rel).parts)
        if parts & SKIP_DIRS or Path(rel).name in SKIP_FILES:
            continue
        yield rel, p


def main():
    if not R.exists():
        print(f"REPO MISSING: {R} — clone/pull the repo first")
        sys.exit(2)
    changed = []
    hits = {}
    for rel, p in iter_files():
        try:
            t = p.read_text()
        except (UnicodeDecodeError, IsADirectoryError):
            continue
        orig = t
        # NOTE: no protect-list needed here — every protected external dep
        # name (@opencode/pty*, @brendonovich/vite-plugin-opencode,
        # @textjs/opencode, opencode-pty) contains 'opencode' but never an
        # 'opencode<sep>picker' pattern, so these replacements cannot touch them.
        for old, new in WORD_MAP.items():
            if old in t:
                t = t.replace(old, new)
                hits.setdefault(old, 0)
                hits[old] += orig.count(old)
        if t != orig:
            changed.append(rel)
            if not DRY:
                p.write_text(t)
    print(f"{'WOULD EDIT' if DRY else 'EDITED'} {len(changed)} files")
    for rel in changed:
        print("  ", rel)
    print("identifier hit counts:")
    for k, v in sorted(hits.items(), key=lambda x: -x[1]):
        print(f"  {k}: {v}")
    # verify: remaining picker-ish opencode refs in tracked tree
    rem = subprocess.run(
        ["git", "grep", "-n", "-i", "-E", "opencode[-_]?picker|opencodePicker"],
        cwd=R, capture_output=True, text=True,
    ).stdout
    print("--- remaining opencode-picker refs (tracked) ---")
    print(rem if rem.strip() else "NONE — clean")
    sys.exit(0)


if __name__ == "__main__":
    main()
