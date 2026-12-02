export * as Provider from "./provider.js"

import { Context, Effect, Layer, Option, Schema, Stream, Struct } from "effect"
import { Provider } from "@eisencode/schema/provider"
import { Model } from "@eisencode/schema/model"
import { makeLocationNode } from "@eisencode/util/effect/app-node"
import { HttpTimeout, type ProviderPackage } from "@eisencode/ai/effect"
import { Npm } from "@eisencode/util/npm"
import type { DeepMutable } from "./schema.js"
import { importModule, resolveModule } from "@eisencode/util/runtime-import"
import { Bus } from "./bus.js"
import { Integration } from "./integration.js"
import { State } from "./state.js"
import { IntegrationConnection } from "./integration/connection.js"
import { Credential } from "@eisencode/schema/credential"
import { Location } from "./location.js"
import { freeze } from "immer"
import { AISDKNative } from "./aisdk-native.js"

export { AISDK_PREFIX, aisdk, isAISDK, mergeHeaders, mergeOverlay, packageName } from "./aisdk-native.js"

export const ID = Provider.ID
export type ID = typeof ID.Type

export class LoadError extends Schema.TaggedError<LoadError>()("Provider.LoadError", {
  package: Schema.String,
  cause: Schema.Defect(),
}) {}

const packages = new Map<string, Promise<unknown>>()
const builtins = new Map<string, () => Promise<unknown>>([
  ["@eisencode/ai/providers/alibaba", () => import("@eisencode/ai/providers/alibaba")],
  ["@eisencode/ai/providers/alibaba/chat", () => import("@eisencode/ai/providers/alibaba/chat")],
  ["@eisencode/ai/providers/alibaba/messages", () => import("@eisencode/ai/providers/alibaba/messages")],
  ["@eisencode/ai/providers/alibaba/responses", () => import("@eisencode/ai/providers/alibaba/responses")],
  ["@eisencode/ai/providers/alibaba/images", () => import("@eisencode/ai/providers/alibaba/images")],
  ["@eisencode/ai/providers/alibaba/embeddings", () => import("@eisencode/ai/providers/alibaba/embeddings")],
  ["@eisencode/ai/providers/amazon-bedrock", () => import("@eisencode/ai/providers/amazon-bedrock")],
  ["@eisencode/ai/providers/amazon-bedrock/mantle", () => import("@eisencode/ai/providers/amazon-bedrock/mantle")],
  [
    "@eisencode/ai/providers/amazon-bedrock/mantle/chat",
    () => import("@eisencode/ai/providers/amazon-bedrock/mantle/chat"),
  ],
  [
    "@eisencode/ai/providers/amazon-bedrock/mantle/messages",
    () => import("@eisencode/ai/providers/amazon-bedrock/mantle/messages"),
  ],
  [
    "@eisencode/ai/providers/amazon-bedrock/mantle/responses",
    () => import("@eisencode/ai/providers/amazon-bedrock/mantle/responses"),
  ],
  ["@eisencode/ai/providers/anthropic", () => import("@eisencode/ai/providers/anthropic")],
  ["@eisencode/ai/providers/anthropic-compatible", () => import("@eisencode/ai/providers/anthropic-compatible")],
  ["@eisencode/ai/providers/azure", () => import("@eisencode/ai/providers/azure")],
  ["@eisencode/ai/providers/azure/chat", () => import("@eisencode/ai/providers/azure/chat")],
  ["@eisencode/ai/providers/azure/responses", () => import("@eisencode/ai/providers/azure/responses")],
  ["@eisencode/ai/providers/azure/images", () => import("@eisencode/ai/providers/azure/images")],
  ["@eisencode/ai/providers/azure/embeddings", () => import("@eisencode/ai/providers/azure/embeddings")],
  ["@eisencode/ai/providers/azure/messages", () => import("@eisencode/ai/providers/azure/messages")],
  ["@eisencode/ai/providers/baseten", () => import("@eisencode/ai/providers/baseten")],
  ["@eisencode/ai/providers/baseten/decisions", () => import("@eisencode/ai/providers/baseten/decisions")],
  ["@eisencode/ai/providers/byteplus/videos", () => import("@eisencode/ai/providers/byteplus/videos")],
  ["@eisencode/ai/providers/cerebras", () => import("@eisencode/ai/providers/cerebras")],
  ["@eisencode/ai/providers/cloudflare-ai-gateway", () => import("@eisencode/ai/providers/cloudflare-ai-gateway")],
  [
    "@eisencode/ai/providers/cloudflare-ai-gateway/decisions",
    () => import("@eisencode/ai/providers/cloudflare-ai-gateway/decisions"),
  ],
  ["@eisencode/ai/providers/cloudflare-workers-ai", () => import("@eisencode/ai/providers/cloudflare-workers-ai")],
  [
    "@eisencode/ai/providers/cloudflare-workers-ai/decisions",
    () => import("@eisencode/ai/providers/cloudflare-workers-ai/decisions"),
  ],
  [
    "@eisencode/ai/providers/cloudflare-workers-ai/images",
    () => import("@eisencode/ai/providers/cloudflare-workers-ai/images"),
  ],
  ["@eisencode/ai/providers/cohere", () => import("@eisencode/ai/providers/cohere")],
  ["@eisencode/ai/providers/cohere/chat", () => import("@eisencode/ai/providers/cohere/chat")],
  ["@eisencode/ai/providers/cohere/embeddings", () => import("@eisencode/ai/providers/cohere/embeddings")],
  ["@eisencode/ai/providers/deepinfra", () => import("@eisencode/ai/providers/deepinfra")],
  ["@eisencode/ai/providers/deepinfra/embeddings", () => import("@eisencode/ai/providers/deepinfra/embeddings")],
  ["@eisencode/ai/providers/deepseek", () => import("@eisencode/ai/providers/deepseek")],
  ["@eisencode/ai/providers/eisen", () => import("@eisencode/ai/providers/eisen")],
  ["@eisencode/ai/providers/digitalocean", () => import("@eisencode/ai/providers/digitalocean")],
  ["@eisencode/ai/providers/digitalocean/decisions", () => import("@eisencode/ai/providers/digitalocean/decisions")],
  ["@eisencode/ai/providers/digitalocean/embeddings", () => import("@eisencode/ai/providers/digitalocean/embeddings")],
  ["@eisencode/ai/providers/digitalocean/images", () => import("@eisencode/ai/providers/digitalocean/images")],
  ["@eisencode/ai/providers/digitalocean/responses", () => import("@eisencode/ai/providers/digitalocean/responses")],
  ["@eisencode/ai/providers/fireworks", () => import("@eisencode/ai/providers/fireworks")],
  ["@eisencode/ai/providers/fireworks/embeddings", () => import("@eisencode/ai/providers/fireworks/embeddings")],
  ["@eisencode/ai/providers/google", () => import("@eisencode/ai/providers/google")],
  ["@eisencode/ai/providers/google/decisions", () => import("@eisencode/ai/providers/google/decisions")],
  ["@eisencode/ai/providers/google/interactions", () => import("@eisencode/ai/providers/google/interactions")],
  ["@eisencode/ai/providers/google/embeddings", () => import("@eisencode/ai/providers/google/embeddings")],
  ["@eisencode/ai/providers/google/images", () => import("@eisencode/ai/providers/google/images")],
  ["@eisencode/ai/providers/google/videos", () => import("@eisencode/ai/providers/google/videos")],
  ["@eisencode/ai/providers/google-vertex", () => import("@eisencode/ai/providers/google-vertex")],
  ["@eisencode/ai/providers/google-vertex/chat", () => import("@eisencode/ai/providers/google-vertex/chat")],
  ["@eisencode/ai/providers/google-vertex/gemini", () => import("@eisencode/ai/providers/google-vertex/gemini")],
  [
    "@eisencode/ai/providers/google-vertex/interactions",
    () => import("@eisencode/ai/providers/google-vertex/interactions"),
  ],
  ["@eisencode/ai/providers/google-vertex/messages", () => import("@eisencode/ai/providers/google-vertex/messages")],
  ["@eisencode/ai/providers/google-vertex/mistral", () => import("@eisencode/ai/providers/google-vertex/mistral")],
  ["@eisencode/ai/providers/google-vertex/responses", () => import("@eisencode/ai/providers/google-vertex/responses")],
  ["@eisencode/ai/providers/google-vertex/embeddings", () => import("@eisencode/ai/providers/google-vertex/embeddings")],
  ["@eisencode/ai/providers/google-vertex/images", () => import("@eisencode/ai/providers/google-vertex/images")],
  ["@eisencode/ai/providers/google-vertex-messages", () => import("@eisencode/ai/providers/google-vertex-messages")],
  ["@eisencode/ai/providers/groq", () => import("@eisencode/ai/providers/groq")],
  ["@eisencode/ai/providers/meta", () => import("@eisencode/ai/providers/meta")],
  ["@eisencode/ai/providers/meta/chat", () => import("@eisencode/ai/providers/meta/chat")],
  ["@eisencode/ai/providers/meta/images", () => import("@eisencode/ai/providers/meta/images")],
  ["@eisencode/ai/providers/meta/messages", () => import("@eisencode/ai/providers/meta/messages")],
  ["@eisencode/ai/providers/meta/responses", () => import("@eisencode/ai/providers/meta/responses")],
  ["@eisencode/ai/providers/minimax", () => import("@eisencode/ai/providers/minimax")],
  ["@eisencode/ai/providers/minimax/chat", () => import("@eisencode/ai/providers/minimax/chat")],
  ["@eisencode/ai/providers/minimax/images", () => import("@eisencode/ai/providers/minimax/images")],
  ["@eisencode/ai/providers/minimax/messages", () => import("@eisencode/ai/providers/minimax/messages")],
  ["@eisencode/ai/providers/minimax/responses", () => import("@eisencode/ai/providers/minimax/responses")],
  ["@eisencode/ai/providers/minimax/videos", () => import("@eisencode/ai/providers/minimax/videos")],
  ["@eisencode/ai/providers/mistral", () => import("@eisencode/ai/providers/mistral")],
  ["@eisencode/ai/providers/moonshot", () => import("@eisencode/ai/providers/moonshot")],
  ["@eisencode/ai/providers/moonshot/chat", () => import("@eisencode/ai/providers/moonshot/chat")],
  ["@eisencode/ai/providers/moonshot/messages", () => import("@eisencode/ai/providers/moonshot/messages")],
  ["@eisencode/ai/providers/moonshot/responses", () => import("@eisencode/ai/providers/moonshot/responses")],
  ["@eisencode/ai/providers/openai", () => import("@eisencode/ai/providers/openai")],
  ["@eisencode/ai/providers/openai/chat", () => import("@eisencode/ai/providers/openai/chat")],
  ["@eisencode/ai/providers/openai/responses", () => import("@eisencode/ai/providers/openai/responses")],
  ["@eisencode/ai/providers/openai/images", () => import("@eisencode/ai/providers/openai/images")],
  ["@eisencode/ai/providers/openai/embeddings", () => import("@eisencode/ai/providers/openai/embeddings")],
  ["@eisencode/ai/providers/openai-compatible", () => import("@eisencode/ai/providers/openai-compatible")],
  [
    "@eisencode/ai/providers/openai-compatible/responses",
    () => import("@eisencode/ai/providers/openai-compatible/responses"),
  ],
  ["@eisencode/ai/providers/openai-compatible/images", () => import("@eisencode/ai/providers/openai-compatible/images")],
  [
    "@eisencode/ai/providers/openai-compatible/decisions",
    () => import("@eisencode/ai/providers/openai-compatible/decisions"),
  ],
  [
    "@eisencode/ai/providers/openai-compatible/embeddings",
    () => import("@eisencode/ai/providers/openai-compatible/embeddings"),
  ],
  [
    "@eisencode/ai/providers/openai-compatible-responses",
    () => import("@eisencode/ai/providers/openai-compatible-responses"),
  ],
  ["@eisencode/ai/providers/eisencode/decisions", () => import("@eisencode/ai/providers/eisencode/decisions")],
  ["@eisencode/ai/providers/openrouter", () => import("@eisencode/ai/providers/openrouter")],
  ["@eisencode/ai/providers/openrouter/decisions", () => import("@eisencode/ai/providers/openrouter/decisions")],
  ["@eisencode/ai/providers/openrouter/embeddings", () => import("@eisencode/ai/providers/openrouter/embeddings")],
  ["@eisencode/ai/providers/openrouter/images", () => import("@eisencode/ai/providers/openrouter/images")],
  ["@eisencode/ai/providers/openrouter/videos", () => import("@eisencode/ai/providers/openrouter/videos")],
  ["@eisencode/ai/providers/openrouter/responses", () => import("@eisencode/ai/providers/openrouter/responses")],
  ["@eisencode/ai/providers/togetherai", () => import("@eisencode/ai/providers/togetherai")],
  ["@eisencode/ai/providers/typesafe-ai/decisions", () => import("@eisencode/ai/providers/typesafe-ai/decisions")],
  ["@eisencode/ai/providers/venice", () => import("@eisencode/ai/providers/venice")],
  ["@eisencode/ai/providers/venice/responses", () => import("@eisencode/ai/providers/venice/responses")],
  ["@eisencode/ai/providers/volcengine/videos", () => import("@eisencode/ai/providers/volcengine/videos")],
  ["@eisencode/ai/providers/vercel-ai-gateway", () => import("@eisencode/ai/providers/vercel-ai-gateway")],
  ["@eisencode/ai/providers/vercel-ai-gateway/chat", () => import("@eisencode/ai/providers/vercel-ai-gateway/chat")],
  [
    "@eisencode/ai/providers/vercel-ai-gateway/messages",
    () => import("@eisencode/ai/providers/vercel-ai-gateway/messages"),
  ],
  [
    "@eisencode/ai/providers/vercel-ai-gateway/responses",
    () => import("@eisencode/ai/providers/vercel-ai-gateway/responses"),
  ],
  [
    "@eisencode/ai/providers/vercel-ai-gateway/decisions",
    () => import("@eisencode/ai/providers/vercel-ai-gateway/decisions"),
  ],
  ["@eisencode/ai/providers/vercel-ai-gateway/images", () => import("@eisencode/ai/providers/vercel-ai-gateway/images")],
  [
    "@eisencode/ai/providers/vercel-ai-gateway/embeddings",
    () => import("@eisencode/ai/providers/vercel-ai-gateway/embeddings"),
  ],
  ["@eisencode/ai/providers/xai", () => import("@eisencode/ai/providers/xai")],
  ["@eisencode/ai/providers/xai/images", () => import("@eisencode/ai/providers/xai/images")],
  ["@eisencode/ai/providers/xai/videos", () => import("@eisencode/ai/providers/xai/videos")],
  ["@eisencode/ai/providers/zai", () => import("@eisencode/ai/providers/zai")],
  ["@eisencode/ai/providers/zai/chat", () => import("@eisencode/ai/providers/zai/chat")],
  ["@eisencode/ai/providers/zai/images", () => import("@eisencode/ai/providers/zai/images")],
  ["@eisencode/ai/providers/zai-coding-plan", () => import("@eisencode/ai/providers/zai-coding-plan")],
  ["@eisencode/ai/providers/zai-coding-plan/chat", () => import("@eisencode/ai/providers/zai-coding-plan/chat")],
  ["@eisencode/ai/providers/zai-coding-plan/messages", () => import("@eisencode/ai/providers/zai-coding-plan/messages")],
  [
    "@eisencode/ai/providers/zai-coding-plan/responses",
    () => import("@eisencode/ai/providers/zai-coding-plan/responses"),
  ],
])

