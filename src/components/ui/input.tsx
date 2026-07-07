import { cn } from "@/lib/utils";

// React.ComponentProps<"input"> is the full set of props a native <input>
// accepts — we just pass everything through and add our styling.
export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-xl border border-border bg-card px-3.5 text-sm text-foreground placeholder:text-muted/70 transition-colors",
        "hover:border-brand-300 dark:hover:border-brand-700",
        "focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30",
        "aria-[invalid=true]:border-red-500 aria-[invalid=true]:ring-red-500/20",
        className,
      )}
      {...props}
    />
  );
}
