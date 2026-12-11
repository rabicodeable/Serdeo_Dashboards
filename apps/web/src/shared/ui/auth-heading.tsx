/** Title and one line of help on the sign-in pages. */
export const AuthHeading = ({
  title,
  text,
}: {
  title: string
  text: string
}) => (
  <div className="mb-7">
    <h1 className="text-2xl font-semibold tracking-tight rtl:tracking-normal">
      {title}
    </h1>
    <p className="mt-1 text-muted-foreground">{text}</p>
  </div>
)
