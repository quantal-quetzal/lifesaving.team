import { Slot } from "@radix-ui/react-slot";
import { VariantProps, cva } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/client/utils/cn";
import { LucideIcon } from "lucide-react";
import { Spinner } from "../general/Spinner";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        // destructive:
        //   "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        destructive:
          "border border-destructive text-destructive hover:bg-destructive/10",
        outline:
          "border border-input hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "underline-offset-4 hover:underline text-primary",
      },
      size: {
        default: "h-8 md:h-10 py-2 px-4",
        xxs: "h-5 p-1 rounded-md text-xs",
        xs: "h-7 p-2 rounded-md text-xs",
        sm: "h-9 px-3 rounded-md",
        lg: "h-11 px-8 rounded-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export const IconButton = React.forwardRef<
  HTMLButtonElement,
  { icon: LucideIcon; loading?: boolean } & ButtonProps & { title: string }
>(
  (
    {
      title,
      icon,
      loading = false,
      className,
      variant,
      size,
      asChild = false,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";
    const IconComp = icon;
    return (
      <Comp
        className={cn(
          buttonVariants({ variant, size, className }),
          "flex flex-row gap-2",
        )}
        ref={ref}
        title={title}
        {...props}
      >
        {loading ? (
          <Spinner className="h-4 w-4 flex-shrink-0 flex-grow-0 pointer-events-none" />
        ) : (
          <IconComp className="h-4 w-4 flex-shrink-0 flex-grow-0 pointer-events-none" />
        )}
        {!!props.children && (
          <div className="inline-block pointer-events-none">
            {props.children}
          </div>
        )}
      </Comp>
    );
  },
);

export { Button, buttonVariants };
