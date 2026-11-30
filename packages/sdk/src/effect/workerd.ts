export * as EisencodeWorkerd from "./workerd"

import { Effect, Layer } from "effect"
import type { Config, Scope } from "effect"
import { WorkerdProfile } from "../internal/workerd"
import { Eisencode } from "./eisencode"

export type Configuration = WorkerdProfile.Configuration

export interface CreateOptions<R = never> extends WorkerdProfile.Options {
  readonly log?: Eisencode.CreateOptions["log"]
  readonly plugins?: Eisencode.CreateOptions["plugins"]
  readonly workspaceProviders?: Eisencode.CreateOptions["workspaceProviders"]
  readonly instances?: Eisencode.CreateOptions<R>["instances"]
}

export type Interface = Eisencode.Interface & {
  /** Suspends any workspaces past their idle threshold; run from the Durable Object's `alarm()` method. */
  readonly alarm: Effect.Effect<void>
}

export const create = <R = never>(
  options: CreateOptions<R>,
): Effect.Effect<Interface, Config.ConfigError | Error, Scope.Scope | R> => {
  const profile = WorkerdProfile.make(options)
  return Eisencode.create(
    {
      ...profile.options,
      log: options.log,
      plugins: options.plugins,
      workspaceProviders: options.workspaceProviders,
      instances: options.instances,
    },
    { overrides: profile.replacements },
  ).pipe(
    Effect.map((eisencode) => ({
      ...eisencode,
      alarm: Effect.asVoid(eisencode.workspace.suspendIdle()),
    })),
  )
}

export const layer = <R = never>(
  options: CreateOptions<R>,
): Layer.Layer<Eisencode.Service, Config.ConfigError | Error, Exclude<R, Scope.Scope>> =>
  Layer.effect(Eisencode.Service, create(options))

export type Requirements = Scope.Scope
