# Changelog

Release notes for eisencode, newest first.

## Unreleased (main) — rebrand branch merged
### Highlights
- **Merged**: the `rebrand` branch (TUI opencode session linking, settings
  schema fix, all-integrations connect menu) is now on `main`, on top of
  eisen-v2.4.5.
- **Link opencode sessions** (TUI): a settings toggle plus `[by opencode]`
  rows in the session list; eisencode epilogue preserved. The settings schema
  now persists `link_opencode` instead of stripping it.
- **All integrations in /connect** (TUI): the connect menu lists all ~329
  catalog integrations (was filtered to eisen only), popular providers pinned
  first; eisen still sorts first in the model picker.
- **Cleanups**: removed a dead `settle` test helper inherited from the upstream
  v2.4.4 merge (TS6133); `bun run check` passes clean before push.

## eisen-v2.4.2 — the eisencode rebrand release

### Highlights

- **Own Name Everywhere**: The CLI, TUI and desktop app install and run as eisencode with eisen marks, settings live under .eisencode, and no upstream names or links remain anywhere in the product.
- **Eisen Series Built In**: The eisen provider ships as the default, with E-1 Flash leading the model catalog behind a key from eisencode.waivy.dev.
- **Desktop Companion**: The desktop app builds and packages for Linux, Windows and macOS from its own workflow alongside the CLI releases.
- **Release Pipeline Per Platform**: Every platform CLI builds in its own runner from a fresh checkout, so releases never exhaust a runner disk again.
- **Lean Tree**: Upstream-only crates, services and site tooling are pruned, leaving a smaller and faster repository to build from.

Earlier releases: <https://github.com/eisen0xx/eisencode-opencode/releases>
