import "server-only";
import { prisma } from "../prisma.js";

// Admin activity log (viewer for the Super Admin comes in a later module).
export function logActivity(actorId, action, entityType, entityId, meta, client = prisma) {
  return client.activityLog.create({
    data: {
      actorId,
      action,
      entityType,
      entityId: String(entityId),
      meta: meta ?? undefined,
    },
  });
}
