import { NodeFileSystem } from "@effect/platform-node"
import { compile, emitEffectImported, emitEffectShape, emitPromise, write } from "@eisencode/httpapi-codegen"
import {
  ClientApi,
  clientNamespace,
  deprecatedClientPaths,
  effectOmitEndpoints,
  groupNames,
  promiseOmitEndpoints,
} from "@eisencode/protocol/client"
import { Agent } from "@eisencode/schema/agent"
import { Artifact } from "@eisencode/schema/artifact"
import { Automation } from "@eisencode/schema/automation"
import { Command } from "@eisencode/schema/command"
import { Config } from "@eisencode/schema/config"
import { Credential } from "@eisencode/schema/credential"
import { Event } from "@eisencode/schema/event"
import { EventLog } from "@eisencode/schema/event-log"
import { FileDiff } from "@eisencode/schema/file-diff"
import { FileSystem } from "@eisencode/schema/filesystem"
import { Form } from "@eisencode/schema/form"
import { Generate } from "@eisencode/schema/generate"
import { Instruction } from "@eisencode/schema/instruction"
import { InstructionEntry } from "@eisencode/schema/instruction-entry"
import { Integration } from "@eisencode/schema/integration"
import { Job } from "@eisencode/schema/job"
import { Location } from "@eisencode/schema/location"
import { Mcp } from "@eisencode/schema/mcp"
import { Model } from "@eisencode/schema/model"
import { Money } from "@eisencode/schema/money"
import { Permission } from "@eisencode/schema/permission"
import { PermissionSaved } from "@eisencode/schema/permission-saved"
import { Plugin } from "@eisencode/schema/plugin"
import { Project } from "@eisencode/schema/project"
import { Worktree } from "@eisencode/schema/worktree"
import { AgentAttachment, FileAttachment, Prompt, PromptMention } from "@eisencode/schema/prompt"
import { PromptInput } from "@eisencode/schema/prompt-input"
import { Provider } from "@eisencode/schema/provider"
import { Pty } from "@eisencode/schema/pty"
import { Push } from "@eisencode/schema/push"
import { PtyTicket } from "@eisencode/schema/pty-ticket"
import { Question } from "@eisencode/schema/question"
import { Reference } from "@eisencode/schema/reference"
import { AbsolutePath, RelativePath } from "@eisencode/schema/schema"
import { Session } from "@eisencode/schema/session"
import { SessionMessage } from "@eisencode/schema/session-message"
import { SessionInbox } from "@eisencode/schema/session-inbox"
import { Shell } from "@eisencode/schema/shell"
import { Skill } from "@eisencode/schema/skill"
import { Snapshot } from "@eisencode/schema/snapshot"
import { UsageLimits } from "@eisencode/schema/usage-limits"
import { Vcs } from "@eisencode/schema/vcs"
import { WebSearch } from "@eisencode/schema/websearch"
import { Workspace } from "@eisencode/schema/workspace"
import { Effect, Schema } from "effect"
import { fileURLToPath } from "url"

