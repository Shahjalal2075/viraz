import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/dal";
import { UPLOAD_PURPOSES, isCloudinaryConfigured, signUpload } from "@/lib/cloudinary";

// The browser asks "may I upload a picture for X?". We check who they are and
// answer with a signed ticket. The API secret never leaves the server.
export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in." }, { status: 401 });

  let purpose;
  try {
    purpose = (await request.json())?.purpose;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const def = UPLOAD_PURPOSES[purpose];
  if (!def) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (!def.roles.includes(user.role)) return NextResponse.json({ error: "You cannot upload this." }, { status: 403 });
  if (def.vendorMustBeApproved && user.role === "VENDOR" && user.vendor?.status !== "APPROVED") {
    return NextResponse.json({ error: "Your shop is not approved yet." }, { status: 403 });
  }
  if (!isCloudinaryConfigured()) {
    return NextResponse.json({ error: "Picture upload is not set up yet. Please tell the admin." }, { status: 503 });
  }
  return NextResponse.json(signUpload(purpose), { headers: { "Cache-Control": "no-store" } });
}
