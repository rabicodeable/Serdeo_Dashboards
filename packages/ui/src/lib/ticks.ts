/** Round numbers for the side of a chart, from 0 to just above the highest value. */
export function ticks(highest: number, count = 4) {
  const rough = Math.max(highest, 1) / count
  const size = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].map((n) => n * size).find((n) => n >= rough)
  return Array.from({ length: count + 1 }, (_, index) => index * (step ?? 1))
}
