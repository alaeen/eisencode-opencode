import { expect, test } from "bun:test"
import { consoleProviderGroup, consoleProviderName } from "./console"

test("groups only providers managed by the active Console workspace", () => {
  const direct = { id: "openai", integrationID: "openai", name: "Direct OpenAI" }

  const group = consoleProviderGroup([
    { id: "eisen", integrationID: "eisen", name: "Eisencode / eisen" },
    { id: "console-openai", integrationID: "eisen", name: "Eisencode / OpenAI" },
    { id: "console-google", integrationID: "eisen", name: "Eisencode / Google" },
    direct,
  ])

  expect(group).toBeDefined()

  if (!group) throw new Error("Expected Console provider group")
  expect(group.workspace).toBe("Eisencode")
  expect(group.providers.map((provider) => provider.id)).toEqual(["eisen", "console-openai", "console-google"])
  expect(consoleProviderName(group, group.providers[1].name)).toBe("OpenAI")
  expect(group.providers).not.toContain(direct)
})
