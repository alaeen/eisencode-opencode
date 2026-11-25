import { expect, test } from "bun:test"
import { isCollidingDevShortcut, resolveIdentity } from "./identity"

test.each([
  {
    channel: "dev",
    packaged: true,
    appName: "eisencode Dev",
    appID: "dev.eisencode.desktop.dev",
    appUserModelID: "dev.eisencode.desktop.dev",
  },
  {
    channel: "beta",
    packaged: true,
    appName: "eisencode Beta",
    appID: "dev.eisencode.desktop.beta",
    appUserModelID: "dev.eisencode.desktop.beta",
  },
  {
    channel: "prod",
    packaged: true,
    appName: "eisencode",
    appID: "dev.eisencode.desktop",
    appUserModelID: "dev.eisencode.desktop",
  },
  {
    channel: "local",
    packaged: false,
    appName: "eisencode Dev",
    appID: "dev.eisencode.desktop.dev",
    appUserModelID: "dev.eisencode.desktop.local",
  },
  {
    channel: "dev",
    packaged: false,
    appName: "eisencode Dev",
    appID: "dev.eisencode.desktop.dev",
    appUserModelID: "dev.eisencode.desktop.local",
  },
] as const)(
  "identity for $channel (packaged=$packaged) isolates unpackaged AUMID from installed channels",
  ({ channel, packaged, appName, appID, appUserModelID }) => {
    expect(resolveIdentity(channel, packaged)).toEqual({ appName, appID, appUserModelID })
  },
)

const installedExe = "C:\\Users\\user\\AppData\\Local\\Programs\\dev.eisencode.desktop.dev\\eisencode Dev.exe"

const devElectron = "D:\\repo\\node_modules\\electron\\dist\\electron.exe"

test.each([
  {
    name: "unpackaged Electron.lnk claiming the installed dev AUMID",
    shortcut: { appUserModelId: "dev.eisencode.desktop.dev", target: devElectron },
    expected: true,
  },
  {
    name: "case-insensitive AUMID match",
    shortcut: { appUserModelId: "DEV.EISENCODE.DESKTOP.DEV", target: devElectron },
    expected: true,
  },
  {
    name: "unpackaged Electron.lnk with the isolated local AUMID",
    shortcut: { appUserModelId: "dev.eisencode.desktop.local", target: devElectron },
    expected: false,
  },
  {
    name: "unrelated app shortcut",
    shortcut: { appUserModelId: "com.example.other", target: devElectron },
    expected: false,
  },
  {
    name: "shortcut without an AUMID",
    shortcut: { target: devElectron },
    expected: false,
  },
  {
    name: "shortcut targeting the installed executable itself",
    shortcut: { appUserModelId: "dev.eisencode.desktop.dev", target: installedExe.toLowerCase() },
    expected: false,
  },
])("isCollidingDevShortcut returns $expected for $name", ({ shortcut, expected }) => {
  expect(isCollidingDevShortcut(shortcut, "dev.eisencode.desktop.dev", installedExe)).toBe(expected)
})
