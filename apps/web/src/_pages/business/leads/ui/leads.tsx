"use client"

import { leadLayouts } from "@serdeo/contracts/lead"
import { sources } from "@serdeo/contracts/source"
import { useTranslations } from "next-intl"

import { Button } from "@serdeo/ui/components/button"
import { AddIcon, LeadsIcon } from "@serdeo/ui/icons"
import { FloatingAction, PageHeader } from "@serdeo/ui/patterns/page-header"
import { Segmented } from "@serdeo/ui/patterns/segmented"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { ListToolbar, useListState } from "@/shared/list"
import { boardSearch, listSearch } from "../api/leads"
import { leadParams } from "../model/params"
import { LeadBoard } from "./lead-board"
import { LeadList } from "./lead-list"
import { useLeadActions } from "./use-lead-actions"

export function Leads() {
  const t = useTranslations("leads")
  const tSource = useTranslations("jobs.source")
  const [state, change] = useListState(leadParams)
  const { actions, dialogs } = useLeadActions()

  const create = actions.allowed.manage && (
    <Button onClick={actions.create}>
      <AddIcon className="size-5" />
      {t("new")}
    </Button>
  )
  const filters = [
    {
      id: "source",
      label: t("columns.source"),
      values: state.source,
      options: sources.map((source) => ({
        value: source,
        label: tSource(source),
      })),
    },
  ]
  const empty = (
    <StateMessage
      icon={LeadsIcon}
      title={t("empty")}
      description={t("emptyHelp")}
      action={create}
    />
  )

  return (
    <>
      <PageHeader
        title={t("title")}
        description={t("text")}
        actions={
          <div className="flex items-center gap-2">
            <Segmented
              label={t("layout.label")}
              options={leadLayouts.map((value) => ({
                value,
                label: t(`layout.${value}`),
              }))}
              value={state.layout}
              onChange={(layout) => change({ layout })}
            />
            {create && <div className="max-md:hidden">{create}</div>}
          </div>
        }
      />
      {state.layout === "board" ? (
        <div className="flex flex-col gap-4">
          <ListToolbar
            q={state.q}
            onChange={change}
            searchPlaceholder={t("search")}
            filters={filters}
          />
          <LeadBoard
            search={boardSearch(state)}
            actions={actions}
            empty={empty}
          />
        </div>
      ) : (
        <LeadList
          state={listSearch(state)}
          onChange={change}
          filters={filters}
          actions={actions}
          empty={empty}
        />
      )}
      {create && <FloatingAction>{create}</FloatingAction>}
      {dialogs}
    </>
  )
}
