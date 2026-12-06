import { Agent } from "@eisencode/core/agent"
import { App } from "@eisencode/core/app"
import { Artifact } from "@eisencode/core/artifact"
import { BlobStore } from "@eisencode/core/blob-store"
import { AISDK } from "@eisencode/core/aisdk"
import { Automation } from "@eisencode/core/automation"
import { Command } from "@eisencode/core/command"
import { Config } from "@eisencode/core/config"
import { Credential } from "@eisencode/core/credential"
import { Database } from "@eisencode/core/database/database"
import { Environment } from "@eisencode/core/environment/index"
import { FileAccess } from "@eisencode/core/file-access"
import { Flag } from "@eisencode/core/flag"
import { LayerNodePlatform } from "@eisencode/util/effect/app-node-platform"
import { AppProcess } from "@eisencode/util/process"
import { LayerNode } from "@eisencode/util/effect/layer-node"
import { Bus } from "@eisencode/core/bus"
import { FileSystem } from "@eisencode/core/filesystem"
import { FSUtil } from "@eisencode/util/fs-util"
import { Global } from "@eisencode/util/global"
import { Form } from "@eisencode/core/form"
import { Generate } from "@eisencode/core/generate"
import { InstructionDiscovery } from "@eisencode/core/instruction-discovery"
import { Integration } from "@eisencode/core/integration"
import { Job } from "@eisencode/core/job"
import { KV } from "@eisencode/core/kv"
import { Location } from "@eisencode/core/location"
import { Mcp } from "@eisencode/core/mcp/index"
import { Model } from "@eisencode/core/model"
import { ModelsDev } from "@eisencode/core/models-dev"
import { Npm } from "@eisencode/util/npm"
import { Plugin } from "@eisencode/core/plugin"
import { PluginHooks } from "@eisencode/core/plugin/hooks"
import { Provider } from "@eisencode/core/provider"
import { Session } from "@eisencode/core/session"
import { SharedCache } from "@eisencode/core/shared-cache"
import { InstructionEntry } from "@eisencode/core/session/instruction-entry"
import { PersistentPty } from "@eisencode/core/persistent-pty"
import { LocationServiceMap } from "@eisencode/core/location-service-map"
import { AppNodeBuilder } from "@eisencode/core/effect/app-node-builder"
import { Permission } from "@eisencode/core/permission"
import { Reference } from "@eisencode/core/reference"
import { Rpc } from "@eisencode/core/rpc"
import { Skill } from "@eisencode/core/skill"
import { SkillDiscovery } from "@eisencode/core/skill/discovery"
import { Watcher } from "@eisencode/core/filesystem/watcher"
import { Tool } from "@eisencode/core/tool"
import { Vcs } from "@eisencode/core/vcs"
import { VideoGeneration } from "@eisencode/core/video-generation"
import { WebSearch } from "@eisencode/core/websearch"
import { Worktree } from "@eisencode/core/worktree"
import { WorktreeStrategies } from "@eisencode/core/worktree/strategies"
import { Effect, Layer } from "effect"
import { tempLocationLayer } from "../fixture/location"
import { emptyMcpLayer } from "../fixture/mcp"
import { offlineModels } from "../fixture/models"

const npmLayer = Layer.succeed(
  Npm.Service,
  Npm.Service.of({
    add: (name) => Effect.succeed({ directory: "", name }),
    resolve: (name) => Effect.succeed({ directory: "", name }),
    check: () => Effect.succeed(false),
    update: (name) => Effect.succeed({ directory: "", name }),
    follows: () => Effect.succeed(false),
    reject: () => Effect.succeed(false),
    which: () => Effect.undefined,
  }),
)

const generateLayer = Layer.succeed(
  Generate.Service,
  Generate.Service.of({
    text: () => Effect.succeed(""),
    image: () => Effect.die("unused"),
    decisions: () => Effect.die("unused"),
    video: {
      start: () => Effect.die("unused"),
      status: () => Effect.die("unused"),
      result: () => Effect.die("unused"),
      cancel: () => Effect.die("unused"),
    },
  }),
)

const configLayer = Config.testLayer()

const permissionLayer = Layer.succeed(
  Permission.Service,
  Permission.Service.of({
    close: Effect.void,
    ask: (input) => Effect.succeed({ id: input.id ?? Permission.ID.create(), effect: "ask" }),
    assert: () => Effect.void,
    assertNotDenied: () => Effect.void,
    allows: () => Effect.succeed(false),
    reply: () => Effect.void,
    get: () => Effect.succeed(undefined),
    forSession: () => Effect.succeed([]),
    list: () => Effect.succeed([]),
    nested: () => Effect.void,
  }),
)

export const makePluginTestLayer = (
  permission = permissionLayer,
  generate = generateLayer,
  replacements: LayerNode.Replacements = [],
) =>
  AppNodeBuilder.build(
    LayerNode.group([
      App.node,
      AppProcess.node,
      FileSystem.node,
      FSUtil.node,
      Location.node,
      Npm.node,
      Credential.node,
      Config.node,
      Flag.node,
      Database.node,
      Environment.node,
      FileAccess.node,
      Global.node,
      Bus.node,
      Form.node,
      Generate.node,
      LayerNodePlatform.httpClient,
      Plugin.node,
      Agent.node,
      Artifact.node,
      AISDK.node,
      Automation.node,
      BlobStore.node,
      Provider.node,
      Model.node,
      ModelsDev.node,
      Command.node,
      InstructionDiscovery.node,
      Integration.node,
      Job.node,
      KV.node,
      Mcp.node,
      Session.node,
      SharedCache.node,
      InstructionEntry.node,
      PersistentPty.node,
      LocationServiceMap.node,
      Permission.node,
      PluginHooks.node,
      Reference.node,
      Rpc.node,
      Skill.node,
      SkillDiscovery.node,
      Tool.node,
      Vcs.node,
      VideoGeneration.node,
      Watcher.node,
      WebSearch.node,
      Worktree.node,
      WorktreeStrategies.node,
    ]),
    [
      Location.node.replace(tempLocationLayer),
      Npm.node.replace(npmLayer),
      Config.node.replace(configLayer),
      Mcp.node.replace(emptyMcpLayer),
      Generate.node.replace(generate),
      Permission.node.replace(permission),
      offlineModels,
      ...replacements,
    ],
  ).pipe(Layer.provideMerge(configLayer))

export const PluginTestLayer = makePluginTestLayer()
