# Contributing to eisencode

eisencode is a private fork. Changes are made directly on `main`.

## Development

eisencode requires the Bun version in the `packageManager` field of
[`package.json`](./package.json) or newer. From the repository root:

```bash
bun install
bun dev [directory]
```

`bun dev` runs the CLI and TUI. Pass a directory to open another project, or
`.` to open this repository.

To test a development TUI against the installed eisencode background service
and live sessions:

```bash
bun run dev:live [directory]
```

### Packages

- `packages/schema`: shared wire and storage contracts
- `packages/core`: domain behavior and persistence
- `packages/protocol`: public API definitions
- `packages/server`: HTTP server and runtime composition
- `packages/client`: generated TypeScript clients
- `packages/cli`: command-line entrypoint and service lifecycle
- `packages/tui`: terminal interface
- `packages/app`: shared web interface
- `packages/desktop`: Electron desktop application
- `packages/plugin`: plugin API

### Verification

Run typechecks, and tests where defined, from the affected package rather than
the repository root:

```bash
cd packages/core
bun run test
bun typecheck
```

After changing the public Protocol or Server `HttpApi`, run `bun run generate`
from `packages/client`; never edit generated client files directly.

Follow the repository [style guide](./AGENTS.md).

## Commits

Use conventional commit-style messages: `type(scope): summary`. Valid types are
`feat`, `fix`, `docs`, `chore`, `refactor`, and `test`. Scopes are optional;
use the affected package or area when helpful, e.g. `core`, `tui`, `app`,
`desktop`, `sdk`, or `plugin`.
