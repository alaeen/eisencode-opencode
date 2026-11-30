import path from "node:path"
import { EISENCODE_CHANNEL } from "./version"

export function databasePath(data: string) {
  const filename =
    process.env.EISENCODE_DB ??
    (["latest", "dev", "beta", "next", "prod"].includes(EISENCODE_CHANNEL) ||
    process.env.EISENCODE_DISABLE_CHANNEL_DB === "1" ||
    process.env.EISENCODE_DISABLE_CHANNEL_DB === "true"
      ? "eisencode.db"
      : `eisencode-${EISENCODE_CHANNEL.replace(/[^a-zA-Z0-9._-]/g, "-")}.db`)
  return filename === ":memory:" ? filename : path.resolve(data, filename)
}
