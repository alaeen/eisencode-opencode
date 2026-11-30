import { Wordmark } from "@eisencode/ui/wordmark"

// The About page shows the house wordmark. The upstream animated "eisencode"
// letter shim is gone with the brand it spelled.
export function AnimatedWordmark(_props: { active: boolean }) {
  return <Wordmark class="settings-about-wordmark" fade={false} />
}
