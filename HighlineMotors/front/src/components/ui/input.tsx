import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 border-2 border-mist/70 bg-paper-3 px-3 py-1 font-mono text-sm text-ink-soft transition-colors outline-none placeholder:text-mist/70 focus-visible:border-ink focus-visible:shadow-pixel-xs disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive file:border-0 file:bg-transparent",
        className
      )}
      {...props}
    />
  )
}

export { Input }
