import type { ElectronNative } from "../preload/types"

declare global {
  interface ImportMetaEnv {
    readonly EISENCODE_TEST_ONBOARDING: boolean
  }

  interface Window {
    electron: ElectronNative
  }
}
