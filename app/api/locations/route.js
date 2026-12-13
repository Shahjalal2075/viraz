import { NextResponse } from "next/server";
import { getAreas, getDistricts, getThanas } from "@/lib/data/locations";

// Public. Returns the child list for the location dropdowns.
// GET /api/locations?level=district&parentId=<divisionId>
// GET /api/locations?level=thana&parentId=<districtId>
// GET /api/locations?level=area&parentId=<thanaId>
const LOADERS = { district: getDistricts, thana: getThanas, area: getAreas };

export async function GET(request) {
  const { searchParams } = request.nextUrl;
  const level = searchParams.get("level");
  const parentId = searchParams.get("parentId");
  const load = LOADERS[level];
  if (!load || !parentId) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const items = await load(parentId);
  return NextResponse.json(items, {
    headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=120" },
  });
}
