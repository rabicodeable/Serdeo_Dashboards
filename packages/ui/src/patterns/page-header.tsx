import { type ReactNode } from "react"

/**
 * Title and actions of a page. On phones it stays at the top while scrolling, like an app,
 * and the main action sits within reach of the thumb (FloatingAction or ActionBar).
 */
export const PageHeader = ({
  title,
  badge,
  description,
  back,
  actions,
}: {
  title: ReactNode
  badge?: ReactNode
  description?: ReactNode
  back?: ReactNode
  actions?: ReactNode
}) => (
  <header className="sticky top-0 z-20 -mx-4 flex items-center gap-2 bg-background/90 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 backdrop-blur-md md:static md:mx-0 md:gap-4 md:bg-transparent md:p-0 md:backdrop-blur-none">
    {back}
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-2.5">
        <h1 className="line-clamp-2 text-xl leading-tight font-semibold tracking-tight md:text-2xl rtl:tracking-normal">
          {title}
        </h1>
        {badge}
      </div>
      {description && (
        <p className="truncate text-[0.8125rem] text-muted-foreground md:text-sm">
          {description}
        </p>
      )}
    </div>
    {actions && <div className="flex items-center gap-2">{actions}</div>}
  </header>
)

/** The main action of a list on phones: above the tab bar, near the thumb. */
export const FloatingAction = ({ children }: { children: ReactNode }) => (
  <div className="fixed end-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 md:hidden [&_:is(a,button)]:h-13 [&_:is(a,button)]:rounded-2xl [&_:is(a,button)]:px-5 [&_:is(a,button)]:text-base [&_:is(a,button)]:shadow-lg [&_:is(a,button)]:shadow-primary/30">
    {children}
  </div>
)

/** Main actions of a details page on phones: a bar just above the tab bar. */
export const ActionBar = ({ children }: { children: ReactNode }) => (
  <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 flex gap-2 border-t bg-card px-4 py-3 *:flex-1 md:hidden">
    {children}
  </div>
)
