import { Plugin } from "@eisencode/plugin/tui"

// A dialog that throws while rendering (eisen0xx/eisencode-eisencode#61101).
export default Plugin.define({
  id: "fixture.dialog-throw",
  setup(context) {
    context.ui.dialog.show(() => {
      throw new Error("dialog exploded")
    })
  },
})
