import { VendorRegisterForm } from "@/components/auth/vendor-register-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Sell on Viraz" };

export default function VendorRegisterPage() {
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle className="text-xl">Sell on Viraz</CardTitle>
        <CardDescription>Step 1 of 2: create your vendor account. Step 2: tell us about your shop.</CardDescription>
      </CardHeader>
      <CardContent>
        <VendorRegisterForm />
      </CardContent>
    </Card>
  );
}
