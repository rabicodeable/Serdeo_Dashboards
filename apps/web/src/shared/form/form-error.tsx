import { ErrorIcon } from "@serdeo/ui/icons"

/** A problem with the whole form, above its button. */
export const FormError = ({ message }: { message?: string }) => (
  <div role="alert" className="empty:hidden">
    {message && (
      <p className="flex items-start gap-2.5 rounded-lg bg-[#fdeceb] p-3 text-destructive">
        <ErrorIcon filled className="size-5" />
        {message}
      </p>
    )}
  </div>
)
