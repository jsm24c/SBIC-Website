import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-32 text-center">
      <p className="text-gradient-brand font-display text-7xl font-bold">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-sm text-muted">
        That page doesn&apos;t exist — maybe it got refactored away.
      </p>
      <Link href="/" className={buttonVariants({ className: "mt-8" })}>
        Back home
      </Link>
    </div>
  );
}
