import { chatViews } from "@serdeo/contracts/inbox"
import { createLoader, parseAsString, parseAsStringLiteral } from "nuqs/server"

export const inboxParams = {
  view: parseAsStringLiteral(chatViews).withDefault("open"),
  q: parseAsString.withDefault(""),
  /** The open chat. Opening one adds to the history, so "back" closes it on phones. */
  chat: parseAsString.withDefault("").withOptions({ history: "push" }),
}

export const loadInboxParams = createLoader(inboxParams)
