import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full border-2 border-mist/70 bg-paper-3 px-3 py-2 font-mono text-sm text-ink-soft transition-colors outline-none placeholder:text-mist/70 focus-visible:border-ink focus-visible:shadow-pixel-xs disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
