export const available = true

export async function resolveBinary() {
  return process.env.EISENCODE_PTY_BIN || "eisencode-pty"
}
