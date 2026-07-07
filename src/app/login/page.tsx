import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "@/components/login-form";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "E-board Login",
  robots: { index: false }, // no reason for this page to be in search results
};

// `searchParams` is a Promise in Next 15+ (same async-segments change as
// route params). The `next` param carries where to go after login.
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 sm:px-6">
      <Image
        src="/logo.jpg"
        alt=""
        width={56}
        height={56}
        className="rounded-xl shadow-lg shadow-brand-600/20"
      />
      <h1 className="mt-6 font-display text-2xl font-bold">E-board login</h1>
      <p className="mt-1 text-sm text-muted">
        For SBIC officers only — members don&apos;t need an account.
      </p>
      <Card className="mt-8 w-full p-8">
        <LoginForm next={next ?? "/admin"} />
      </Card>
    </div>
  );
}
