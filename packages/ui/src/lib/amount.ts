const arabicDigits = "٠١٢٣٤٥٦٧٨٩"

/** "1,250.5" with two decimals is 125050. Empty is null, anything else NaN. */
export function toAmount(text: string, decimals: number) {
  const plain = text
    .trim()
    .replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)))
    .replace("٫", ".")
    .replace(/[,٬](?=\d{3}(\D|$))/g, "")
  if (!plain) return null
  const isNumber = /^\d{1,9}(\.\d*)?$/.test(plain)
  const [, fraction = ""] = plain.split(".")
  if (!isNumber || fraction.length > decimals) return NaN
  return Math.round(Number(plain) * 10 ** decimals)
}

/** 125050 is "1250.50", and 10000 is "100". */
export function toText(amount: number | null | undefined, decimals: number) {
  if (amount == null || Number.isNaN(amount)) return ""
  const size = 10 ** decimals
  return amount % size
    ? (amount / size).toFixed(decimals)
    : String(amount / size)
}
