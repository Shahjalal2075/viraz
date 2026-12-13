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
