import {
  assistantForms,
  testInput,
  type AssistantForm,
} from "@serdeo/contracts/assistant"
import {
  chatModeInput,
  messageInput,
  templateInput,
  type Chat,
  type ChatDetails,
  type Message,
} from "@serdeo/contracts/inbox"
import { Hono, type Context } from "hono"
import { randomUUID } from "node:crypto"
import { z } from "zod"

import { dayFromToday } from "../data/dates"
import { ago, sampleReply, type StoredChat } from "../data/talk"
import { type Workspace } from "../data/workspace"
import { allow, body, Problem, type Env } from "../http"

const workspaceOf = (c: Context<Env>) => c.get("session").workspace

const readChat = (c: Context<Env>) => {
  const chat = workspaceOf(c).chats.find(({ id }) => id === c.req.param("id"))
  if (!chat) throw new Problem("not-found")
  return chat
}

const written = ({ messages }: StoredChat) =>
  messages.filter((message) => message.from !== "event")

function toChat(workspace: Workspace, chat: StoredChat): Chat {
  const { id, channel, mode, unread, customerId, visitor } = chat
  const customer = workspace.customers.find((item) => item.id === customerId)
  const last = written(chat).at(-1)
  return {
    id,
    channel,
    mode,
    unread,
    name: customer?.name ?? visitor,
    last: { text: last?.text ?? "", at: last?.at ?? ago(0) },
  }
}

/** WhatsApp allows free text for 24 hours after the last message of the customer. */
function replyOf({ settings }: Workspace, chat: StoredChat) {
  if (chat.channel === "website") return chat.phone ? "free" : "gone"
  if (!settings.connections.whatsapp) return "disconnected"
  const last = written(chat).findLast(({ from }) => from === "customer")
  return last && last.at > ago(24 * 60) ? "free" : "template"
}

function toDetails(workspace: Workspace, chat: StoredChat): ChatDetails {
  const { customerId, reason, messages } = chat
  const customer = workspace.customers.find(({ id }) => id === customerId)
  return {
    ...toChat(workspace, chat),
    phone: customer?.phone ?? chat.phone,
    customerId,
    reason,
    messages,
    reply: replyOf(workspace, chat),
  }
}

const answer = (c: Context<Env>, chat: StoredChat) =>
  c.json(toDetails(workspaceOf(c), chat))

type Event = Extract<Message, { from: "event" }>["event"]

const addEvent = (chat: StoredChat, event: Event) =>
  chat.messages.push({ id: randomUUID(), from: "event", event })

const addText = (chat: StoredChat, from: "team" | "note", text: string) =>
  chat.messages.push({ id: randomUUID(), from, text, at: ago(0) })

/** A person answers, so the assistant is quiet from here on. */
function takeOver(chat: StoredChat) {
  if (chat.mode === "team") return
  if (chat.mode !== "needs") addEvent(chat, "taken-over")
  chat.mode = "team"
  chat.reason = ""
}

const templateTexts = {
  reminder: "This is a reminder about your booking. Reply here to change it.",
  invoice: "Your invoice is ready to pay. Reply here if you have a question.",
  followUp: "Do you still need our help? Reply here and we will find a time.",
}

