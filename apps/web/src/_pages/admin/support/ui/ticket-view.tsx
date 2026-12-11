"use client"

import { ticketPriorities, type TicketDetails } from "@serdeo/contracts/ticket"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { useTranslations } from "next-intl"

import { Field, FieldLabel } from "@serdeo/ui/components/field"
import { Section } from "@serdeo/ui/patterns/section"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { TicketConversation, ticketQueries } from "@/entities/ticket"
import { useAction } from "@/shared/api"
import { useCan } from "@/shared/auth"
import { routes } from "@/shared/routes"
import { StaffNotes } from "@/shared/ui"
import {
  addTicketNote,
  colleaguesQuery,
  handleTicket,
} from "../api/ticket-staff"

export const TicketView = ({ id }: { id: string }) => (
  <TicketConversation
    source="platform/tickets"
    id={id}
    back={routes.support}
    side="serdeo"
    note={({ business }) => (
      <Link
        href={routes.business(business.id)}
        className="underline-offset-4 hover:underline"
      >
        <bdi>{business.name}</bdi>
      </Link>
    )}
    aside={(ticket) => <Handling ticket={ticket} />}
  />
)

const nobody = "nobody"

/** Who answers, how urgent it is, and what colleagues wrote. */
function Handling({ ticket }: { ticket: TicketDetails }) {
  const t = useTranslations("admin.support")
  const can = useCan()("platform.support.manage")
  const cache = useQueryClient()
  const colleagues = useQuery(colleaguesQuery)
  const { id, priority = "normal", assignee = "", notes = [] } = ticket

  const onSuccess = (updated: TicketDetails) => {
    const { details } = ticketQueries("platform/tickets")
    cache.setQueryData(details(id).queryKey, updated)
    void cache.invalidateQueries({ queryKey: ["platform/tickets", "list"] })
  }
  const handle = useAction({
    mutationFn: (change: { priority?: string; assignee?: string }) =>
      handleTicket(id, { priority, assignee, ...change }),
    onSuccess,
  })
  const note = useAction({
    mutationFn: (text: string) => addTicketNote(id, text),
    onSuccess,
  })

  return (
    <>
      <Section title={t("handling")}>
        <div className="flex flex-col gap-4">
          <Field>
            <FieldLabel id="priority-label" htmlFor="priority">
              {t("priority")}
            </FieldLabel>
            <SelectInput
              id="priority"
              disabled={!can}
              value={priority}
              onChange={(value) => handle.mutate({ priority: value })}
              options={ticketPriorities.map((value) => ({
                value,
                label: t(`priorities.${value}`),
              }))}
            />
          </Field>
          <Field>
            <FieldLabel id="assignee-label" htmlFor="assignee">
              {t("assignee")}
            </FieldLabel>
            <SelectInput
              id="assignee"
              disabled={!can}
              value={assignee || nobody}
              onChange={(value) =>
                handle.mutate({ assignee: value === nobody ? "" : value })
              }
              options={[
                { value: nobody, label: t("nobody") },
                ...(colleagues.data ?? [])
                  .filter(({ active }) => active)
                  .map(({ name }) => ({ value: name, label: name })),
              ]}
            />
          </Field>
        </div>
      </Section>
      <StaffNotes
        notes={notes}
        texts={{
          title: t("notes"),
          help: t("notesHelp"),
          write: t("writeNote"),
          save: t("saveNote"),
        }}
        onAdd={can ? note.mutateAsync : undefined}
      />
    </>
  )
}
