import { Option, Schema } from "effect"

declare const EISENCODE_VERSION: string
declare const EISENCODE_CHANNEL: string
declare const EISENCODE_ARTIFACT: string
declare const EISENCODE_RELEASE_HIGHLIGHTS: string

const version = typeof EISENCODE_VERSION === "string" ? EISENCODE_VERSION : "local"
const channel = typeof EISENCODE_CHANNEL === "string" ? EISENCODE_CHANNEL : "local"
const artifact = typeof EISENCODE_ARTIFACT === "string" ? EISENCODE_ARTIFACT : "cli"
// Stable release builds embed the release notes' Highlights; every other build has none.
const highlights =
  typeof EISENCODE_RELEASE_HIGHLIGHTS === "string"
    ? Option.getOrElse(
        Schema.decodeUnknownOption(
          Schema.fromJsonString(Schema.Array(Schema.Struct({ title: Schema.String, body: Schema.String }))),
        )(EISENCODE_RELEASE_HIGHLIGHTS),
        () => [],
      )
    : []

export {
  version as EISENCODE_VERSION,
  channel as EISENCODE_CHANNEL,
  artifact as EISENCODE_ARTIFACT,
  highlights as EISENCODE_HIGHLIGHTS,
}
export const EISENCODE_LOCAL = channel === "local"
