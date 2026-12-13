import "server-only";
import { prisma } from "../prisma.js";
import { logActivity } from "./activity.js";

export const LEVELS = ["division", "district", "thana", "area"];

const PARENT_FIELD = { district: "divisionId", thana: "districtId", area: "thanaId" };
const PARENT_LEVEL = { district: "division", thana: "district", area: "thana" };
const CHILD_COUNT = {
  division: { districts: true },
  district: { thanas: true },
  thana: { areas: true },
};
const LABEL = { division: "division", district: "district", thana: "thana", area: "area" };

export function isLevel(value) {
  return LEVELS.includes(value);
}

export async function listLocations(level, parentId) {
  const parentField = PARENT_FIELD[level];
  const where = parentField ? { [parentField]: parentId } : {};
  const counts = CHILD_COUNT[level];
  const rows = await prisma[level].findMany({
    where,
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      isActive: true,
      ...(counts ? { _count: { select: counts } } : {}),
    },
  });
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    isActive: r.isActive,
    children: r._count ? Object.values(r._count)[0] : null,
  }));
}

// "Boyra\nFulbarigate\n..." -> clean list of names
export function parseNames(raw) {
  return String(raw ?? "")
    .split(/\r?\n/)
    .map((s) => s.trim().replace(/\s+/g, " "))
    .filter(Boolean);
}

export async function addLocations(actor, level, parentId, rawNames) {
  if (!isLevel(level)) return { error: "Invalid level" };

  const parentLevel = PARENT_LEVEL[level];
  const parentField = PARENT_FIELD[level];
  if (parentLevel) {
    if (!parentId) return { error: `Select a ${LABEL[parentLevel]} first.` };
    const parent = await prisma[parentLevel].findUnique({ where: { id: parentId }, select: { id: true } });
    if (!parent) return { error: `That ${LABEL[parentLevel]} does not exist.` };
  }

  const names = parseNames(rawNames);
  if (names.length === 0) return { error: "Enter at least one name." };
  if (names.length > 300) return { error: "Please add at most 300 names at a time." };

  const invalid = names.filter((n) => n.length < 2 || n.length > 60);
  if (invalid.length) {
    return { error: `Each name must be 2-60 characters. Check: ${invalid.slice(0, 3).join(", ")}` };
  }

  const where = parentField ? { [parentField]: parentId } : {};
  const existing = await prisma[level].findMany({ where, select: { name: true } });
  const taken = new Set(existing.map((e) => e.name.toLowerCase()));

  const toCreate = [];
  const skipped = [];
  for (const name of names) {
    const key = name.toLowerCase();
    if (taken.has(key)) skipped.push(name);
    else {
      taken.add(key);
      toCreate.push(name);
    }
  }

  if (toCreate.length) {
    await prisma[level].createMany({
      data: toCreate.map((name) => ({ name, ...(parentField ? { [parentField]: parentId } : {}) })),
      skipDuplicates: true,
    });
    await logActivity(actor.id, "LOCATION_ADDED", level, parentId || "root", { names: toCreate });
  }
  return { added: toCreate.length, skipped };
}

export async function renameLocation(actor, level, id, rawName) {
  if (!isLevel(level)) return { error: "Invalid level" };
  const name = String(rawName ?? "").trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 60) return { error: "Name must be 2-60 characters." };

  const parentField = PARENT_FIELD[level];
  const item = await prisma[level].findUnique({
    where: { id },
    select: { id: true, name: true, ...(parentField ? { [parentField]: true } : {}) },
  });
  if (!item) return { error: "Not found." };

  const clash = await prisma[level].findFirst({
    where: {
      id: { not: id },
      name: { equals: name, mode: "insensitive" },
      ...(parentField ? { [parentField]: item[parentField] } : {}),
    },
    select: { id: true },
  });
  if (clash) return { error: `A ${LABEL[level]} named "${name}" already exists here.` };

  await prisma[level].update({ where: { id }, data: { name } });
  await logActivity(actor.id, "LOCATION_RENAMED", level, id, { from: item.name, to: name });
  return { ok: true };
}

export async function setLocationActive(actor, level, id, isActive) {
  if (!isLevel(level)) return { error: "Invalid level" };
  const res = await prisma[level].updateMany({ where: { id }, data: { isActive: Boolean(isActive) } });
  if (res.count === 0) return { error: "Not found." };
  await logActivity(actor.id, isActive ? "LOCATION_ENABLED" : "LOCATION_DISABLED", level, id);
  return { ok: true };
}

export async function deleteLocation(actor, level, id) {
  if (!isLevel(level)) return { error: "Invalid level" };
  const item = await prisma[level].findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      ...(CHILD_COUNT[level] ? { _count: { select: CHILD_COUNT[level] } } : {}),
    },
  });
  if (!item) return { error: "Not found." };

  const childCount = item._count ? Object.values(item._count)[0] : 0;
  if (childCount > 0) {
    return { error: `"${item.name}" has ${childCount} location(s) inside it. Delete those first.` };
  }

  try {
    await prisma[level].delete({ where: { id } });
  } catch (e) {
    if (e?.code === "P2003" || e?.code === "P2014") {
      return {
        error: `"${item.name}" is already used by customers, vendors, delivery men or orders. Deactivate it instead.`,
      };
    }
    throw e;
  }
  await logActivity(actor.id, "LOCATION_DELETED", level, id, { name: item.name });
  return { ok: true };
}
