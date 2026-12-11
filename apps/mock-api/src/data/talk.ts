import { type Assistant } from "@serdeo/contracts/assistant"
import { type ChatDetails, type Message } from "@serdeo/contracts/inbox"
import { randomUUID } from "node:crypto"

/* Chats and the AI assistant. Sample data and fixed replies, no real AI. */

export type StoredChat = Omit<
  ChatDetails,
  "name" | "phone" | "last" | "reply"
> & {
  /** Used when the person is not a customer yet. */
  visitor: string
  phone: string
}

export const ago = (minutes: number) =>
  new Date(Date.now() - minutes * 60_000).toISOString()

const says = (
  from: Exclude<Message["from"], "event">,
  minutes: number,
  text: string,
): Message => ({ id: randomUUID(), from, text, at: ago(minutes) })

export const sampleChats = (): StoredChat[] => [
  {
    id: "1",
    visitor: "",
    phone: "",
    customerId: "2",
    channel: "whatsapp",
    mode: "needs",
    reason: "discount",
    unread: 2,
    messages: [
      says("customer", 24, "Hi, is my drain cleaning still at 12 today?"),
      says(
        "assistant",
        24,
        "Hi Marcus, yes. Drain cleaning is booked today at 12:00 PM with Ali Hassan. The price is $189.00 plus tax.",
      ),
      says(
        "customer",
        20,
        "Can you do it for 150? I already used you last week",
      ),
      says(
        "assistant",
        20,
        "I cannot change prices, so I have asked the team to reply to you here.",
      ),
      says("customer", 19, "ok thanks, waiting"),
    ],
  },
  {
    id: "2",
    visitor: "",
    phone: "",
    customerId: "3",
    channel: "whatsapp",
    mode: "assistant",
    reason: "",
    unread: 0,
    messages: [
      says("customer", 52, "السلام عليكم، عندي تسرب ماء قوي تحت المغسلة"),
      says(
        "assistant",
        52,
        "وعليكم السلام ليلى. هذه حالة طارئة. الزيارة الطارئة بسعر 249.00 دولار. أقرب موعد متاح اليوم الساعة 4:00 م. هل أحجزه لك؟",
      ),
      says("customer", 50, "نعم من فضلك"),
      says(
        "assistant",
        50,
        "تم إرسال طلبك للساعة 4:00 م اليوم. إن أمكن، أغلقي محبس الماء الرئيسي الآن.",
      ),
    ],
  },
  {
    id: "3",
    visitor: "Hannah Cole",
    phone: "+1 512 555 0240",
    customerId: "",
    channel: "website",
    mode: "assistant",
    reason: "",
    unread: 1,
    messages: [
      says("customer", 118, "How much is a new AC for a two storey house?"),
      says(
        "assistant",
        118,
        "That needs a quote, because it depends on the size of the house. May I have your name and phone number?",
      ),
      says("customer", 116, "Hannah Cole, +1 512 555 0240. About 2100 sq ft"),
    ],
  },
  {
    id: "4",
    visitor: "",
    phone: "",
    customerId: "8",
    channel: "whatsapp",
    mode: "team",
    reason: "",
    unread: 0,
    messages: [
      says("customer", 3000, "Please send the invoice again"),
      says("team", 2990, "Sent. Let me know if you need anything else."),
    ],
  },
  {
    id: "5",
    visitor: "",
    phone: "",
    customerId: "",
    channel: "website",
    mode: "closed",
    reason: "",
    unread: 0,
    messages: [
      says("customer", 9000, "Do you work in San Antonio?"),
      says("assistant", 9000, "We work in and around Austin only."),
    ],
  },
]

export const sampleAssistant = (): Assistant => ({
  on: true,
  behaviour: {
    tone: "friendly",
    instructions:
      "Always ask for the address before offering a time.\nFor a gas smell, tell the customer to leave the house and call the emergency services.",
    book: "ask",
    change: "auto",
    pay: "ask",
  },
  questions: {
    questions: [
      {
        question: "Do you give a guarantee?",
        answer: "Yes, 90 days on all repairs.",
      },
      {
        question: "How can I pay?",
        answer: "By card, cash or bank transfer.",
      },
    ],
  },
  website: {
    on: true,
    greeting: {
      en: "Hi, how can we help?",
      ar: "مرحبًا، كيف يمكننا مساعدتك؟",
    },
    sites: "blueflow.example\nwww.blueflow.example",
  },
  credits: { used: 1640, limit: 2000 },
  results: { chats: 214, bookings: 61, leads: 38, handedOver: 22 },
  embedCode:
    '<script src="https://widget.serdeo.example/v1.js" data-business="blueflow" async></script>',
})

/** Stands in for the real assistant, so the test chat has something to say. */
export function sampleReply(
  text: string,
  { questions }: Assistant["questions"],
  services: { name: { en: string; ar: string }; price: number }[],
) {
  const arabic = /[؀-ۿ]/.test(text)
  const say = (en: string, ar: string) => (arabic ? ar : en)
  const words = text.toLowerCase()

  if (/discount|cheaper|خصم|تخفيض/.test(words))
    return say(
      "I cannot change prices, so I have asked the team to reply to you here.",
      "لا أستطيع تغيير الأسعار، لذلك طلبت من الفريق الرد عليك هنا.",
    )
  if (/other customer|someone else|neighbou?r|عميل آخر|جاري/.test(words))
    return say(
      "I can only share details about your own bookings.",
      "يمكنني مشاركة تفاصيل حجوزاتك أنت فقط.",
    )
  const known = questions.find(({ question }) =>
    question
      .toLowerCase()
      .split(/\W+/)
      .some((word) => word.length > 4 && words.includes(word)),
  )
  if (known) return known.answer

  const service = services.find(({ name }) =>
    [name.en.toLowerCase(), name.ar].some((full) =>
      full.split(" ").some((word) => word.length > 3 && words.includes(word)),
    ),
  )
  if (service) {
    const price = `$${(service.price / 100).toFixed(2)}`
    return say(
      `${service.name.en} costs ${price} plus tax. May I have your address, so I can look for a free time?`,
      `سعر ${service.name.ar} هو ${price} غير شامل الضريبة. ما عنوانك لأبحث عن موعد متاح؟`,
    )
  }
  return say(
    "I can help with prices, free times and bookings. What do you need done?",
    "يمكنني المساعدة في الأسعار والمواعيد والحجز. ما الخدمة التي تحتاجها؟",
  )
}
