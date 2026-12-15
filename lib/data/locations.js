import "server-only";
import { prisma } from "../prisma.js";

// Only active entries are shown to customers / vendors / delivery men.
export function getDivisions() {
  return prisma.division.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

export function getDistricts(divisionId) {
  return prisma.district.findMany({
    where: { divisionId, isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

export function getThanas(districtId) {
  return prisma.thana.findMany({
    where: { districtId, isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

export function getAreas(thanaId) {
  return prisma.area.findMany({
    where: { thanaId, isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

// Used to pre-fill the four dropdowns when a form is opened again (e.g. re-sending an application).
export async function getAreaChain(areaId) {
  if (!areaId) return null;
  const area = await prisma.area.findUnique({
    where: { id: areaId },
    select: { id: true, thana: { select: { id: true, district: { select: { id: true, divisionId: true } } } } },
  });
  if (!area) return null;
  return {
    areaId: area.id,
    thanaId: area.thana.id,
    districtId: area.thana.district.id,
    divisionId: area.thana.district.divisionId,
  };
}
