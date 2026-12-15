import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { listAttributeValues } from "@/lib/data/catalog";
import { AddAttributeValueForm, AttributeValueItem } from "@/components/admin/attribute-values";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Sizes and colours" };

function Section({ attribute, title, description, items }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <AddAttributeValueForm attribute={attribute} />
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing added yet.</p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {items.map((item) => (
              <AttributeValueItem key={item.id} attribute={attribute} item={item} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export default async function AttributesPage() {
  await requireRole(...ADMIN_ROLES);
  const { sizes, colors } = await listAttributeValues();
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Sizes and colours</h1>
        <p className="text-sm text-muted-foreground">Vendors pick from these when a product comes in different sizes or colours. A value that is already used by a product cannot be deleted.</p>
      </div>
      <Section attribute="Size" title="Sizes" description="For example S, M, L, XL, 42, 1 litre." items={sizes} />
      <Section attribute="Color" title="Colours" description="For example Red, Blue, Black." items={colors} />
    </div>
  );
}
