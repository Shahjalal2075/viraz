// OPTIONAL. Adds a few SAMPLE locations so you can test signup before the admin
// location screen exists (module 3). Safe to run many times. Delete them later
// from the admin panel if you do not want them.
require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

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

const adapter = new PrismaPg({
  connectionString: cleanConnectionString(process.env.DIRECT_URL || process.env.DATABASE_URL),
});
const prisma = new PrismaClient({ adapter });

const SAMPLE = {
  Khulna: {
    Khulna: { Sonadanga: ["Boyra", "Fulbarigate"], Khalishpur: ["Daulatpur"] },
    Jessore: { Kotwali: ["Chanchra", "Rail Gate"], Sadar: ["Monirampur Road"] },
  },
  Dhaka: {
    Dhaka: { Dhanmondi: ["Road 27", "Kalabagan"], Mirpur: ["Section 10"] },
  },
};

async function main() {
  for (const [divName, districts] of Object.entries(SAMPLE)) {
    const division = await prisma.division.upsert({
      where: { name: divName },
      update: {},
      create: { name: divName },
    });
    for (const [distName, thanas] of Object.entries(districts)) {
      const district = await prisma.district.upsert({
        where: { divisionId_name: { divisionId: division.id, name: distName } },
        update: {},
        create: { name: distName, divisionId: division.id },
      });
      for (const [thanaName, areas] of Object.entries(thanas)) {
        const thana = await prisma.thana.upsert({
          where: { districtId_name: { districtId: district.id, name: thanaName } },
          update: {},
          create: { name: thanaName, districtId: district.id },
        });
        for (const areaName of areas) {
          await prisma.area.upsert({
            where: { thanaId_name: { thanaId: thana.id, name: areaName } },
            update: {},
            create: { name: areaName, thanaId: thana.id },
          });
        }
      }
    }
  }
  console.log("Sample locations added");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