/** Native `@eisencode/ai/providers/*` entrypoints bundled with Core and loadable by name from config. */
export const builtinPackages: ReadonlySet<string> = new Set(builtins.keys())

export const loadPackage = Effect.fn("Provider.loadPackage")(function* (input: string, npm?: Npm.Interface) {
  const specifier = AISDKNative.packageName(input)
  const builtin = builtins.get(specifier)
  if (builtin) return yield* importPackage(specifier, specifier, builtin)
  const resolved = yield* Effect.sync(() => {
    if (specifier.startsWith("file://") || specifier.startsWith("@eisencode/ai/")) return specifier
    try {
      return import.meta.resolve(specifier)
    } catch {
      return undefined
    }
  })
  if (resolved) return yield* importPackage(specifier, resolved)
  if (!npm) {
    return yield* new LoadError({
      package: specifier,
      cause: new Error(`Provider package ${specifier} is not installed`),
    })
  }
  const parts = specifier.split("/")
  const root = specifier.startsWith("@") ? parts.slice(0, 2).join("/") : (parts[0] ?? specifier)
  const installed = yield* npm.add(root).pipe(Effect.mapError((cause) => new LoadError({ package: specifier, cause })))
  const entrypoint = yield* Effect.try({
    try: () => resolveModule(specifier, installed.directory),
    catch: (cause) => new LoadError({ package: specifier, cause }),
  })
  return yield* importPackage(specifier, entrypoint)
})

