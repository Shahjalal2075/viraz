require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const bcrypt = require("bcryptjs");

function cleanConnectionString(url) {
  try {
    const u = new URL(url);
    u.searchParams.delete("pgbouncer");
    u.searchParams.delete("connect_timeout");
    // Neon gives sslmode=require. The pg driver already treats it as verify-full,
    // but prints a security warning. Saying verify-full explicitly = same behaviour, no warning.
    const mode = u.searchParams.get("sslmode");
    if (mode === "require" || mode === "prefer" || mode === "verify-ca") {
      u.searchParams.set("sslmode", "verify-full");
    }
    return u.toString();
  } catch {
    return url;
  }
}

// Use the direct (non-pooled) URL for seeding when available
const adapter = new PrismaPg({
  connectionString: cleanConnectionString(
    process.env.DIRECT_URL || process.env.DATABASE_URL,
  ),
});
const prisma = new PrismaClient({ adapter });

// Placeholder defaults. Admin can change all of these later from Settings.
const DEFAULT_SETTINGS = {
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

async function seedSettings() {
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await prisma.setting.upsert({
      where: { key },
      update: {}, // never overwrite what admin already changed
      create: { key, value },
    });
  }
  console.log("Settings seeded");
}

// The only two attributes: "Size" and "Color". Admin adds their values (S, M, L / Red, Blue...) in the panel.
async function seedAttributes() {
  for (const name of ["Size", "Color"]) {
    await prisma.attribute.upsert({ where: { name }, update: {}, create: { name } });
  }
  console.log("Attributes seeded");
}

async function seedSuperAdmin() {
  const {
    SUPER_ADMIN_NAME,
    SUPER_ADMIN_PHONE,
    SUPER_ADMIN_EMAIL,
    SUPER_ADMIN_USERNAME,
    SUPER_ADMIN_PASSWORD,
  } = process.env;

  if (
    !SUPER_ADMIN_NAME ||
    !SUPER_ADMIN_PHONE ||
    !SUPER_ADMIN_EMAIL ||
    !SUPER_ADMIN_USERNAME ||
    !SUPER_ADMIN_PASSWORD
  ) {
    throw new Error("Missing SUPER_ADMIN_* variables in .env");
  }

  const existing = await prisma.user.findFirst({
    where: { role: "SUPER_ADMIN" },
  });
  if (existing) {
    console.log("Super Admin already exists, skipped");
    return;
  }

  const passwordHash = await bcrypt.hash(SUPER_ADMIN_PASSWORD, 12);
  await prisma.user.create({
    data: {
      name: SUPER_ADMIN_NAME,
      phone: SUPER_ADMIN_PHONE,
      email: SUPER_ADMIN_EMAIL.toLowerCase(),
      username: SUPER_ADMIN_USERNAME.toLowerCase(),
      passwordHash,
      role: "SUPER_ADMIN",
    },
  });
  console.log("Super Admin created");
}

async function main() {
  await seedSettings();
  await seedAttributes();
  await seedSuperAdmin();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
