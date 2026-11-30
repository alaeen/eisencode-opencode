import { describe, expect, test } from "bun:test"
import { normalizeBasePath, stripBasePath, withBasePath } from "./base-path"

describe("normalizeBasePath", () => {
  test("is empty at the root", () => {
    expect(normalizeBasePath(undefined)).toBe("")
    expect(normalizeBasePath("/")).toBe("")
    expect(normalizeBasePath("")).toBe("")
  })

  test("has a leading slash and no trailing slash", () => {
    expect(normalizeBasePath("/eisencode/")).toBe("/eisencode")
    expect(normalizeBasePath("eisencode")).toBe("/eisencode")
    expect(normalizeBasePath("//a/b//")).toBe("/a/b")
  })
})

describe("withBasePath", () => {
  test("leaves paths alone at the root", () => {
    expect(withBasePath("/new-session?x=1", "")).toBe("/new-session?x=1")
  })

  test("prefixes paths with the base", () => {
    expect(withBasePath("/", "/eisencode")).toBe("/eisencode/")
    expect(withBasePath("/server/a/session/b#m", "/eisencode")).toBe("/eisencode/server/a/session/b#m")
  })
})

describe("stripBasePath", () => {
  test("leaves paths alone at the root", () => {
    expect(stripBasePath("/new-session", "")).toBe("/new-session")
  })

  test("removes the base", () => {
    expect(stripBasePath("/eisencode", "/eisencode")).toBe("/")
    expect(stripBasePath("/eisencode/", "/eisencode")).toBe("/")
    expect(stripBasePath("/eisencode?draftId=1", "/eisencode")).toBe("/?draftId=1")
    expect(stripBasePath("/eisencode/new-session#top", "/eisencode")).toBe("/new-session#top")
  })

  test("keeps paths outside the base", () => {
    expect(stripBasePath("/eisencode-other/x", "/eisencode")).toBe("/eisencode-other/x")
    expect(stripBasePath("/elsewhere", "/eisencode")).toBe("/elsewhere")
  })

  test("round-trips with withBasePath", () => {
    for (const path of ["/", "/new-session", "/server/a/session/b?q=1#h"])
      expect(stripBasePath(withBasePath(path, "/eisencode"), "/eisencode")).toBe(path)
  })
})
