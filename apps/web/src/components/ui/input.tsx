import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", invalid, ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        aria-invalid={invalid || undefined}
        className={cn(
          "flex h-9 w-full min-w-0 rounded-sm border border-border-strong bg-surface px-3 py-2 text-sm text-foreground",
          "placeholder:text-muted-light",
          "transition-colors duration-150",
          "focus:border-primary focus:outline-none focus-visible:outline-none",
          "disabled:cursor-not-allowed disabled:bg-surface-secondary disabled:opacity-60",
          "file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium",
          invalid && "border-danger focus:border-danger",
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";

export { Input };
