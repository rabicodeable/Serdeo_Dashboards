"use client"

import { useEffect, useRef, useState } from "react"

import { Input } from "@serdeo/ui/components/input"
import { Spinner } from "@serdeo/ui/components/spinner"
import { SearchIcon } from "@serdeo/ui/icons"
import { CloseIcon } from "@serdeo/ui/marks"
import { useUi } from "./ui-provider"

type SearchInputProps = {
  value: string
  onChange: (value: string) => void
  placeholder: string
  busy?: boolean
}

/** Waits for a short pause in typing before it searches. */
export function SearchInput({
  value,
  onChange,
  placeholder,
  busy = false,
}: SearchInputProps) {
  const { labels } = useUi()
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [text, setText] = useState(value)
  const [known, setKnown] = useState(value)

  // The value can also change from outside, for example with "Clear all"
  if (known !== value) {
    setKnown(value)
    if (text.trim() !== value) setText(value)
  }

  useEffect(() => () => clearTimeout(timer.current), [])

  const change = (next: string, delay: number) => {
    setText(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => onChange(next.trim()), delay)
  }

  return (
    <div className="relative w-full max-w-full md:w-80">
      <span className="pointer-events-none absolute inset-y-0 start-3 grid place-items-center text-muted-foreground">
        {busy ? <Spinner /> : <SearchIcon className="size-4.5" />}
      </span>
      <Input
        ref={input}
        type="search"
        enterKeyHint="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={text}
        onChange={(event) => change(event.target.value, 350)}
        className="ps-10 pe-9 [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          aria-label={labels.clear}
          onClick={() => {
            change("", 0)
            input.current?.focus()
          }}
          className="absolute inset-y-0 end-0 grid w-10 place-items-center rounded-e-lg text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <CloseIcon className="size-4" />
        </button>
      )}
    </div>
  )
}
