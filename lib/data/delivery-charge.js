import "server-only";
import { prisma } from "../prisma.js";
import { logActivity } from "./activity.js";
import { getSettings } from "./settings.js";

const FIELD = { division: "divisionId", district: "districtId", thana: "thanaId", area: "areaId" };
const SPECIFICITY = ["area", "thana", "district", "division"]; // most specific first

// Charge for delivering to this area: area rule > thana > district > division > default.
export async function getDeliveryChargeForArea(areaId) {
  const area = await prisma.area.findUnique({
    where: { id: areaId },
    select: {
      id: true,
      thanaId: true,
      thana: { select: { districtId: true, district: { select: { divisionId: true } } } },
    },
  });
  if (!area) return null;

  const ids = {
    area: area.id,
    thana: area.thanaId,
    district: area.thana.districtId,
    division: area.thana.district.divisionId,
  };
  const rules = await prisma.deliveryChargeRule.findMany({
    where: { OR: SPECIFICITY.map((lvl) => ({ [FIELD[lvl]]: ids[lvl] })) },
  });
  for (const lvl of SPECIFICITY) {
    const rule = rules.find((r) => r[FIELD[lvl]] === ids[lvl]);
    if (rule) return { amount: Number(rule.amount), source: lvl };
  }
  const settings = await getSettings();
  return { amount: Number(settings.defaultDeliveryCharge), source: "default" };
}

function levelOf(rule) {
  return SPECIFICITY.find((lvl) => rule[FIELD[lvl]]);
}

export async function listChargeRules() {
  const district = { include: { division: true } };
  const rules = await prisma.deliveryChargeRule.findMany({
    include: {
      division: true,
      district,
      thana: { include: { district } },
      area: { include: { thana: { include: { district } } } },
    },
  });
  const rows = rules.map((r) => {
    const level = levelOf(r);
    let path;
    if (level === "division") path = [r.division.name];
    else if (level === "district") path = [r.district.division.name, r.district.name];
    else if (level === "thana") path = [r.thana.district.division.name, r.thana.district.name, r.thana.name];
    else path = [
      r.area.thana.district.division.name,
      r.area.thana.district.name,
      r.area.thana.name,
      r.area.name,
    ];
    return {
      id: r.id,
      level,
      locationId: r[FIELD[level]],
      path: path.join(" › "),
      amount: Number(r.amount),
    };
  });
  const order = (l) => SPECIFICITY.length - SPECIFICITY.indexOf(l);
  rows.sort((a, b) => order(a.level) - order(b.level) || a.path.localeCompare(b.path));
  return rows;
}

export async function setChargeRule(actor, { level, locationId, amount }) {
  if (!FIELD[level]) return { error: "Invalid level" };
  const exists = await prisma[level].findUnique({ where: { id: locationId }, select: { id: true } });
  if (!exists) return { error: "That location does not exist." };

  const field = FIELD[level];
  const before = await prisma.deliveryChargeRule.findUnique({ where: { [field]: locationId } });
  const rule = await prisma.deliveryChargeRule.upsert({
    where: { [field]: locationId },
    update: { amount },
    create: { [field]: locationId, amount },
  });
  await logActivity(actor.id, "DELIVERY_CHARGE_RULE_SET", level, locationId, {
    from: before ? Number(before.amount) : null,
    to: amount,
  });
  return { ok: true, id: rule.id };
}

export async function deleteChargeRule(actor, ruleId) {
  const rule = await prisma.deliveryChargeRule.findUnique({ where: { id: ruleId } });
  if (!rule) return { error: "Rule not found." };
  await prisma.deliveryChargeRule.delete({ where: { id: ruleId } });
  await logActivity(actor.id, "DELIVERY_CHARGE_RULE_DELETED", levelOf(rule), ruleId, {
    amount: Number(rule.amount),
  });
  return { ok: true };
}