const settingsKeys = Struct.keys(Provider.Settings.schema.fields)
const providerOnlyKeys = settingsKeys.filter((key) => !(key in Model.Settings.schema.fields))

/** The provider options: every settings key Eisencode doesn't read itself. */
export function nativeSettings(settings: Settings) {
  return Struct.omit(settings, settingsKeys)
}

/** Settings a model inherits from its provider. */
export function modelSettings(settings: Settings | undefined) {
  return settings && Struct.omit(settings, providerOnlyKeys)
}

const decodeTimeout = Schema.decodeUnknownOption(HttpTimeout)

/** Applied to `headerTimeout` when provider settings leave it unset or invalid. */
export const DEFAULT_TIMEOUT_MS = 300_000

/**
 * Applied to `chunkTimeout` when provider settings leave it unset or invalid. Some providers, such as DeepSeek, have
 * specifically asked clients to allow at least 15 minutes, because their models can stream nothing for minutes while
 * they reason.
 */
export const DEFAULT_CHUNK_TIMEOUT_MS = 900_000

/** One timeout setting without a default; invalid values are dropped. */
export function timeout(value: unknown) {
  return Option.getOrUndefined(decodeTimeout(value))
}

/** Request timeouts from provider settings, resolved for every route. `timeout` has no default. */
export function timeouts(settings: Readonly<Record<string, unknown>>) {
  return {
    timeout: timeout(settings.timeout),
    headerTimeout: timeout(settings.headerTimeout) ?? DEFAULT_TIMEOUT_MS,
    chunkTimeout: timeout(settings.chunkTimeout) ?? DEFAULT_CHUNK_TIMEOUT_MS,
  }
}

