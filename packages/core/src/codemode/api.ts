export * as CodeModeApi from "./api.js"

import { makeGlobalNode } from "@eisencode/util/effect/app-node"
import { Context, Effect, Layer } from "effect"

export interface Interface {
  readonly fetch: (request: Request) => Effect.Effect<Response, Error>
}

/** Sends a Code Mode `eisencode://` request to this process's Eisencode API. The server provides the real one. */
export class Service extends Context.Service<Service, Interface>()("@eisencode/CodeModeApi") {}

const failing = (message: string): Interface => ({ fetch: () => Effect.fail(new Error(message)) })

export const unavailable = failing("eisencode:// URLs are unavailable in this environment.")

export const disabled = failing(
  'eisencode:// URLs are off. In a local or dev build, enable them with EISENCODE_FLAGS=eisencode_api or "experimental": { "eisencode_api": true }.',
)

export const node = makeGlobalNode({
  service: Service,
  layer: Layer.succeed(Service, unavailable),
  deps: [],
})

/**
 * The API path and query an `eisencode:///api/...` URL names, with `/api/session/current` naming the calling session.
 * Only that form is accepted: no host (which keeps `eisencode://<host>/` free for reaching another server later) and
 * nothing outside `/api/`.
 */
export function path(raw: string, sessionID: string) {
  const parsed = URL.parse(raw)
  if (!parsed || !raw.startsWith("eisencode:///") || !parsed.pathname.startsWith("/api/"))
    return Effect.fail(
      new TypeError(`Invalid eisencode URI "${raw}": use eisencode:///api/..., for example "eisencode:///api/session".`),
    )
  const pathname = parsed.pathname.replace(/^\/api\/session\/current(?=\/|$)/, `/api/session/${sessionID}`)
  return Effect.succeed(`${pathname}${parsed.search}`)
}
