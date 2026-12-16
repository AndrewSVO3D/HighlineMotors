import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border-2 border-ink font-pixel text-[15px] whitespace-nowrap text-ink outline-none select-none transition-[transform,box-shadow,background-color] duration-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-gold shadow-pixel-sm hover:bg-[#f0cf7f] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
        sky: "bg-sky shadow-pixel-sm hover:bg-[#9dbae2] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
        sage: "bg-sage-soft shadow-pixel-sm hover:bg-sage active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
        rose: "bg-rose-soft shadow-pixel-sm hover:bg-rose active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
        paper: "bg-paper-2 shadow-pixel-sm hover:bg-paper-3 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
        outline: "bg-paper-3 hover:bg-gold-soft",
        secondary: "border-mist/60 bg-paper-2 hover:bg-paper-3",
        ghost: "border-transparent bg-transparent hover:bg-ink/10",
        night: "border-night-line bg-transparent font-mono text-[11px] tracking-[0.15em] text-slate-300 uppercase hover:border-gold hover:text-gold",
        destructive: "bg-rose shadow-pixel-sm hover:bg-[#e8b0aa] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
        link: "border-transparent bg-transparent font-mono text-xs uppercase tracking-[0.1em] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4",
        xs: "h-7 gap-1 px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 px-3 text-sm",
        lg: "h-12 px-5 text-base",
        icon: "size-10",
        "icon-xs": "size-6 border-0 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
