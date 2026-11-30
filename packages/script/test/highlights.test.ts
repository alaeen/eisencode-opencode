import { describe, expect, test } from "bun:test"
import path from "path"
import { parse } from "../src/highlights"

describe("highlights", () => {
  test("parses the latest release notes", async () => {
    const changelog = await Bun.file(path.resolve(import.meta.dir, "../../../CHANGELOG.md")).text()
    const latest = changelog.split(/^## /m)[1]
    const result = parse(latest)

    expect(result.problems).toEqual([])
    expect(result.items.map((item) => item.title)).toEqual([
      "Own Name Everywhere",
      "Eisen Series Built In",
      "Desktop Companion",
      "Release Pipeline Per Platform",
      "Lean Tree",
    ])
    expect(result.items[0].body).toContain("eisencode")
    expect(result.items.some((item) => item.body.includes("github.com") || item.body.includes("(["))).toBe(false)
  })

  test("joins wrapped lines and drops multiple trailing links", () => {
    const result = parse(
      [
        "### Highlights",
        "",
        "- **Faster Search**: Results now stream in as you type,",
        "  even over slow links. ([docs](https://example.com/a), [notes](https://example.com/b))",
        "- **Reopen Closed Tabs**: Right-click the new-session button to bring back a session you closed by mistake.",
        "",
        "### Core",
      ].join("\n"),
    )

    expect(result).toEqual({
      items: [
        {
          title: "Faster Search",
          body: "Results now stream in as you type, even over slow links.",
        },
        { title: "Reopen Closed Tabs", body: "Right-click the new-session button to bring back a session you closed by mistake." },
      ],
      problems: [],
    })
  })

  test("returns nothing without a Highlights section", () => {
    expect(parse("### Core\n\n- Fixed a bug.")).toEqual({ items: [], problems: [] })
  })

  test("reports malformed highlights instead of failing", () => {
    const result = parse("### Highlights\n\n- Plain bullet without a title.\n")
    expect(result.items).toEqual([])
    expect(result.problems).toHaveLength(2)
  })

  test("limits the number and length of highlights", () => {
    const result = parse(
      [
        "### Highlights",
        ...Array.from({ length: 7 }, (_, index) => `- **Item ${index}**: ${"word ".repeat(100)}`),
      ].join("\n"),
    )

    expect(result.items).toHaveLength(5)
    expect(result.items[0].body.length).toBeLessThanOrEqual(300)
    expect(result.items[0].body.endsWith("…")).toBe(true)
    expect(result.problems).toEqual(["Kept the first 5 of 7 highlights"])
  })
})
