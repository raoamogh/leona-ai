import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface SpinnerProps {
  className?: string;
  size?: number;
  label?: string;
}

export function Spinner({
  className,
  size = 18,
  label = "Loading",
}: SpinnerProps) {
  return (
    <span role="status" className="inline-flex items-center">
      <LoaderCircle
        size={size}
        aria-hidden="true"
        className={cn("animate-spin text-muted", className)}
      />

      <span className="sr-only">{label}</span>
    </span>
  );
}
