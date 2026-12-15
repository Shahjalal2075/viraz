import { getCurrentUser } from "@/lib/auth/dal";
import { csvTemplate } from "@/lib/data/csv-import";

// The blank CSV a vendor downloads.
export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "VENDOR") return new Response("Not allowed", { status: 403 });
  return new Response(csvTemplate(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="viraz-products-template.csv"',
      "Cache-Control": "no-store",
    },
  });
}
