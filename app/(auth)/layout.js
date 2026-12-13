import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/dal";
import { homeFor } from "@/lib/auth/constants";

// Already logged in? Go to your dashboard instead of showing login/signup.
async function RedirectIfLoggedIn() {
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user.role));
  return null;
}

export default function AuthLayout({ children }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-muted/40 px-4 py-10">
      <Suspense fallback={null}>
        <RedirectIfLoggedIn />
      </Suspense>
      <Link href="/" aria-label="Viraz home">
        <Image src="/logo.svg" alt="Viraz" width={160} height={45} priority />
      </Link>
      {children}
    </main>
  );
}
