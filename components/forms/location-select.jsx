"use client";

import { LocationFields } from "@/components/forms/location-fields";
import { useLocationChain } from "@/hooks/use-location-chain";

// Division > District > Thana > Area. Submits only the final `areaId` (hidden input);
// the server works out thana / district / division from it.
export function LocationSelect({ divisions, defaults = {}, error, name = "areaId" }) {
  const chain = useLocationChain(defaults);
  const noLocations = divisions.length === 0;

  return (
    <div className="grid gap-3">
      <input type="hidden" name={name} value={chain.areaId} />
      {noLocations ? (
        <p className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
          Delivery locations are not set up yet. Please try again later.
        </p>
      ) : null}
      <LocationFields chain={chain} divisions={divisions} disabled={noLocations} areaError={error} />
    </div>
  );
}
