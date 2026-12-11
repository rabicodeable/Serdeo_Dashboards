"use client"

import { cn } from "cn"
import { useTranslations } from "next-intl"
import { useId, useState, type DragEvent } from "react"

import { Button } from "@serdeo/ui/components/button"
import { Card, CardContent } from "@serdeo/ui/components/card"
import { Label } from "@serdeo/ui/components/label"
import { Textarea } from "@serdeo/ui/components/textarea"
import { DownloadIcon, UploadIcon } from "@serdeo/ui/icons"
import { Notice } from "@serdeo/ui/patterns/notice"
import { downloadCsv, readCsv } from "@/shared/download"
import { FormError } from "@/shared/form"

const maxBytes = 2 * 1024 * 1024
/** The heading and 5,000 customers. */
const maxRows = 5001

type Problem = "tooBig" | "tooMany" | "empty" | "notCsv"

export function ChooseFile({
  onRead,
}: {
  onRead: (table: string[][]) => void
}) {
  const t = useTranslations("customers.import.choose")
  const tField = useTranslations("customers.import.fields")
  const id = useId()
  const [problem, setProblem] = useState<Problem>()
  const [dragging, setDragging] = useState(false)
  const [pasted, setPasted] = useState("")

  const accept = (text: string) => {
    const table = readCsv(text)
    if (!table.length) return setProblem("empty")
    if (table.length > maxRows) return setProblem("tooMany")
    setProblem(undefined)
    onRead(table)
  }

  const open = async (file?: File) => {
    if (!file) return
    if (!/\.(csv|txt)$/i.test(file.name)) return setProblem("notCsv")
    if (file.size > maxBytes) return setProblem("tooBig")
    accept(await file.text())
  }

  const drop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    void open(event.dataTransfer.files[0])
  }

  const sample = () =>
    downloadCsv("customers", [
      [tField("name"), tField("phone"), tField("email"), tField("address")],
      ["Maria Lopez", "+15125550121", "maria@example.com", "12 Oak St, Austin"],
    ])

  return (
    <Card>
      <CardContent className="flex flex-col gap-6">
        <label
          htmlFor={id}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={drop}
          className={cn(
            "flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
            dragging
              ? "border-primary bg-accent"
              : "border-input hover:bg-muted",
          )}
        >
          <span className="grid size-14 place-items-center rounded-full bg-accent text-primary">
            <UploadIcon className="size-7" />
          </span>
          <span className="text-base font-semibold">{t("drop")}</span>
          <span className="text-muted-foreground">{t("types")}</span>
          <span className="mt-1 inline-flex h-9 items-center rounded-lg bg-primary px-4 font-medium text-primary-foreground">
            {t("pick")}
          </span>
          <input
            id={id}
            type="file"
            accept=".csv,text/csv,.txt"
            className="sr-only"
            onChange={(event) => {
              void open(event.target.files?.[0])
              event.target.value = ""
            }}
          />
        </label>
        <FormError message={problem && t(problem)} />

        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-paste`}>{t("paste")}</Label>
          <p className="text-[0.8125rem] text-muted-foreground">
            {t("pasteHelp")}
          </p>
          <Textarea
            id={`${id}-paste`}
            dir="ltr"
            rows={5}
            className="font-mono text-[0.8125rem]"
            value={pasted}
            onChange={(event) => setPasted(event.target.value)}
          />
          <Button
            variant="outline"
            className="self-start"
            disabled={!pasted.trim()}
            onClick={() => accept(pasted)}
          >
            {t("usePasted")}
          </Button>
        </div>

        <Notice
          tone="info"
          action={
            <Button variant="link" className="h-auto p-0" onClick={sample}>
              <DownloadIcon />
              {t("sample")}
            </Button>
          }
        >
          {t("consent")}
        </Notice>
      </CardContent>
    </Card>
  )
}
