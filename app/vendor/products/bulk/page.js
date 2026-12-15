import Link from "next/link";
import { Download } from "lucide-react";
import { requireApprovedVendor } from "@/lib/auth/dal";
import { CsvImportForm } from "@/components/vendor/csv-import-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Bulk upload" };

const COLUMNS = [
  ["product_code", "Your own code. Rows with the same code are one product (one row per size/colour)."],
  ["name, description", "Only on the first row of a product."],
  ["category, brand", "Exactly as written in Viraz. Brand is optional."],
  ["unit", "PCS or KG."],
  ["price", "Per piece or per kg, for example 450 or 78.50."],
  ["discount_type, discount_value", "PERCENT or FIXED, and the amount. Optional."],
  ["discount_start, discount_end", "Optional dates like 2026-12-20."],
  ["size, color", "As added by the admin. Leave empty if the product has none."],
  ["stock", "Whole number for pcs, up to 3 decimals for kg."],
  ["image_url", "Picture links starting with https://. Put | between several. The pictures stay on your own link, they are not copied to Viraz."],
];

export default async function BulkUploadPage() {
  await requireApprovedVendor();
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Bulk upload (CSV)</h1>
        <p className="text-sm text-muted-foreground">Add many products at once. If any row has a problem, nothing is added and you get the list of problems.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>1. Download the blank file</CardTitle>
          <CardDescription>It has the columns and two example products. Open it in Excel or Google Sheets, replace the examples and save as CSV.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline">
            <a href="/vendor/products/bulk/template" download>
              <Download /> Download template
            </a>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>2. Upload your file</CardTitle>
          <CardDescription>Up to 1 MB and 1000 rows. Products go live straight away.</CardDescription>
        </CardHeader>
        <CardContent>
          <CsvImportForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>What goes in each column</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-3 text-sm">
            {COLUMNS.map(([name, text]) => (
              <div key={name} className="grid gap-0.5 sm:grid-cols-[14rem_1fr]">
                <dt className="font-mono font-medium">{name}</dt>
                <dd className="text-muted-foreground">{text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted-foreground">
            Need a new size, colour or category? Ask the admin to add it first. <Link href="/vendor/products" className="text-primary hover:underline">Back to products</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
