import { Eisencode } from "@eisencode/client"
import { Service } from "@eisencode/client/effect/service"
import { Effect } from "effect"
import { EOL } from "node:os"
import { Commands } from "../commands"
import { Runtime } from "../../framework/runtime"
import { ServerConnection } from "../../services/server-connection"
import { waitForPlugins } from "../../services/plugin-startup"

export default Runtime.handler(
  Commands.commands.models,
  Effect.fn("cli.models")(function* () {
    const server = yield* ServerConnection.resolve()
    const client = Eisencode.make({
      baseUrl: server.endpoint.url,
      headers: Service.headers(server.endpoint),
    })
    yield* waitForPlugins(client, process.cwd())
    const response = yield* Effect.promise(() => client.model.list({ location: { directory: process.cwd() } }))
    const models = response.data
      .map((model) => `${model.providerID}/${model.id}`)
      .toSorted((a, b) => a.localeCompare(b))
    if (models.length === 0) return
    // Write in chunks with callback backpressure. A single ~1 MB write to a
    // pipe can raise EAGAIN on macOS (ENOBUFS) once it exceeds the buffer,
    // which killed `eisencode models` mid-catalog in CI (tee: stdout:
    // Resource temporarily unavailable).
    const lines = models.map((m) => m + EOL)
    yield* Effect.forEach(
      lines,
      (line) =>
        Effect.tryPromise(
          () =>
            new Promise<void>((resolve, reject) =>
              process.stdout.write(line, (error) => (error ? reject(error) : resolve())),
            ),
        ),
      { discard: true },
    )
  }),
)
