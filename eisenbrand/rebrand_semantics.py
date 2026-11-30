#!/usr/bin/env python3
"""Stage 4b: semantic fixes — house provider id is "eisen", not "eisencode"."""
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]


def sub(rel, pairs):
    p = REPO / rel
    t = p.read_text()
    orig = t
    for old, new in pairs:
        t = t.replace(old, new)
    if t != orig:
        p.write_text(t)
        print("edited", rel)
    else:
        print("NO MATCH in", rel)


# TUI: house provider sorting and gating
sub('packages/tui/src/util/connected-provider.ts', [('model.providerID !== "eisencode"', 'model.providerID !== "eisen"')])
sub('packages/tui/src/component/dialog-model.tsx', [('model.providerID === "eisencode" && isFreeModel(model)', 'model.providerID === "eisen" && isFreeModel(model)')])
sub('packages/tui/src/component/model-options.tsx', [('Number(b.providerID === "eisencode")', 'Number(b.providerID === "eisen")')])
sub('packages/tui/src/mini/footer.command.tsx', [
    ('model.cost?.input === 0 && provider.id === "eisencode"', 'model.cost?.input === 0 && provider.id === "eisen"'),
    ('Number(a.providerID !== "eisencode")', 'Number(a.providerID !== "eisen")'),
])
sub('packages/tui/src/util/usage-limits.ts', [
    ('return provider?.integrationID === "eisencode" && provider.id !== "opencode-go"', 'return provider?.id === "eisen"'),
])

# App: unpaid/featured/grouping
sub('packages/app/src/providers/models/unpaid.tsx', [
    ('const featuredProviders = ["eisencode", "openai", "anthropic", "google", "github-copilot"]', 'const featuredProviders = ["eisen", "openai", "anthropic", "google", "github-copilot"]'),
    ('provider.id === "eisencode" ? language.t("provider.connect.eisen.name") : provider.name', 'provider.id === "eisen" ? language.t("provider.connect.eisen.name") : provider.name'),
    ('<Show when={provider.id === "eisencode"}>', '<Show when={provider.id === "eisen"}>'),
])
sub('packages/app/src/providers/models/provider-group.tsx', [
    ('<Match when={props.provider.id === "eisencode"}>', '<Match when={props.provider.id === "eisen"}>'),
    ('group.category === "eisencode" &&', 'group.category === "eisen" &&'),
])
sub('packages/app/src/usage/limits.ts', [
    ('const served = model.provider.integrationID === "eisencode" && model.provider.id !== "opencode-go"', 'const served = model.provider.id === "eisen"'),
])
sub('packages/app/src/providers/catalog/providers.ts', [
    ('(id) => id !== "eisencode" && Object.keys', '(id) => id !== "eisen" && Object.keys'),
    ('(id !== "eisencode" || Object.values', '(id !== "eisen" || Object.values'),
])
sub('packages/app/src/providers/catalog/console.ts', [
    ('provider.id === "eisencode" && provider.integrationID === "eisencode"', 'provider.id === "eisen" && provider.integrationID === "eisen"'),
    ('const suffix = " / OpenCode"', 'const suffix = " / eisen"'),
    ('(provider) => provider.integrationID === "eisencode" && provider.name.startsWith(prefix)', '(provider) => provider.integrationID === "eisen" && provider.name.startsWith(prefix)'),
    ('providers.some((provider) => provider.integrationID === "eisencode" && provider.id !== "eisencode")', 'providers.some((provider) => provider.integrationID === "eisen" && provider.id !== "eisen")'),
])

# CLI auth login: priority map for the house integration; drop upstream Go entries
sub('packages/cli/src/commands/handlers/auth/login.ts', [
    ('const integrationPriority = new Map([\n  ["opencode-go", 0],\n  ["eisencode", 1],', 'const integrationPriority = new Map([\n  ["eisen", 0],'),
    ('// OpenCode Go connects through OpenCode, so it\'s only offered to people who already saved a Go key.\nexport function loginChoices(integrations: IntegrationInfo[]): IntegrationChoice[] {\n  return integrations\n    .filter((integration) => connectMethods(integration).length > 0)\n    .filter(\n      (integration) =>\n        integration.id !== "opencode-go" ||\n        integration.connections.some((connection) => connection.type === "credential"),\n    )', '// eisencode: only the house integration is offered; there is no Go tier.\nexport function loginChoices(integrations: IntegrationInfo[]): IntegrationChoice[] {\n  return integrations\n    .filter((integration) => connectMethods(integration).length > 0)'),
])
