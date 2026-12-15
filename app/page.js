import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { homeFor } from "@/lib/auth/constants";
import { getCurrentUser } from "@/lib/auth/dal";
import { Button } from "@/components/ui/button";

async function AuthLinks() {
  const user = await getCurrentUser();
  if (user) {
    return (
      <Button asChild>
        <Link href={homeFor(user.role)}>Go to my dashboard</Link>
      </Button>
    );
  }
  return (
    <div className="flex gap-3">
      <Button asChild>
        <Link href="/login">Log in</Link>
      </Button>
      <Button asChild variant="outline">
        <Link href="/signup">Create account</Link>
      </Button>
      <Button asChild variant="ghost">
        <Link href="/vendor-register">Sell on Viraz</Link>
      </Button>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6">
      <Image src="/logo.svg" alt="Viraz" width={200} height={56} priority />
      <p className="text-muted-foreground">Viraz marketplace is being built.</p>
      <Suspense fallback={<div className="h-9" />}>
        <AuthLinks />
      </Suspense>
    </main>
  );
}
