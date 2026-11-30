import { expect, test } from "bun:test"
import { Env } from "../src/env"

test("session environment omits server credentials", () => {
  const previousPassword = process.env.EISENCODE_PASSWORD
  const previousLegacyPassword = process.env.EISENCODE_SERVER_PASSWORD
  const previousValue = process.env.EISENCODE_SESSION_ENV_TEST
  process.env.EISENCODE_PASSWORD = "password"
  process.env.EISENCODE_SERVER_PASSWORD = "legacy"
  process.env.EISENCODE_SESSION_ENV_TEST = "included"

  const environment = Env.session()

  if (previousPassword === undefined) delete process.env.EISENCODE_PASSWORD
  else process.env.EISENCODE_PASSWORD = previousPassword
  if (previousLegacyPassword === undefined) delete process.env.EISENCODE_SERVER_PASSWORD
  else process.env.EISENCODE_SERVER_PASSWORD = previousLegacyPassword
  if (previousValue === undefined) delete process.env.EISENCODE_SESSION_ENV_TEST
  else process.env.EISENCODE_SESSION_ENV_TEST = previousValue

  expect(environment.EISENCODE_PASSWORD).toBeUndefined()
  expect(environment.EISENCODE_SERVER_PASSWORD).toBeUndefined()
  expect(environment.EISENCODE_SESSION_ENV_TEST).toBe("included")
})
