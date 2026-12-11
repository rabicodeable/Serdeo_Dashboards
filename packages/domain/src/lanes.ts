type Span = { start: number; duration: number }

/**
 * Puts visits that overlap next to each other. Each one gets a lane, and the number
 * of lanes in its group, so a calendar can divide the width.
 */
export function toLanes<T extends Span>(items: readonly T[]) {
  const sorted = items.toSorted(
    (a, b) => a.start - b.start || b.duration - a.duration,
  )
  const placed: { item: T; lane: number; lanes: number }[] = []
  let group: typeof placed = []
  let ends: number[] = []

  const closeGroup = () => {
    for (const entry of group) entry.lanes = ends.length
    group = []
    ends = []
  }

  for (const item of sorted) {
    if (group.length && item.start >= Math.max(...ends)) closeGroup()
    const free = ends.findIndex((end) => end <= item.start)
    const lane = free === -1 ? ends.length : free
    ends[lane] = item.start + item.duration
    const entry = { item, lane, lanes: 1 }
    group.push(entry)
    placed.push(entry)
  }
  closeGroup()
  return placed
}
