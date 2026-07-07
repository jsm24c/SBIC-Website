import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
  {
    variants: {
      variant: {
        brand:
          "bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300",
        // Status colors chosen for AA contrast in both themes.
        pending:
          "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
        reviewed:
          "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-300",
        responded:
          "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
        muted: "bg-surface text-muted border border-border",
      },
    },
    defaultVariants: { variant: "brand" },
  },
);

type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
