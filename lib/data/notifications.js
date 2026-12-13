import "server-only";
import { prisma } from "../prisma.js";

// Create the same notification for many users at once.
export async function createNotifications(userIds, { type, title, message, link }) {
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return;
  await prisma.notification.createMany({
    data: ids.map((userId) => ({ userId, type, title, message, link: link ?? null })),
  });
}

export async function getNotificationSummary(userId, limit = 15) {
  const [unreadCount, items] = await Promise.all([
    prisma.notification.count({ where: { userId, readAt: null } }),
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        id: true,
        type: true,
        title: true,
        message: true,
        link: true,
        readAt: true,
        createdAt: true,
      },
    }),
  ]);
  return {
    unreadCount,
    items: items.map((n) => ({
      ...n,
      createdAt: n.createdAt.toISOString(),
      readAt: n.readAt ? n.readAt.toISOString() : null,
    })),
  };
}

// id = one notification, no id = mark all as read
export async function markNotificationsRead(userId, id) {
  const where = id ? { userId, id, readAt: null } : { userId, readAt: null };
  const res = await prisma.notification.updateMany({
    where,
    data: { readAt: new Date() },
  });
  return res.count;
}
