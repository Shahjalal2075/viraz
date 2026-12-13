import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { listPaymentAccounts } from "@/lib/data/payment-accounts";
import { PaymentAccountForm } from "@/components/admin/payment-account-form";
import { PaymentAccountItem } from "@/components/admin/payment-account-item";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Payment accounts" };

export default async function PaymentAccountsPage() {
  await requireRole(...ADMIN_ROLES);
  const rows = await listPaymentAccounts();
  // plain objects only (safe to pass to client components)
  const accounts = rows.map((a) => ({
    id: a.id,
    type: a.type,
    accountName: a.accountName,
    accountNumber: a.accountNumber,
    bankName: a.bankName,
    branch: a.branch,
    note: a.note,
    isActive: a.isActive,
  }));

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Payment accounts</h1>
        <p className="text-sm text-muted-foreground">
          Customers who choose manual payment see the active accounts at checkout, pay to one of them, then
          send the transaction details and a screenshot.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add an account</CardTitle>
          <CardDescription>bKash, Nagad or a bank account.</CardDescription>
        </CardHeader>
        <CardContent>
          <PaymentAccountForm />
        </CardContent>
      </Card>

      <div className="grid gap-3">
        {accounts.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              No payment account yet. Customers cannot choose manual payment until you add one.
            </CardContent>
          </Card>
        ) : (
          accounts.map((account) => <PaymentAccountItem key={account.id} account={account} />)
        )}
      </div>
    </div>
  );
}
