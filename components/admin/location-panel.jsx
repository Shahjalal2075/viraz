import { AddLocationsForm } from "@/components/admin/add-locations-form";
import { LocationItem } from "@/components/admin/location-item";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// One column of the location manager (server component).
export function LocationPanel({ title, level, parentId, parentName, items, hrefFor, selectedId, childLabel, needParentText }) {
  const blocked = level !== "division" && !parentId;
  return (
    <Card className="gap-4 py-4">
      <CardHeader className="px-4">
        <CardTitle>{title}</CardTitle>
        <CardDescription>{blocked ? needParentText : parentName ? `Inside ${parentName}` : "All divisions"}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 px-4">
        {blocked ? null : (
          <>
            {items.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing added yet.</p>
            ) : (
              <ul className="grid gap-2">
                {items.map((item) => (
                  <LocationItem
                    key={item.id}
                    level={level}
                    item={item}
                    href={hrefFor ? hrefFor(item) : null}
                    selected={item.id === selectedId}
                    childLabel={childLabel}
                  />
                ))}
              </ul>
            )}
            <AddLocationsForm level={level} parentId={parentId} placeholder={`Add ${title.toLowerCase()} (one per line)`} />
          </>
        )}
      </CardContent>
    </Card>
  );
}
