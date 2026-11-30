import { Plugin } from "@eisencode/plugin/tui"
import { createMermaidCodeBlockRenderer } from "./markdown.js"
import { resolveEisencodeDiagramPalette } from "./palette.js"

export default Plugin.define({
  id: "eisencode.merman",
  setup(context) {
    context.markdown.registerCodeBlockRenderer(
      "mermaid",
      createMermaidCodeBlockRenderer(context.renderer, () => ({
        colors: resolveEisencodeDiagramPalette(context.theme, context.themeMode),
      })),
    )
  },
})
