import * as React from "react";

import { cn } from "@/client/utils/cn";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export const numberFieldProps = ({
  field,
  displayZeroAsEmptyString,
  additionalOnChange,
}: {
  field: any;
  displayZeroAsEmptyString?: boolean;
  additionalOnChange?: (e: any) => void;
}) => ({
  value:
    !field.value || isNaN(field.value) || field.value === 0
      ? displayZeroAsEmptyString === undefined || displayZeroAsEmptyString
        ? ""
        : 0
      : field.value.toString(),
  onChange: (e: any) => {
    const output = parseInt(e.target.value, 10);
    const num = isNaN(output) ? 0 : output;
    field.onChange(num);
    if (additionalOnChange) additionalOnChange(e);
  },
  type: "number",
  min: 0,
});

export { Input };
