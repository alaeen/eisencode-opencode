# eisencode

<div align="center"><img src=".github/assets/eisencode-logo.svg" alt="EISEN CODE" width="430"></div>

eisencode is a coding agent for the terminal, the browser, and the desktop,
built around the **eisen** model series served from `eisencode.waivy.dev`.

The CLI (`eisencode`), the TUI, and the Electron desktop app all talk to the
same local server. The `eisen` provider is wired in by default: with a key in
`EISEN_API_KEY` (or `EISENCODE_API_KEY`) the eisen series is ready out of the
box, led by `E-1-Flash`.

## Install

**One command (any Linux, x86_64/arm64):**

```bash
curl -fsSL https://github.com/eisen0xx/eisencode-install/raw/main/install-eisencode.sh | bash
```

Public helper repo `eisen0xx/eisencode-install` mirrors the release binaries
(this repo is private). The installer tries the GitHub release asset first,
then falls back to a codeload archive (xz parts, each <100MB) on networks
where the release-assets CDN is blocked — verified on both machines. It
installs to `~/.local/bin/eisencode`, disables any fish wrapper under the
same name, and keeps existing auth/sessions in `~/.local/share/eisencode`.

Pin a version with `EISEN_VERSION=v2.4.7`; pick a dir with `EISEN_BIN_DIR`.



Binaries and desktop builds are published as GitHub release assets (latest:
`eisen-v2.4.7`). Every target is built in its own CI runner from a fresh
checkout, and the binary is smoke-tested on the runner itself (`--version`,
`models`, and the eisen catalog rows) before the asset ships.

| Platform | CLI targets |
|---|---|
| Linux (glibc) | `cli-linux-x64`, `cli-linux-x64-baseline`, `cli-linux-arm64` |
| Linux (musl / Alpine) | `cli-linux-x64-musl`, `cli-linux-x64-baseline-musl`, `cli-linux-arm64-musl` |
| macOS (Apple Silicon) | `cli-darwin-arm64` |
| macOS (Intel) | `cli-darwin-x64`, `cli-darwin-x64-baseline` |
| Windows | `cli-windows-x64`, `cli-windows-x64-baseline`, `cli-windows-arm64` |

```bash
# from a release page, or with a token for a private repo:
curl -fsSL -H "Authorization: Bearer $GITHUB_TOKEN" -o cli.tar.gz \
  "https://github.com/eisen0xx/eisencode-opencode/releases/download/eisen-v2.4.7/cli-linux-x64.tar.gz"
tar -xzf cli.tar.gz
./eisencode --version   # eisencode v2.4.7
```

## Quick start

```bash
export EISEN_API_KEY=...   # or EISENCODE_API_KEY
eisencode                  # start the TUI in the current project
eisencode models           # lists the full catalog; eisen/ rows lead it
eisencode auth login       # integration: eisen — paste an sk_eis_ key
```

`eisencode models` prints the whole provider catalog (several thousand rows);
the eleven `eisen/` models are the house series, with `eisen/E-1-Flash` the
default.

## Configuration

eisencode reads `eisencode.json` / `eisencode.jsonc` from the project and
`~/.config/eisencode/` from the home directory. The eisen provider points at
`https://eisencode.waivy.dev/api/v1` by default and needs no manual setup —
only the key.


## Session linking (new)
The TUI can show sessions created by the upstream `opencode` CLI alongside
eisencode ones: enable it in Settings ("link opencode sessions"); those
sessions appear in the session list marked `[by opencode]`. The `/connect`
menu now offers every catalog integration (~329), with the popular providers
pinned first and eisen always at the top of the model picker.

## Development

```bash
bun install          # Bun 1.4+ required
bun dev             # CLI + TUI from source
bun run dev:desktop # desktop app
```

Verify from the affected package (never the repo root):

```bash
cd packages/core && bun typecheck && bun run test
```

MIT licensed. Derived from an open-source project (v2.4.1); see LICENSE
for the required attribution.
