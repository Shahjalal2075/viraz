import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { listLocations } from "@/lib/data/location-admin";
import { LocationPanel } from "@/components/admin/location-panel";

export const metadata = { title: "Locations" };

const pick = (value) => (typeof value === "string" ? value : "");

export default async function LocationsPage({ searchParams }) {
  await requireRole(...ADMIN_ROLES);
  const sp = await searchParams;

  const divisions = await listLocations("division");
  const division = divisions.find((d) => d.id === pick(sp.division));
  const districts = division ? await listLocations("district", division.id) : [];
  const district = districts.find((d) => d.id === pick(sp.district));
  const thanas = district ? await listLocations("thana", district.id) : [];
  const thana = thanas.find((d) => d.id === pick(sp.thana));
  const areas = thana ? await listLocations("area", thana.id) : [];

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Locations</h1>
        <p className="text-sm text-muted-foreground">
          Division, district, thana and area. Customers, vendors and delivery men pick from these.
          Click a name to open what is inside it. Turn a location off to hide it without deleting.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <LocationPanel
          title="Divisions"
          level="division"
          items={divisions}
          selectedId={division?.id}
          childLabel="districts"
          hrefFor={(d) => `?division=${d.id}`}
        />
        <LocationPanel
          title="Districts"
          level="district"
          parentId={division?.id}
          parentName={division?.name}
          items={districts}
          selectedId={district?.id}
          childLabel="thanas"
          needParentText="Open a division first"
          hrefFor={(d) => `?division=${division.id}&district=${d.id}`}
        />
        <LocationPanel
          title="Thanas"
          level="thana"
          parentId={district?.id}
          parentName={district?.name}
          items={thanas}
          selectedId={thana?.id}
          childLabel="areas"
          needParentText="Open a district first"
          hrefFor={(d) => `?division=${division.id}&district=${district.id}&thana=${d.id}`}
        />
        <LocationPanel
          title="Areas"
          level="area"
          parentId={thana?.id}
          parentName={thana?.name}
          items={areas}
          needParentText="Open a thana first"
        />
      </div>
    </div>
  );
}
