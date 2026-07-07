import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

// A styled native <select>. Native selects are fully keyboard- and
// screen-reader-accessible out of the box — no ARIA wiring needed.
export function Select({
  className,
  children,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        className={cn(
          "h-10 w-full appearance-none rounded-xl border border-border bg-card px-3.5 pr-10 text-sm text-foreground transition-colors",
          "hover:border-brand-300 dark:hover:border-brand-700",
          "focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30",
          "aria-[invalid=true]:border-red-500",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted"
      />
    </div>
  );
}
