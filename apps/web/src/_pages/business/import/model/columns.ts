import { importFields, type ImportRow } from "@serdeo/contracts/customer"

export type ImportField = (typeof importFields)[number]

/** Which column of the file fills each field. -1: not in the file. */
export type Columns = Record<ImportField, number>

/** Headings people use, in English and Arabic. Compared without case and spaces. */
const headings: Record<ImportField, string[]> = {
  name: [
    "name",
    "fullname",
    "customer",
    "customername",
    "client",
    "contact",
    "الاسم",
    "اسمالعميل",
    "العميل",
  ],
  phone: [
    "phone",
    "phonenumber",
    "mobile",
    "cell",
    "telephone",
    "tel",
    "whatsapp",
    "الهاتف",
    "رقمالهاتف",
    "الجوال",
    "جوال",
    "الموبايل",
    "واتساب",
  ],
  email: [
    "email",
    "e-mail",
    "emailaddress",
    "mail",
    "البريد",
    "البريدالإلكتروني",
    "الايميل",
  ],
  address: [
    "address",
    "street",
    "streetaddress",
    "location",
    "العنوان",
    "الموقع",
  ],
}

const plain = (text: string) => text.toLowerCase().replace(/[\s_:*.-]/g, "")

/** Finds the columns by their headings. When none matches, the first row is a customer. */
export function guessColumns(first: string[]) {
  const found = Object.fromEntries(
    importFields.map((field) => [
      field,
      first.findIndex((cell) => headings[field].includes(plain(cell))),
    ]),
  ) as Columns
  const hasHeading = found.name >= 0 || found.phone >= 0
  if (hasHeading) return { columns: found, hasHeading }

  const inOrder = (index: number) => (index < first.length ? index : -1)
  return {
    hasHeading,
    columns: {
      name: inOrder(0),
      phone: inOrder(1),
      email: inOrder(2),
      address: inOrder(3),
    },
  }
}

export const toRows = (table: string[][], columns: Columns): ImportRow[] =>
  table.map((cells) => ({
    name: cells[columns.name] ?? "",
    phone: cells[columns.phone] ?? "",
    email: cells[columns.email] ?? "",
    address: cells[columns.address] ?? "",
  }))
