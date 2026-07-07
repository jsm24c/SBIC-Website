import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// cva ("class variance authority") generates the right class string from
// variant props AND produces a matching TS type (VariantProps) — so
// <Button variant="typo"> is a compile error, not a silent styling bug.
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-600 text-white shadow-lg shadow-brand-600/25 hover:bg-brand-700 hover:shadow-brand-700/30 dark:bg-brand-500 dark:hover:bg-brand-400 dark:text-brand-950 dark:font-semibold",
        secondary:
          "bg-brand-100 text-brand-900 hover:bg-brand-200 dark:bg-brand-950 dark:text-brand-200 dark:hover:bg-brand-900",
        outline:
          "border border-border bg-transparent hover:bg-surface hover:border-brand-400 dark:hover:border-brand-500",
        ghost: "hover:bg-surface text-muted hover:text-foreground",
        danger:
          "bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-600/20",
      },
      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-5 text-sm",
        lg: "h-12 px-7 text-base",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

// Intersection type: all native <button> props (onClick, type, disabled…)
// PLUS the cva variant props. Callers get full autocomplete for both.
type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

// Exported so links can be styled as buttons: <Link className={buttonClasses(...)}>
export { buttonVariants };
