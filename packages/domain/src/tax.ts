/**
 * Tax on one line, half up. `rate` is in hundredths of a percent, so 8.25% is 825
 * and no fraction is ever stored.
 */
export const taxOn = (amount: number, rate: number) =>
  Math.round((amount * rate) / 10_000)
