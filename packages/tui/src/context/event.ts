import type { EisencodeEvent } from "@eisencode/client"
import { useClient } from "./client"

type EventMetadata = {
  directory: string | undefined
}
type EisencodeEventMap = { [Type in EisencodeEvent["type"]]: Extract<EisencodeEvent, { type: Type }> }

export function useEvent() {
  const client = useClient()

  function subscribe(handler: (event: EisencodeEvent, metadata: EventMetadata) => void) {
    return client.event.listen(({ details }) => {
      if (details.type === "server.connected") return
      handler(details, { directory: details.location?.directory })
    })
  }

  function on<T extends EisencodeEvent["type"]>(
    type: T,
    handler: (event: EisencodeEventMap[T], metadata: EventMetadata) => void,
  ) {
    return client.event.on(type, (event) => {
      handler(event, { directory: event.location?.directory })
    })
  }

  return {
    subscribe,
    on,
  }
}
