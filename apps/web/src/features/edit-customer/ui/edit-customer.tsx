"use client"

import { type Customer } from "@serdeo/contracts/customer"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Button } from "@serdeo/ui/components/button"
import { Dialog, DialogContent } from "@serdeo/ui/components/dialog"
import { AddIcon, EditIcon } from "@serdeo/ui/icons"
import { CustomerForm } from "./customer-form"

/** "New customer", or "Edit" when a customer is given. */
export function EditCustomer({ customer }: { customer?: Customer }) {
  const t = useTranslations("customers")
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant={customer ? "outline" : "default"}
        onClick={() => setOpen(true)}
      >
        {customer ? <EditIcon /> : <AddIcon className="size-5" />}
        {t(customer ? "edit" : "new")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <CustomerForm customer={customer} onDone={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  )
}