const decodeEncoding = Schema.decodeUnknownOption(Provider.Encoding)

/** Request body encoding from provider or model settings; invalid values are dropped. */
export function encoding(settings: Readonly<Record<string, unknown>>) {
  return Option.getOrUndefined(decodeEncoding(settings.encoding))
}

const decodeTls = Schema.decodeUnknownOption(Provider.Tls)

/** Client certificate from provider settings. An empty `cert` or `key`, such as a missing `{file:}`, leaves it unset. */
export function tls(settings: Readonly<Record<string, unknown>>) {
  const value = Option.getOrUndefined(decodeTls(settings.tls))
  return value?.cert && value.key ? value : undefined
}

export const Request = Provider.Request
export type Request = Provider.Request

export const Compaction = Provider.Compaction
export type Compaction = Provider.Compaction

export const Cache = Provider.Cache
export type Cache = Provider.Cache

export const Transport = Provider.Transport
export type Transport = Provider.Transport

export const Settings = Provider.Settings
export type Settings = Provider.Settings

export const Info = Provider.Info
export type Info = Provider.Info

export type MutableInfo = DeepMutable<Info>

export { Event } from "@eisencode/schema/provider"

/** Provider metadata owns its drafts; model definitions remain immutable inputs. */
export type Definition = {
  readonly provider: Info
  readonly models: ReadonlyMap<Model.ID, Model.Info>
  readonly sourceConnection?: IntegrationConnection.Info
}

