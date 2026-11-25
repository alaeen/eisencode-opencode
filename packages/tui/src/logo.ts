// eisencode wordmark. The same 3x6 pixel font as the site, the CLI and the GUI,
// rendered as terminal half-blocks: EISEN muted, CODE bright.
export const logo = {
  left: ["                  ", "█▀▀ █ █▀▀ █▀▀ █▄ █", "█▄▄ █ █▄▄ █▄▄ █▀▄█", "█▄▄ █ ▄▄█ █▄▄ █ ▀█"],
  right: ["                  ", "█▀▀▀ █▀▀█ █▀▀▄ █▀▀", "█    █  █ █  █ █▄▄", "█▄▄▄ █▄▄█ █▄▄▀ █▄▄"],
}

// The compact mark used when the terminal is too narrow for the wordmark.
export const go = {
  left: ["   ", "   ", "   ", "   "],
  right: ["   ", "█▀▀", "█▄▄", "█▄▄"],
}
