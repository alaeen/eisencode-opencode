# eisencode

eisencode is a branded build of [opencode](https://github.com/anomalyco/opencode): the same
coding agent, with the **eisen** model series built in. One endpoint, one API key.

- **Provider:** `eisen` — `https://eisencode.waivy.dev/api/v1`
- **Default model:** `E-1-Flash`
- **Models:** listed by `opencode models` (only the eisen series is offered)
- **Theme:** `eisen` (grayscale console + signal red)
- **Wordmark:** EISEN CODE, in the TUI, the app and the desktop splash

Upstream free models — including Big Pickle — are not part of this build.

## Install

Download the archive for your platform from the release and put `opencode` on `PATH`.

| Platform | Archive |
| --- | --- |
| Linux x64 (glibc) | `cli-linux-x64.tar.gz` |
| Linux x64 (baseline CPU) | `cli-linux-x64-baseline.tar.gz` |
| Linux x64 (musl) | `cli-linux-x64-musl.tar.gz` |
| Linux arm64 | `cli-linux-arm64.tar.gz` / `-musl` |
| macOS arm64 | `cli-darwin-arm64.tar.gz` |
| macOS x64 | `cli-darwin-x64.tar.gz` / `-baseline` |
| Windows x64 | `cli-windows-x64.tar.gz` / `-baseline` |
| Windows arm64 | `cli-windows-arm64.tar.gz` |

```sh
tar -xzf cli-linux-x64.tar.gz
sudo install -m 755 opencode /usr/local/bin/opencode
```

## Connect

```sh
opencode auth login        # choose "eisen", paste your sk_eis_ key
opencode models            # eisen/... list
opencode                   # TUI
```

`EISEN_API_KEY` (or `EISENCODE_API_KEY`) also works for headless use:

```sh
EISEN_API_KEY=sk_eis_... opencode run "summarise this repo"
```

## Build

```sh
bun install
cd packages/cli
OPENCODE_VERSION=2.4.1 OPENCODE_CHANNEL=latest bun run build
# -> dist/cli-<os>-<arch>[-baseline][-musl]/bin/opencode
```

Release tags are `eisen-v<version>`; the `eisen-release` workflow builds every
CLI target and publishes the archives.
