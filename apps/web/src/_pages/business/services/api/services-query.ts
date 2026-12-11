import { serviceList } from "@serdeo/contracts/service"

import { listQuery } from "@/shared/list"

export const servicesQuery = listQuery("services", serviceList)
