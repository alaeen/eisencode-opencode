#!/usr/bin/env python3
"""Stage 3c: server auth usernames, ACP/MCP client identities, app name sites."""
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]


def sub(rel, old, new, expect=None):
    p = REPO / rel
    t = p.read_text()
    n = t.count(old)
    if n == 0:
        print(f"NO MATCH in {rel}: {old[:60]!r}")
        return
    p.write_text(t.replace(old, new))
    print(f"edited {rel} ({n}x)")


# server basic-auth username (client + server sides must match)
sub('packages/server/src/auth.ts', 'username: "opencode"', 'username: "eisencode"')
sub('packages/server/src/process.ts', 'username: "opencode"', 'username: "eisencode"')
sub('packages/cli/src/services/standalone.ts', 'username: "opencode"', 'username: "eisencode"')
sub('packages/cli/src/services/server-connection.ts', 'username: "opencode"', 'username: "eisencode"')
sub('packages/client/src/service-probe.ts', 'username: "opencode"', 'username: "eisencode"')
sub('packages/client/src/pty-handoff.ts', 'username: "opencode"', 'username: "eisencode"')

# ACP agent identity
sub('packages/cli/src/acp/agent.ts', 'agent({ name: "opencode" })', 'agent({ name: "eisencode" })')

# MCP client identity
sub('packages/core/src/mcp/client.ts', '{ name: "opencode", version: "unknown" }', '{ name: "eisencode", version: "unknown" }')
sub('packages/core/src/mcp/oauth.ts', 'client_name: "opencode"', 'client_name: "eisencode"')
sub('packages/core/src/mcp/oauth.ts', 'clientInfo: { name: "opencode" }', 'clientInfo: { name: "eisencode" }')

# claude-agent MCP SDK server name
sub('packages/core/src/plugin/provider/claude-agent/tools/server.ts', 'new Server({ name: "opencode", version: "1.0.0" }', 'new Server({ name: "eisencode", version: "1.0.0" }')
sub('packages/core/src/plugin/provider/claude-agent/tools/server.ts', '{ type: "sdk", name: "opencode"', '{ type: "sdk", name: "eisencode"')

# websearch client identity
sub('packages/core/src/plugin/websearch/tinyfish.ts', 'clientInfo: { name: "opencode", version: "1.0" }', 'clientInfo: { name: "eisencode", version: "1.0" }')

# server routes MCP clientInfo
sub('packages/server/src/routes.ts', 'name: "opencode",\n          version: options.app?.version ?? "unknown",', 'name: "eisencode",\n          version: options.app?.version ?? "unknown",')

# desktop about panel
sub('packages/desktop/src/main/plugin/host.ts', 'const about = {\n    name: "opencode",', 'const about = {\n    name: "eisencode",')

# gui-plugins dev hosts
sub('packages/gui-plugins/src/browser/electron-main.ts', 'app: { name: "opencode", version: "0.0.0", channel: "local", platform: "desktop", packaged: false }', 'app: { name: "eisencode", version: "0.0.0", channel: "local", platform: "desktop", packaged: false }')

# simulation + stories dev fixtures
sub('packages/simulation/src/frontend/server.ts', 'server: { name: "opencode", version }', 'server: { name: "eisencode", version }')
sub('packages/simulation/src/backend/simulated-provider.ts', 'server: { name: "opencode", version }', 'server: { name: "eisencode", version }')
sub('packages/stories/src/plugin.tsx', 'const app: App = { name: "opencode", version: "", channel: "dev", platform, packaged: false }', 'const app: App = { name: "eisencode", version: "", channel: "dev", platform, packaged: false }')