export interface Editor {
  readonly list: () => readonly Definition[]
  readonly get: (providerID: ID) => Definition | undefined
  readonly add: (definition: {
    readonly info: Info
    readonly models: readonly Model.Info[]
    readonly sourceConnection?: IntegrationConnection.Info
  }) => void
  readonly update: (providerID: ID, update: (provider: MutableInfo) => void) => void
  readonly remove: (providerID: ID) => void
  readonly models: {
    readonly set: (providerID: ID, models: readonly Model.Info[]) => void
    readonly update: (providerID: ID, modelID: Model.ID, update: (model: DeepMutable<Model.Info>) => void) => void
    readonly remove: (providerID: ID, modelID: Model.ID) => void
  }
}

export interface Snapshot {
  readonly records: ReadonlyMap<ID, Definition>
  readonly available: readonly Definition[]
  readonly providers: readonly Info[]
}

export interface Interface extends State.Transformable<Editor> {
  readonly get: (providerID: ID) => Effect.Effect<Info | undefined>
  readonly all: () => Effect.Effect<readonly Info[]>
  readonly available: () => Effect.Effect<readonly Info[]>
  /** Internal definition/access snapshot; raw model inventories never cross the HTTP API. */
  readonly snapshot: () => Effect.Effect<Snapshot>
}

