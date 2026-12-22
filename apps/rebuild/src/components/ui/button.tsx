import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Slot } from "radix-ui";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md border-2 border-ink text-sm font-extrabold whitespace-nowrap transition-[transform,box-shadow,background-color] outline-none focus-visible:ring-4 focus-visible:ring-lime focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-lime text-ink shadow-[4px_4px_0_var(--color-ink)] hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-lime-strong hover:shadow-[2px_2px_0_var(--color-ink)]",
        destructive:
          "bg-coral text-white shadow-[4px_4px_0_var(--color-ink)] hover:brightness-95",
        outline: "bg-transparent text-ink hover:bg-paper",
        secondary:
          "bg-white text-ink shadow-[3px_3px_0_var(--color-ink)] hover:bg-paper",
        ghost:
          "border-transparent bg-transparent text-ink hover:border-ink hover:bg-white",
        link: "border-transparent bg-transparent text-ink underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-12 px-5 py-3 has-[>svg]:px-4",
        xs: "min-h-7 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "min-h-10 gap-1.5 px-4 py-2 text-xs has-[>svg]:px-3",
        lg: "min-h-14 px-6 py-3 text-base has-[>svg]:px-5",
        icon: "size-10",
        "icon-xs": "size-7 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
