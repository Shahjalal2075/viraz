"use client";

import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { FormField } from "@/components/forms/form-field";

// Where Viraz sends the vendor's money: a bank account OR bKash/Nagad.
export function PayoutFields({ defaults = {}, errors = {} }) {
  const d = defaults;
  return (
    <div className="grid gap-4">
      <p className="text-sm text-muted-foreground">Add a bank account, a bKash/Nagad number, or both.</p>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="Bank name" htmlFor="bankName" error={errors.bankName}>
          <Input id="bankName" name="bankName" defaultValue={d.bankName ?? ""} />
        </FormField>
        <FormField label="Account holder name" htmlFor="bankAccountName" error={errors.bankAccountName}>
          <Input id="bankAccountName" name="bankAccountName" defaultValue={d.bankAccountName ?? ""} />
        </FormField>
        <FormField label="Account number" htmlFor="bankAccountNumber" error={errors.bankAccountNumber}>
          <Input id="bankAccountNumber" name="bankAccountNumber" defaultValue={d.bankAccountNumber ?? ""} aria-invalid={errors.bankAccountNumber ? true : undefined} />
        </FormField>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="Mobile banking" htmlFor="mobileBankingType">
          <NativeSelect id="mobileBankingType" name="mobileBankingType" defaultValue={d.mobileBankingType ?? ""}>
            <option value="">None</option>
            <option value="BKASH">bKash</option>
            <option value="NAGAD">Nagad</option>
          </NativeSelect>
        </FormField>
        <FormField label="bKash / Nagad number" htmlFor="mobileBankingNumber" error={errors.mobileBankingNumber}>
          <Input id="mobileBankingNumber" name="mobileBankingNumber" type="tel" defaultValue={d.mobileBankingNumber ?? ""} aria-invalid={errors.mobileBankingNumber ? true : undefined} />
        </FormField>
      </div>
    </div>
  );
}
