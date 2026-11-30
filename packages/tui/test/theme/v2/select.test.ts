import { expect, test } from "bun:test"
import { selectTheme, selectThemeMode, supportsThemeMode, themeModes } from "@eisencode/theme/tui"
import { getEisencodeClassicTheme } from "../../../src/theme"

test("selects complete light and dark themes independently", () => {
  const light = selectTheme(getEisencodeClassicTheme(), "light")
  const dark = selectTheme(getEisencodeClassicTheme(), "dark")
  expect(selectTheme(getEisencodeClassicTheme())).toEqual(light)
  expect(light.hue).toEqual(getEisencodeClassicTheme().light.hue)
  expect(dark.text).toEqual(getEisencodeClassicTheme().base.text)
  expect(dark.hue).toEqual(getEisencodeClassicTheme().dark.hue)
  expect(selectThemeMode(getEisencodeClassicTheme(), "dark")).toEqual({ theme: dark, mode: "dark" })
})

test("selects the available mode when the requested mode is missing", () => {
  const lightOnly = { base: getEisencodeClassicTheme().base, light: getEisencodeClassicTheme().light } as const
  const darkOnly = { base: getEisencodeClassicTheme().base, dark: getEisencodeClassicTheme().dark } as const

  expect(themeModes(lightOnly)).toEqual(["light"])
  expect(themeModes(darkOnly)).toEqual(["dark"])
  expect(supportsThemeMode(lightOnly, "light")).toBeTrue()
  expect(supportsThemeMode(lightOnly, "dark")).toBeFalse()
  expect(selectThemeMode(lightOnly, "dark")).toEqual({ theme: selectTheme(getEisencodeClassicTheme(), "light"), mode: "light" })
  expect(selectThemeMode(darkOnly, "light")).toEqual({ theme: selectTheme(getEisencodeClassicTheme(), "dark"), mode: "dark" })
})
