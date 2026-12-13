"use client";

import { LocationFields } from "@/components/forms/location-fields";
import { useLocationChain } from "@/hooks/use-location-chain";

const nameOf = (list, id) => list.find((x) => x.id === id)?.name;

// Pick a location at ANY depth (just a division, or down to an area).
// Submits two hidden fields: `level` (division|district|thana|area) and `locationId`.
export function LocationLevelPicker({ divisions, error }) {
  const chain = useLocationChain();

  let level = "";
  let locationId = "";
  if (chain.areaId) [level, locationId] = ["area", chain.areaId];
  else if (chain.thanaId) [level, locationId] = ["thana", chain.thanaId];
  else if (chain.districtId) [level, locationId] = ["district", chain.districtId];
  else if (chain.divisionId) [level, locationId] = ["division", chain.divisionId];

  const path = [
    nameOf(divisions, chain.divisionId),
    nameOf(chain.districts, chain.districtId),
    nameOf(chain.thanas, chain.thanaId),
    nameOf(chain.areas, chain.areaId),
  ].filter(Boolean);

  return (
    <div className="grid gap-3">
      <input type="hidden" name="level" value={level} />
      <input type="hidden" name="locationId" value={locationId} />
      <LocationFields chain={chain} divisions={divisions} disabled={divisions.length === 0} />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {path.length ? (
          <>
            This charge will apply to: <strong className="text-foreground">{path.join(" › ")}</strong>{" "}
            (and everything inside it, unless a more specific charge is set)
          </>
        ) : (
          "Select a division, or go deeper to a district, thana or area."
        )}
      </p>
      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