export class Service extends Context.Service<Service, Interface>()("@eisencode/Provider") {}

// Every location references the same index for a shared immutable definition array.
const definitions = new WeakMap<readonly Model.Info[], Map<ID, ReadonlyMap<Model.ID, Model.Info>>>()
function index(providerID: ID, models: readonly Model.Info[]) {
  const indexes = definitions.get(models) ?? new Map<ID, ReadonlyMap<Model.ID, Model.Info>>()
  const cached = indexes.get(providerID)
  if (cached) return cached
  // Model shares these definitions without copying, so a foreign definition takes this provider's identity here.
  const result = freeze(
    new Map(models.map((model) => [model.id, model.providerID === providerID ? model : { ...model, providerID }])),
    true,
  )
  indexes.set(providerID, result)
  definitions.set(models, indexes)
  return result
}

const layer = Layer.effect(
  Service,
  Effect.gen(function* () {
    const bus = yield* Bus.Service
    const integrations = yield* Integration.Service
    const location = yield* Location.Service
    const state = State.create<
      Map<
        ID,
        {
          provider: MutableInfo
          models: ReadonlyMap<Model.ID, Model.Info>
          sourceConnection?: IntegrationConnection.Info
        }
      >,
      Editor
    >({
      name: "provider",
      initial: () => new Map(),
      editor: (records) => {
        const maps = new WeakSet<ReadonlyMap<Model.ID, Model.Info>>()
        const models = new WeakSet<Model.Info>()
        const entry = (id: ID) => {
          const current = records.get(id)
          if (current) return current
          const added = { provider: Info.empty(id) as MutableInfo, models: new Map<Model.ID, Model.Info>() }
          records.set(id, added)
          maps.add(added.models)
          return added
        }
        const writable = (id: ID) => {
          const record = entry(id)
          if (maps.has(record.models)) return record.models as Map<Model.ID, Model.Info>
          const owned = new Map(record.models)
          record.models = owned
          maps.add(owned)
          return owned
        }
        return {
          list: () => Array.from(records.values()),
          get: (id) => records.get(id),
          add: (definition) => {
            records.set(definition.info.id, {
              provider: structuredClone(definition.info) as MutableInfo,
              models: index(definition.info.id, definition.models),
              sourceConnection: definition.sourceConnection,
            })
          },
          update: (id, update) => {
            const record = entry(id)
            update(record.provider)
            record.provider.id = id
            AISDKNative.rewrite(record.provider, {
              builtins: builtinPackages,
              specifier: record.provider.package,
              providerID: id,
              canonical: record.provider.canonical,
            })
          },
          remove: (id) => {
            records.delete(id)
          },
          models: {
            set: (id, values) => {
              entry(id).models = index(id, values)
            },
            update: (providerID, modelID, update) => {
              const record = entry(providerID)
              const target = writable(providerID)
              const current = target.get(modelID)
              const model = // An earlier add/set can publish and freeze an owned model within this fold.
                (
                  current && models.has(current) && !Object.isFrozen(current)
                    ? current
                    : current
                      ? structuredClone(current)
                      : Model.Info.default(providerID, modelID)
                ) as DeepMutable<Model.Info>
              update(model)
              model.id = modelID
              model.providerID = providerID
              AISDKNative.rewrite(model, {
                builtins: builtinPackages,
                specifier: model.package ?? record.provider.package,
                providerID,
                canonical: model.canonical ?? record.provider.canonical,
                modelID: model.modelID ?? modelID,
              })
              models.add(model)
              target.set(modelID, model)
            },
            remove: (providerID, modelID) => {
              if (!records.has(providerID)) return
              writable(providerID).delete(modelID)
            },
          },
        }
      },
      notify: () => notify,
    })
    // Registrations may outlive a borrowed service layer; their later disposal must
    // not query dependencies that have already closed.
    yield* Effect.addFinalizer(() => State.shutdown(state.reload()))
    let cached: { records: Snapshot["records"]; value: Snapshot } | undefined
    const snapshot = Effect.fn("Provider.snapshot")(function* () {
      while (true) {
        const revision = integrations.revision()
        const records = state.get()
        // Connection presence decides availability; resolving OAuth tokens belongs to execution.
        const connections = yield* integrations.list()
        // Either fold can disable a plugin that also contributed to the other domain.
        if (revision !== integrations.revision() || records !== state.get()) continue
        const byID = new Map(connections.map((integration) => [integration.id, integration]))
        const available = Array.from(records.values()).filter((record) => {
          if (record.provider.activation === "disabled") return false
          // eisencode: the house provider is always offered. Its availability must never
          // depend on credential projection state, or the model list collapses.
          if (record.provider.id === Provider.ID.eisen) return true
          const integration = byID.get(record.provider.integrationID ?? Integration.ID.make(record.provider.id))
          // Never combine the previous account's discovered endpoints/models with a new connection.
          if (
            record.sourceConnection &&
            IntegrationConnection.key(record.sourceConnection) !==
              IntegrationConnection.key(integration?.connections[0])
          )
            return false
          if (record.provider.activation === "enabled") return true
          if (integration?.connections.length) return true
          // eisencode: list every catalog provider, connected or not, so the model picker can
          // offer all of models.dev and prompt for a key on first use. Execution still checks
          // credentials; availability here only shapes what clients can select and configure.
          return true
        })
        // A credential change that leaves the same definitions available is not a catalog change.
        if (
          cached?.records === records &&
          cached.value.available.length === available.length &&
          cached.value.available.every((record, index) => record === available[index])
        )
          return cached.value
        const value = freeze({ records, available, providers: available.map((record) => record.provider) }, true)
        cached = { records, value }
        return value
      }
    })
    let published: Snapshot | undefined
    const notify: Effect.Effect<void> = Effect.gen(function* () {
      const value = yield* snapshot()
      if (value === published) return
      published = value
      yield* bus.publish(
        Provider.Event.Updated,
        {},
        {
          location: { directory: location.directory, workspaceID: location.workspaceID },
        },
      )
    })
    yield* bus.subscribe([Integration.Event.Updated, Credential.Event.Switched]).pipe(
      Stream.runForEach(() => notify),
      Effect.forkScoped({ startImmediately: true }),
    )
    return Service.of({
      transform: state.transform,
      reload: state.reload,
      get: Effect.fn("Provider.get")((id) => Effect.sync(() => freeze(state.get().get(id)?.provider, true))),
      all: Effect.fn("Provider.all")(() =>
        Effect.sync(() => Array.from(state.get().values(), (record) => freeze(record.provider, true))),
      ),
      available: Effect.fn("Provider.available")(() => snapshot().pipe(Effect.map((value) => value.providers))),
      snapshot,
    })
  }),
)

export const node = makeLocationNode({ service: Service, layer, deps: [Bus.node, Integration.node, Location.node] })

const importPackage = Effect.fn("Provider.importPackage")(function* (
  specifier: string,
  entrypoint: string,
  load = () => importModule(entrypoint),
) {
  const module = yield* Effect.tryPromise({
    try: () => {
      const existing = packages.get(entrypoint)
      if (existing) return existing
      const loaded = load()
      packages.set(entrypoint, loaded)
      return loaded
    },
    catch: (cause) => new LoadError({ package: specifier, cause }),
  })
  if (typeof module !== "object" || module === null || typeof (module as { model?: unknown }).model !== "function") {
    return yield* new LoadError({
      package: specifier,
      cause: new Error(`Provider package ${specifier} does not export model(modelID, settings)`),
    })
  }
  return module as ProviderPackage.Definition
})
