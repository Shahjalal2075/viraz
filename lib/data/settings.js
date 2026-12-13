import "server-only";
import { prisma } from "../prisma.js";

// Fallback values. Keep in sync with prisma/seed.js.
export const SETTING_DEFAULTS = {
  autoAssignEnabled: false,
  returnSystemEnabled: true,
  defaultCommissionPercent: 10,
  minPayoutAmount: 500,
  defaultDeliveryCharge: 60,
  kgChargeEnabled: false,
  kgChargePerKg: 0,
  lowStockThreshold: 5,
  noAcceptAlertHours: 3,
  returnWindowDays: 3,
};

export async function getSettings() {
  const rows = await prisma.setting.findMany();
  const out = { ...SETTING_DEFAULTS };
  for (const row of rows) {
    if (row.key in SETTING_DEFAULTS) out[row.key] = row.value;
  }
  return out;
}

export async function getSetting(key) {
  const all = await getSettings();
  return all[key];
}

// updates = { key: value, ... }. Only known keys. Writes only what changed + one activity log row.
export async function saveSettings(actor, updates) {
  const current = await getSettings();
  const changes = {};
  for (const [key, value] of Object.entries(updates)) {
    if (!(key in SETTING_DEFAULTS)) throw new Error(`Unknown setting: ${key}`);
    if (current[key] !== value) changes[key] = { from: current[key], to: value };
  }
  const keys = Object.keys(changes);
  if (keys.length === 0) return { changed: 0 };

  await prisma.$transaction([
    ...keys.map((key) =>
      prisma.setting.upsert({
        where: { key },
        update: { value: changes[key].to },
        create: { key, value: changes[key].to },
      }),
    ),
    prisma.activityLog.create({
      data: {
        actorId: actor.id,
        action: "SETTINGS_CHANGED",
        entityType: "Setting",
        entityId: keys.join(","),
        meta: changes,
      },
    }),
  ]);
  return { changed: keys.length };
}
