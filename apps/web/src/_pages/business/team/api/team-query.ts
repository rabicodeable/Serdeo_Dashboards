import { memberList } from "@serdeo/contracts/team"

import { listQuery } from "@/shared/list"

export const teamQuery = listQuery("team", memberList)
