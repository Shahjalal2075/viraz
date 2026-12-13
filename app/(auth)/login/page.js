import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-xl">Log in</CardTitle>
        <CardDescription>Use your number, email or username.</CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<div className="h-64" />}>
          <LoginForm />
        </Suspense>
      </CardContent>
    </Card>
  );
}
