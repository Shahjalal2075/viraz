import { Suspense } from "react";
import { connection } from "next/server";
import { SignupForm } from "@/components/auth/signup-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getDivisions } from "@/lib/data/locations";

export const metadata = { title: "Create account" };

async function SignupFormLoader() {
  await connection(); // read the database at request time, not at build time
  const divisions = await getDivisions();
  return <SignupForm divisions={divisions} />;
}

export default function SignupPage() {
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle className="text-xl">Create your account</CardTitle>
        <CardDescription>Sign up as a customer to start shopping on Viraz.</CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<div className="h-96" />}>
          <SignupFormLoader />
        </Suspense>
      </CardContent>
    </Card>
  );
}
