import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs/server"

/** The state every list keeps in its address, so a view can be shared and "back" works. */
export const listParams = <View extends string, Sort extends string>(
  views: readonly [View, ...View[]],
  sorts: readonly [Sort, ...Sort[]],
  first: { sort: Sort; desc: boolean },
) => ({
  view: parseAsStringLiteral(views).withDefault(views[0] as NoInfer<View>),
  q: parseAsString.withDefault(""),
  sort: parseAsStringLiteral(sorts).withDefault(first.sort as NoInfer<Sort>),
  desc: parseAsBoolean.withDefault(first.desc),
  page: parseAsInteger.withDefault(1),
})

/** A filter with fixed options. Unknown values in the address are ignored. */
export const oneOf = <Value extends string>(values: readonly Value[]) =>
  parseAsArrayOf(parseAsStringLiteral(values)).withDefault([])
