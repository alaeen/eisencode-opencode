// TODO: Keep additional network capabilities inside Schema and Protocol as the client grows; /effect must never import
// Core or Server. Preserve these datatype exports so internal model reorganizations do not require caller migrations.
import type { Effect } from "effect"
import type { Eisencode } from "./client.js"

export * from "./generated/index"
export { Eisencode } from "./client.js"
export type {
  AgentApi,
  AppApi,
  CommandApi,
  ConfigApi,
  EventApi,
  IntegrationApi,
  ModelApi,
  PluginApi,
  ProviderApi,
  ReferenceApi,
  RpcApi,
  RpcClient,
  WebSearchApi,
  SessionApi,
  SkillApi,
} from "./api.js"
export { Agent } from "@eisencode/schema/agent"
export { Command } from "@eisencode/schema/command"
export { Config } from "@eisencode/schema/config"
export { Credential } from "@eisencode/schema/credential"
export { Event } from "@eisencode/schema/event"
export { EventLog } from "@eisencode/schema/event-log"
export { FileSystem } from "@eisencode/schema/filesystem"
export { Form } from "@eisencode/schema/form"
export { Integration } from "@eisencode/schema/integration"
export { Location } from "@eisencode/schema/location"
export { Model } from "@eisencode/schema/model"
export { Permission } from "@eisencode/schema/permission"
export { PermissionSaved } from "@eisencode/schema/permission-saved"
export { Project } from "@eisencode/schema/project"
export { Worktree } from "@eisencode/schema/worktree"
export { Vcs } from "@eisencode/schema/vcs"
export { Provider } from "@eisencode/schema/provider"
export { Pty } from "@eisencode/schema/pty"
export { Question } from "@eisencode/schema/question"
export { Reference } from "@eisencode/schema/reference"
export { WebSearch } from "@eisencode/schema/websearch"
export { AbsolutePath, RelativePath } from "@eisencode/schema/schema"
export { Session } from "@eisencode/schema/session"
export { SessionInbox } from "@eisencode/schema/session-inbox"
export { SessionMessage } from "@eisencode/schema/session-message"
export { Skill } from "@eisencode/schema/skill"
export { Prompt } from "@eisencode/schema/prompt"
export { PromptInput } from "@eisencode/schema/prompt-input"
export type { EisencodeEvent } from "@eisencode/protocol/groups/event"
export type EisencodeClient = Effect.Success<ReturnType<typeof Eisencode.make>>
