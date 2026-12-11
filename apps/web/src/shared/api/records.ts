import { z } from "zod"

import { api } from "./client"

const done = z.object({})

/** Adds a record, or changes one when there is an ID. The lists are read again after it. */
export const saveRecord = (name: string, body: unknown, id?: string) =>
  id
    ? api(done, `/${name}/${encodeURIComponent(id)}`, { method: "PATCH", body })
    : api(done, `/${name}`, { body })

/** Turns one thing of a record on or off. */
export const switchRecord = (
  name: string,
  id: string,
  part: string,
  active: boolean,
) =>
  api(done, `/${name}/${encodeURIComponent(id)}/${part}`, { body: { active } })
