/** The same "random" numbers every time, so screens and tests never change. */
export function createRandom(seed: number) {
  const next = () => (seed = (seed * 16_807) % 2_147_483_647) / 2_147_483_647
  const below = (limit: number) => Math.floor(next() * limit)

  return {
    below,
    pick: <T>(items: readonly T[]) => items[below(items.length)] as T,
  }
}
