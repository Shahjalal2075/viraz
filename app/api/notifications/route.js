import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/dal";
import { getNotificationSummary } from "@/lib/data/notifications";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const summary = await getNotificationSummary(user.id);
  return NextResponse.json(summary, { headers: { "Cache-Control": "no-store" } });
}
