"use client"

import { Composer } from "@serdeo/ui/patterns/conversation"
import { Dots } from "@serdeo/ui/patterns/dots"
import { Section } from "@serdeo/ui/patterns/section"
import { useFormat } from "@/shared/format"

/** What colleagues write to each other about one thing. Newest last, like a chat. */
export function StaffNotes({
  notes,
  texts,
  onAdd,
}: {
  notes: { id: string; author: string; text: string; at: string }[]
  texts: { title: string; help: string; write: string; save: string }
  /** Leave out when the person may only read. */
  onAdd?: (text: string) => Promise<unknown>
}) {
  const format = useFormat()

  return (
    <Section title={texts.title}>
      <div className="flex flex-col gap-4">
        {notes.length ? (
          <ul className="flex flex-col gap-3">
            {notes.map(({ id, author, text, at }) => (
              <li key={id} className="rounded-xl bg-amber-soft px-3.5 py-2.5">
                <p dir="auto" className="wrap-anywhere whitespace-pre-wrap">
                  {text}
                </p>
                <p className="mt-0.5 text-[0.8125rem] text-amber-ink">
                  <Dots items={[author, format.moment(at)]} />
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">{texts.help}</p>
        )}
        {onAdd && (
          <Composer label={texts.write} sendLabel={texts.save} onSend={onAdd} />
        )}
      </div>
    </Section>
  )
}
