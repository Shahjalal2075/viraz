import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/dal";
import { markNotificationsRead } from "@/lib/data/notifications";

// POST { id?: string }  ->  no id = mark all as read
export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let id;
  try {
    const body = await request.json();
    if (typeof body?.id === "string") id = body.id;
  } catch {
    // empty body = mark all
  }
  const count = await markNotificationsRead(user.id, id);
  return NextResponse.json({ updated: count });
}
