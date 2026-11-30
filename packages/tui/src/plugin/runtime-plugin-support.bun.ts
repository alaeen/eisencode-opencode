import { ensurePluginRuntime, provides } from "@eisencode/plugin/runtime"
import { Plugin, PluginContextProvider, usePlugin } from "@eisencode/plugin/tui"
import { ensureRuntimePluginSupport } from "@opentui/solid/runtime-plugin-support/configure"

ensurePluginRuntime()
ensureRuntimePluginSupport({
  additional: {
    "@eisencode/plugin/tui": { Plugin, PluginContextProvider, usePlugin },
  },
  preserve: provides,
})
