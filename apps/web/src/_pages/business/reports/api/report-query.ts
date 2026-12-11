import { report, type reportRanges } from "@serdeo/contracts/report"
import { keepPreviousData, queryOptions } from "@tanstack/react-query"

import { api } from "@/shared/api"

export const reportQuery = (range: (typeof reportRanges)[number]) =>
  queryOptions({
    queryKey: ["reports", range],
    queryFn: ({ signal }) =>
      api(report, "/reports", { search: { range }, signal }),
    placeholderData: keepPreviousData,
  })