export const talkRoutes = new Hono<Env>()
  .get("/inbox", allow("inbox.view", "inbox"), (c) => {
    const workspace = workspaceOf(c)
    const words = (c.req.query("q") ?? "").toLowerCase()
    const chats = workspace.chats.map((chat) => toChat(workspace, chat))
    const inView = {
      open: ({ mode }: Chat) => mode !== "closed",
      needs: ({ mode }: Chat) => mode === "needs",
      closed: ({ mode }: Chat) => mode === "closed",
    }
    const view = z
      .enum(["open", "needs", "closed"])
      .catch("open")
      .parse(c.req.query("view"))
    return c.json({
      items: chats
        .filter(inView[view])
        .filter(({ name, last }) =>
          `${name} ${last.text}`.toLowerCase().includes(words),
        )
        .sort((a, b) => b.last.at.localeCompare(a.last.at)),
      counts: {
        open: chats.filter(inView.open).length,
        needs: chats.filter(inView.needs).length,
        closed: chats.filter(inView.closed).length,
      },
    })
  })
  .get("/inbox/:id", allow("inbox.view", "inbox"), (c) => {
    const chat = readChat(c)
    chat.unread = 0
    return answer(c, chat)
  })
  .post("/inbox/:id/messages", allow("inbox.reply", "inbox"), async (c) => {
    const chat = readChat(c)
    const { text, note } = await body(c, messageInput)
    if (note) addText(chat, "note", text)
    else {
      if (replyOf(workspaceOf(c), chat) !== "free")
        throw new Problem("conflict")
      takeOver(chat)
      addText(chat, "team", text)
    }
    return answer(c, chat)
  })
  .post("/inbox/:id/template", allow("inbox.reply", "inbox"), async (c) => {
    const chat = readChat(c)
    const { template } = await body(c, templateInput)
    if (replyOf(workspaceOf(c), chat) !== "template") {
      throw new Problem("conflict")
    }
    addText(chat, "team", templateTexts[template])
    return answer(c, chat)
  })
  .post("/inbox/:id/mode", allow("inbox.reply", "inbox"), async (c) => {
    const chat = readChat(c)
    const { mode } = await body(c, chatModeInput)
    if (mode === chat.mode) return answer(c, chat)
    if (mode === "assistant") {
      const { features } = c.get("session")
      if (!features.includes("assistant")) throw new Problem("plan-needed")
      addEvent(chat, "handed-back")
    } else if (mode === "closed") addEvent(chat, "closed")
    else addEvent(chat, chat.mode === "closed" ? "reopened" : "taken-over")
    chat.mode = mode
    chat.reason = ""
    return answer(c, chat)
  })
  .post("/inbox/:id/lead", allow("lead.manage", "inbox"), (c) => {
    const chat = readChat(c)
    const { leads } = workspaceOf(c)
    if (!chat.phone) throw new Problem("conflict")
    if (!leads.some(({ phone }) => phone === chat.phone)) {
      leads.unshift({
        id: randomUUID(),
        name: chat.visitor,
        phone: chat.phone,
        email: "",
        need: written(chat).find(({ from }) => from === "customer")?.text ?? "",
        source: chat.channel === "website" ? "widget" : "whatsapp",
        status: "new",
        value: 0,
        created: dayFromToday(0),
        followUp: "",
        followUpNote: "",
        lostReason: "",
        customerId: "",
      })
    }
    return answer(c, chat)
  })

  .get("/assistant", allow("assistant.view", "assistant"), (c) =>
    c.json(workspaceOf(c).assistant),
  )
  .patch(
    "/assistant/:form",
    allow("assistant.manage", "assistant"),
    async (c) => {
      const form = c.req.param("form") as AssistantForm
      if (!Object.hasOwn(assistantForms, form)) throw new Problem("not-found")
      const { assistant } = workspaceOf(c)
      Object.assign(assistant[form], await body(c, assistantForms[form]))
      return c.json(assistant)
    },
  )
  .post(
    "/assistant/switch",
    allow("assistant.manage", "assistant"),
    async (c) => {
      const { active } = await body(c, z.object({ active: z.boolean() }))
      const { assistant, chats } = workspaceOf(c)
      assistant.on = active
      // Nobody would answer these chats any more
      if (!active) {
        for (const chat of chats) {
          if (chat.mode === "assistant") chat.mode = "needs"
        }
      }
      return c.json(assistant)
    },
  )
  .post("/assistant/test", allow("assistant.view", "assistant"), async (c) => {
    const { text } = await body(c, testInput)
    const { assistant, services } = workspaceOf(c)
    return c.json({ text: sampleReply(text, assistant.questions, services) })
  })
