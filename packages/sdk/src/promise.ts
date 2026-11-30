export * as PromiseSdk from "./promise"

import { Eisencode, type EisencodeClient } from "@eisencode/client"
import type { Plugin } from "@eisencode/plugin"
import { Session } from "@eisencode/schema/session"
import { Effect, Schema } from "effect"
import { EmbeddedHost } from "./internal/host"

export interface InstanceConfiguration {
  readonly plugins: ReadonlyArray<Plugin.Plugin>
}

export interface InstanceOptions {
  /** Select a sharing key within the Session's current Location. Must not initialize plugins. */
  readonly key: (session: typeof Session.Info.Encoded) => string
  /** Reconstruct configuration on a cache miss, including after a host restart. */
  readonly configure: (key: string) => InstanceConfiguration | Promise<InstanceConfiguration>
}

export interface CreateOptions
  extends Omit<EmbeddedHost.CreateOptions, "plugins" | "workspaceProviders" | "instances"> {
  readonly plugins?: ReadonlyArray<Plugin.Plugin>
  readonly instances?: InstanceOptions
}

export type Interface = Omit<EisencodeClient, "plugin"> & {
  readonly sessions: EisencodeClient["session"]
  readonly events: EisencodeClient["event"]
  readonly plugin: ((plugin: Plugin.Plugin) => Promise<void>) & EisencodeClient["plugin"]
  readonly close: () => Promise<void>
  readonly [Symbol.asyncDispose]: () => Promise<void>
}

export async function createWithHost(
  options: CreateOptions = {},
  embed: EmbeddedHost.EmbedOptions = {},
): Promise<{ readonly sdk: Interface; readonly host: EmbeddedHost.Interface }> {
  const { plugins, instances, ...hostOptions } = options
  const host = await Effect.runPromise(
    EmbeddedHost.create(
      {
        ...hostOptions,
        plugins: await adaptPlugins(plugins),
        instances: instances
          ? {
              key: (session) => instances.key(Schema.encodeSync(Session.Info)(session)),
              configure: (key) =>
                Effect.gen(function* () {
                  const { PluginPromise } = yield* Effect.promise(() => import("@eisencode/core/plugin/promise"))
                  const configuration = yield* Effect.tryPromise(async () => instances.configure(key))
                  return { plugins: configuration.plugins.map(PluginPromise.fromPromise) }
                }),
            }
          : undefined,
      },
      embed,
    ),
  )
  const client = Eisencode.make({ baseUrl: "http://eisencode.local", fetch: host.fetch })
  const register = async (plugin: Plugin.Plugin) => {
    const { PluginPromise } = await import("@eisencode/core/plugin/promise")
    return host.runtime.runPromise(host.plugins.register(PluginPromise.fromPromise(plugin)))
  }
  return {
    host,
    sdk: {
      ...client,
      sessions: client.session,
      events: client.event,
      plugin: Object.assign(register, client.plugin),
      close: host.close,
      [Symbol.asyncDispose]: host.close,
    },
  }
}

export async function create(options: CreateOptions = {}): Promise<Interface> {
  return (await createWithHost(options)).sdk
}

async function adaptPlugins(plugins: ReadonlyArray<Plugin.Plugin> | undefined) {
  if (!plugins?.length) return undefined
  const { PluginPromise } = await import("@eisencode/core/plugin/promise")
  return plugins.map(PluginPromise.fromPromise)
}
