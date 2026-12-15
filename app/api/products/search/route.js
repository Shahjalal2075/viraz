import { NextResponse } from "next/server";
import { ADMIN_ROLES } from "@/lib/auth/constants";
import { getCurrentUser } from "@/lib/auth/dal";
import { searchProductsForPicker } from "@/lib/data/products";

// Used by the "pick products" box in the offer form.
// Vendors only ever see their own products. Admins see all.
export async function GET(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in." }, { status: 401 });

  const isAdmin = ADMIN_ROLES.includes(user.role);
  const isVendor = user.role === "VENDOR" && user.vendor?.status === "APPROVED";
  if (!isAdmin && !isVendor) return NextResponse.json({ error: "Not allowed." }, { status: 403 });

  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 60);
  const items = await searchProductsForPicker({ vendorId: isAdmin ? undefined : user.vendor.id, q });
  return NextResponse.json(items, { headers: { "Cache-Control": "no-store" } });
}
