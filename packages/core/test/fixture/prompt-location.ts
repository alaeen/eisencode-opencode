import type { FileSystem } from "@eisencode/core/filesystem"
import { Bus } from "@eisencode/core/bus"
import { Image } from "@eisencode/core/image"
import { LocationServiceMap } from "@eisencode/core/location-service-map"
import type { LocationServices } from "@eisencode/core/location-services"
import { Plugin } from "@eisencode/core/plugin"
import { PluginHooks } from "@eisencode/core/plugin/hooks"
import { Skill } from "@eisencode/core/skill"
import type { Location } from "@eisencode/schema/location"
import { makeGlobalNode } from "@eisencode/util/effect/app-node"
import { LayerNode } from "@eisencode/util/effect/layer-node"
import { Effect, Layer, LayerMap } from "effect"

// Plain-prompt unit fixtures use virtual directories.
export const promptLocationNode = makeGlobalNode({
  service: LocationServiceMap.Service,
  layer: Layer.effect(
    LocationServiceMap.Service,
    Effect.gen(function* () {
      const bus = yield* Bus.Service
      return yield* LayerMap.make(
        (_ref: Location.Ref) =>
          LayerNode.compile(LayerNode.group([PluginHooks.node, Image.node, Skill.node, Plugin.node]), {
            replacements: [
              Bus.node.replace(Layer.succeed(Bus.Service, bus)),
              Plugin.node.replace(Layer.mock(Plugin.Service, { awaitActivation: Effect.void })),
            ],
          }) as unknown as Layer.Layer<LocationServices, FileSystem.DirectoryNotFoundError>,
      )
    }),
  ),
  deps: [Bus.node],
})