const promiseContract = compile(ClientApi, {
  groupNames,
  omitEndpoints: promiseOmitEndpoints,
  namespace: clientNamespace,
  aliases: deprecatedClientPaths,
})
const effectContract = compile(ClientApi, {
  groupNames,
  omitEndpoints: effectOmitEndpoints,
  namespace: clientNamespace,
  aliases: deprecatedClientPaths,
})
const effectTypeReferences = [
  ...namespaceTypes("Agent", "@eisencode/schema/agent", Agent),
  ...namespaceTypes("Artifact", "@eisencode/schema/artifact", Artifact),
  ...namespaceTypes("Automation", "@eisencode/schema/automation", Automation),
  ...namespaceTypes("Command", "@eisencode/schema/command", Command),
  ...namespaceTypes("Config", "@eisencode/schema/config", Config),
  ...namespaceTypes("Credential", "@eisencode/schema/credential", Credential),
  ...namespaceTypes("Event", "@eisencode/schema/event", Event),
  ...namespaceTypes("EventLog", "@eisencode/schema/event-log", EventLog),
  ...namespaceTypes("FileDiff", "@eisencode/schema/file-diff", FileDiff),
  ...namespaceTypes("FileSystem", "@eisencode/schema/filesystem", FileSystem),
  ...namespaceTypes("Form", "@eisencode/schema/form", Form),
  ...namespaceTypes("Generate", "@eisencode/schema/generate", Generate),
  ...namespaceTypes("Instruction", "@eisencode/schema/instruction", Instruction),
  ...namespaceTypes("InstructionEntry", "@eisencode/schema/instruction-entry", InstructionEntry),
  ...namespaceTypes("Integration", "@eisencode/schema/integration", Integration),
  ...namespaceTypes("Job", "@eisencode/schema/job", Job),
  typeReference("Location.PublicRef", "@eisencode/schema/location", Location.PublicRef),
  typeReference("Location.PublicInfo", "@eisencode/schema/location", Location.PublicInfo),
  ...namespaceTypes("Mcp", "@eisencode/schema/mcp", Mcp),
  ...namespaceTypes("Model", "@eisencode/schema/model", Model),
  ...namespaceTypes("Money", "@eisencode/schema/money", Money),
  ...namespaceTypes("Permission", "@eisencode/schema/permission", Permission),
  ...namespaceTypes("PermissionSaved", "@eisencode/schema/permission-saved", PermissionSaved),
  ...namespaceTypes("Plugin", "@eisencode/schema/plugin", Plugin),
  ...namespaceTypes("Project", "@eisencode/schema/project", Project),
  ...namespaceTypes("Worktree", "@eisencode/schema/worktree", Worktree),
  ...namespaceTypes("PromptInput", "@eisencode/schema/prompt-input", PromptInput),
  ...namespaceTypes("Provider", "@eisencode/schema/provider", Provider),
  ...namespaceTypes("Pty", "@eisencode/schema/pty", Pty),
  ...namespaceTypes("Push", "@eisencode/schema/push", Push),
  ...namespaceTypes("PtyTicket", "@eisencode/schema/pty-ticket", PtyTicket),
  ...namespaceTypes("Question", "@eisencode/schema/question", Question),
  ...namespaceTypes("Reference", "@eisencode/schema/reference", Reference),
  ...namespaceTypes("Session", "@eisencode/schema/session", Session),
  ...namespaceTypes("SessionMessage", "@eisencode/schema/session-message", SessionMessage),
  ...namespaceTypes("SessionInbox", "@eisencode/schema/session-inbox", SessionInbox),
  ...namespaceTypes("Shell", "@eisencode/schema/shell", Shell),
  ...namespaceTypes("Skill", "@eisencode/schema/skill", Skill),
  ...namespaceTypes("Snapshot", "@eisencode/schema/snapshot", Snapshot),
  ...namespaceTypes("UsageLimits", "@eisencode/schema/usage-limits", UsageLimits),
  ...namespaceTypes("Vcs", "@eisencode/schema/vcs", Vcs),
  ...namespaceTypes("WebSearch", "@eisencode/schema/websearch", WebSearch),
  ...namespaceTypes("Workspace", "@eisencode/schema/workspace", Workspace),
  typeReference("Prompt", "@eisencode/schema/prompt", Prompt),
  typeReference("PromptMention", "@eisencode/schema/prompt", PromptMention),
  typeReference("FileAttachment", "@eisencode/schema/prompt", FileAttachment),
  typeReference("AgentAttachment", "@eisencode/schema/prompt", AgentAttachment),
  typeReference("AbsolutePath", "@eisencode/schema/schema", AbsolutePath),
  typeReference("RelativePath", "@eisencode/schema/schema", RelativePath),
]

await Effect.runPromise(
  Effect.all(
    [
      write(
        emitPromise(promiseContract, {
          mutableOutputs: true,
        }),
        fileURLToPath(new URL("../src/promise/generated", import.meta.url)),
      ),
      write(
        emitEffectImported(effectContract, {
          module: "../../contract",
          api: "ClientApi",
          shapeModule: "../api/api.js",
        }),
        fileURLToPath(new URL("../src/effect/generated", import.meta.url)),
      ),
      write(
        emitEffectShape(effectContract, {
          typeReferences: effectTypeReferences,
          outputTypes: {
            "event.subscribe": {
              name: "EisencodeEvent",
              import: 'import type { EisencodeEvent } from "@eisencode/protocol/groups/event"',
            },
          },
        }),
        fileURLToPath(new URL("../src/effect/api", import.meta.url)),
      ),
    ],
    { concurrency: 3, discard: true },
  ).pipe(Effect.provide(NodeFileSystem.layer)),
)

function namespaceTypes(namespace: string, module: string, values: object) {
  return Object.entries(values).flatMap(([name, schema]) =>
    Schema.isSchema(schema) ? [typeReference(`${namespace}.${name}`, module, schema)] : [],
  )
}

function typeReference(name: string, module: string, schema: Schema.Top) {
  return {
    schema,
    name,
    import: `import type { ${name.split(".")[0]} } from ${JSON.stringify(module)}`,
  }
}
