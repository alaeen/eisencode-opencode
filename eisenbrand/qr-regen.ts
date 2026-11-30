// Regenerate packages/util/test/fixtures/qr.json with the uqr reference
// encoder (the same package the fixtures were originally generated with),
// after a rebrand renames payload strings ("opencode" -> "eisencode").
// Where a longer payload would bump the QR version, the payload is trimmed
// (one word of a repeat pattern, or one url of a JSON array) so the original
// fixture versions — and the jsQR version-23 exclusion — stay meaningful.
//
// Idempotent on an up-to-date tree: running it again rewrites the same bytes.
//   bun run eisenbrand/qr-regen.ts
import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")

// uqr is a transitive dependency; resolve it wherever bun installed it.
const bunDir = join(root, "node_modules/.bun")
const uqrEntry = readdirSync(bunDir)
  .filter((d) => /^uqr@/.test(d))
  .map((d) => join(bunDir, d, "node_modules", "uqr", "dist", "index.mjs"))[0]
if (!uqrEntry) throw new Error("uqr not found under node_modules/.bun — run bun install first")
const { encode: generate } = await import(uqrEntry)

const path = join(root, "packages/util/test/fixtures/qr.json")
type Fixture = { version: number; text: string; rows: string[] }
const fixtures = JSON.parse(readFileSync(path, "utf8")) as Fixture[]

function rowsOf(qr: { data: boolean[][] }): string[] {
  return qr.data.map((row) => BigInt("0b1" + row.map((b) => (b ? "1" : "0")).join("")).toString(16))
}

function tryGenerate(text: string): { version: number; data: boolean[][] } | undefined {
  try {
    return generate(text, { border: 0 })
  } catch {
    return undefined
  }
}

function shrink(text: string, target: number): string {
  // JSON payloads: drop urls one at a time until the version fits.
  try {
    const data = JSON.parse(text) as { code: string; urls: string[] }
    while (data.urls.length > 1) {
      data.urls.pop()
      const qr = tryGenerate(JSON.stringify(data))
      if (qr && qr.version <= target) return JSON.stringify(data)
    }
    return JSON.stringify(data)
  } catch {
    // Repeat patterns: drop words one at a time until the version fits.
    const words = text.split(" ")
    while (words.length > 1) {
      words.pop()
      const qr = tryGenerate(words.join(" "))
      if (qr && qr.version <= target) return words.join(" ")
    }
    return words.join(" ")
  }
}

const out: Fixture[] = []
for (const f of fixtures) {
  let text = f.text
  let qr = tryGenerate(text)
  if (!qr || qr.version !== f.version) {
    text = shrink(text, f.version)
    qr = tryGenerate(text)
  }
  if (!qr) throw new Error(`fixture cannot be generated: ${text.slice(0, 40)}`)
  if (qr.version !== f.version) throw new Error(`fixture version drifted: want ${f.version}, got ${qr.version} for ${text.slice(0, 40)}`)
  out.push({ version: f.version, text, rows: rowsOf(qr) })
  console.log(`v${f.version} ok (${text.length} chars, ${text === f.text ? "text unchanged" : "text adjusted"})`)
}

writeFileSync(path, JSON.stringify(out, null, 2) + "\n")
console.log(`regenerated ${out.length} fixtures`)
