#!/usr/bin/env python3
"""Stage 3b: binary/bin naming fixes across build scripts and workflows."""
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]


def sub(rel, pairs):
    p = REPO / rel
    if not p.exists():
        print("SKIP (missing, fork-only file):", rel)
        return
    t = p.read_text()
    orig = t
    for old, new in pairs:
        t = t.replace(old, new)
    if t != orig:
        p.write_text(t)
        print("edited", rel)
    else:
        print("NO MATCH in", rel)


sub('.github/workflows/eisen-desktop.yml', [('bin/opencode"', 'bin/eisencode"')])
sub('.github/workflows/eisen-release.yml', [
    ('if [ -f "$d/bin/opencode" ]; then', 'if [ -f "$d/bin/eisencode" ]; then'),
    ('-C "$d/bin" opencode', '-C "$d/bin" eisencode'),
    ('elif [ -f "$d/bin/opencode.exe" ]; then', 'elif [ -f "$d/bin/eisencode.exe" ]; then'),
    ('-C "$d/bin" opencode.exe', '-C "$d/bin" eisencode.exe'),
])
sub('packages/tui/src/context/editor.ts',
    [('clientInfo: { name: "opencode", version: "0.0.0" }', 'clientInfo: { name: "eisencode", version: "0.0.0" }')])
sub('packages/desktop/script/utils.ts',
    [('cli.os === "win32" ? "opencode.exe" : "opencode"', 'cli.os === "win32" ? "eisencode.exe" : "eisencode"')])
sub('packages/desktop/script/dev.ts',
    [('join(sourceDir, "opencode", "service-local.json")', 'join(sourceDir, "eisencode", "service-local.json")')])
sub('packages/cli/package.json',
    [('dist/cli-linux-*-musl/bin/opencode', 'dist/cli-linux-*-musl/bin/eisencode'), ('opencode-image.tar', 'eisencode-image.tar')])
sub('packages/cli/script/service-smoke.ts', [
    ('`${nodeBuild ? "opencode2-node" : "opencode"}${process.platform === "win32" ? ".exe" : ""}`',
     '`${nodeBuild ? "eisencode-node" : "eisencode"}${process.platform === "win32" ? ".exe" : ""}`'),
    ('"data", "opencode", "log", "opencode.log"', '"data", "eisencode", "log", "eisencode.log"'),
    ('"state", "opencode"', '"state", "eisencode"'),
])
sub('packages/cli/script/build.ts', [
    ('name: "opencode-app-assets"', 'name: "eisencode-app-assets"'),
    ('filter: /^virtual:opencode-app-assets$/', 'filter: /^virtual:eisencode-app-assets$/'),
    ('path: "opencode-app-assets"', 'path: "eisencode-app-assets"'),
    ('namespace: "opencode"', 'namespace: "eisencode"'),
    ('filter: /^opencode-app-assets$/', 'filter: /^eisencode-app-assets$/'),
    ('name: "opencode-plugin-runtime"', 'name: "eisencode-plugin-runtime"'),
    ('name: "opencode-pty-binary"', 'name: "eisencode-pty-binary"'),
    ('name: "opencode-simulation-graph"', 'name: "eisencode-simulation-graph"'),
    ('name: `@opencode/${name}`', 'name: `@eisencode/${name}`'),
])
sub('packages/cli/script/pack.ts', [
    ('command: "opencode",\n  legacyCommand: "opencode2",\n  binary: "opencode",',
     'command: "eisencode",\n  legacyCommand: "eisencode2",\n  binary: "eisencode",'),
    ('packagePrefix: "@opencode/cli-",', 'packagePrefix: "@eisencode/cli-",'),
    ('name: "@opencode/cli-node",\n    command: "opencode2-node",\n    binary: "opencode2-node",\n    packagePrefix: "@opencode/cli-node-",',
     'name: "@eisencode/cli-node",\n    command: "eisencode-node",\n    binary: "eisencode-node",\n    packagePrefix: "@eisencode/cli-node-",'),
])
sub('packages/cli/script/build-node.ts', [('opencode2-node', 'eisencode-node')])
sub('packages/cli/vite.node.config.ts', [('"opencode2-node"', '"eisencode-node"')])
