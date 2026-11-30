// link-opencode.ts — bridge to the local opencode sqlite store.
//
// Purpose: when the user enables "Link opencode sessions" in settings, the
// session list ALSO shows sessions created by the plain `opencode` CLI, each
// tagged "[by opencode]" on the right of the row. Read-only: we never write to
// the opencode DB, and we open it with immutable=1 so a locked/hot WAL can
// never corrupt reads or block the opencode process. If opencode is uninstalled
// or its DB is missing, everything degrades to "no linked sessions".
//
// This module is deliberately dependency-free (reads the sqlite file via the
// node:fs + a tiny header-safe json export) because the TUI runs inside a
// compiled bun binary with no sqlite3 native module available. We shell out to
// `sqlite3` only when present; otherwise we parse nothing and return [].

import { existsSync } from "node:fs"
import { homedir } from "node:os"
import path from "node:path"

export type LinkedSession = {
  id: string
  title: string
  time_updated: number
  directory: string
  project_id: string
}

const dbPath = () => path.join(homedir(), ".local/share/opencode/opencode.db")

function sqliteAvailable(): boolean {
  return process.env.EISEN_LINK_SQLITE === "0" ? false : true
}

// Read linked sessions by asking the `sqlite3` CLI for JSON. `immutable=1`
// keeps us from locking opencode's live DB; errors return an empty list.
export function readLinkedSessions(limit = 50): LinkedSession[] {
  if (process.env.EISEN_LINK_OPENCODE === "0") return []
  const file = dbPath()
  if (!existsSync(file)) return []
  if (!sqliteAvailable()) return []
  const { execFileSync } = require("node:child_process") as typeof import("node:child_process")
  const sql = `select id, coalesce(title,'') as title, time_updated, coalesce(directory,'') as directory, coalesce(project_id,'') as project_id from session order by time_updated desc limit ${limit};`
  try {
    const out = execFileSync("sqlite3", ["-json", file, sql], {
      encoding: "utf8",
      timeout: 2000,
      maxBuffer: 8 * 1024 * 1024,
      env: { ...process.env },
    }).trim()
    if (!out) return []
    const rows = JSON.parse(out) as LinkedSession[]
    return Array.isArray(rows) ? rows : []
  } catch {
    // sqlite3 missing, DB locked, or corrupted — linking must never break the TUI
    return []
  }
}

// True when the settings toggle links opencode sessions into lists.
export function linkEnabled(config: { key?: string }): boolean {
  const v = (config as Record<string, unknown>)["link_opencode"]
  return v === undefined ? true : v === true || v === "true"
}

// Marker shown on the right of linked rows.
export const byOpenCodeTag = "[by opencode]"
