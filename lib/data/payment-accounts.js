import "server-only";
import { prisma } from "../prisma.js";
import { logActivity } from "./activity.js";

export function listPaymentAccounts({ onlyActive = false } = {}) {
  return prisma.paymentAccount.findMany({
    where: onlyActive ? { isActive: true } : {},
    orderBy: [{ type: "asc" }, { createdAt: "asc" }],
  });
}

// data is already validated (see lib/validation/settings.js)
export async function savePaymentAccount(actor, data) {
  const fields = {
    type: data.type,
    accountName: data.accountName,
    accountNumber: data.accountNumber,
    bankName: data.type === "BANK" ? data.bankName : null,
    branch: data.type === "BANK" ? data.branch : null,
    note: data.note,
  };
  if (data.id) {
    const res = await prisma.paymentAccount.updateMany({ where: { id: data.id }, data: fields });
    if (res.count === 0) return { error: "Account not found." };
    await logActivity(actor.id, "PAYMENT_ACCOUNT_UPDATED", "PaymentAccount", data.id, { type: data.type });
    return { ok: true, id: data.id };
  }
  const created = await prisma.paymentAccount.create({ data: fields, select: { id: true } });
  await logActivity(actor.id, "PAYMENT_ACCOUNT_ADDED", "PaymentAccount", created.id, { type: data.type });
  return { ok: true, id: created.id };
}

export async function setPaymentAccountActive(actor, id, isActive) {
  const res = await prisma.paymentAccount.updateMany({ where: { id }, data: { isActive: Boolean(isActive) } });
  if (res.count === 0) return { error: "Account not found." };
  await logActivity(actor.id, isActive ? "PAYMENT_ACCOUNT_ENABLED" : "PAYMENT_ACCOUNT_DISABLED", "PaymentAccount", id);
  return { ok: true };
}

export async function deletePaymentAccount(actor, id) {
  const res = await prisma.paymentAccount.deleteMany({ where: { id } });
  if (res.count === 0) return { error: "Account not found." };
  await logActivity(actor.id, "PAYMENT_ACCOUNT_DELETED", "PaymentAccount", id);
  return { ok: true };
}
