import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-primary to-primary-glow text-primary-foreground shadow-soft hover:shadow-gentle hover:scale-105 active:scale-95",
        destructive:
          "bg-destructive text-destructive-foreground shadow-soft hover:bg-destructive/90 hover:scale-105 active:scale-95",
        outline:
          "border border-border/60 bg-card/60 backdrop-blur-sm text-foreground shadow-gentle hover:bg-accent/50 hover:text-accent-foreground hover:scale-105 active:scale-95",
        secondary:
          "bg-gradient-to-r from-secondary to-secondary/90 text-secondary-foreground shadow-soft hover:scale-105 active:scale-95",
        ghost: 
          "text-foreground hover:bg-accent/30 hover:text-accent-foreground rounded-xl hover:scale-105 active:scale-95",
        link: 
          "text-primary underline-offset-4 hover:underline hover:scale-105 active:scale-95",
        warm:
          "bg-gradient-to-r from-warm-beige to-warm-sand text-warm-text shadow-soft hover:shadow-gentle hover:scale-105 active:scale-95",
        premium:
          "bg-gradient-to-r from-primary via-primary-glow to-accent text-primary-foreground shadow-warm hover:shadow-soft hover:scale-105 active:scale-95"
      },
      size: {
        default: "h-11 px-6 py-2.5",
        sm: "h-9 rounded-xl px-4",
        lg: "h-12 rounded-2xl px-8",
        icon: "h-10 w-10 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
