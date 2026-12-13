"use client";

import { useEffect, useState } from "react";
import { NativeSelect } from "@/components/ui/native-select";
import { FormField } from "@/components/forms/form-field";

async function fetchList(level, parentId) {
  const res = await fetch(`/api/locations?level=${level}&parentId=${encodeURIComponent(parentId)}`);
  if (!res.ok) return [];
  return res.json();
}

// Division > District > Thana > Area. Submits only the final `areaId` (hidden input);
// the server works out thana / district / division from it.
export function LocationSelect({ divisions, defaults = {}, error, name = "areaId" }) {
  const [divisionId, setDivisionId] = useState(defaults.divisionId ?? "");
  const [districtId, setDistrictId] = useState(defaults.districtId ?? "");
  const [thanaId, setThanaId] = useState(defaults.thanaId ?? "");
  const [areaId, setAreaId] = useState(defaults.areaId ?? "");

  const [districts, setDistricts] = useState([]);
  const [thanas, setThanas] = useState([]);
  const [areas, setAreas] = useState([]);

  useEffect(() => {
    let cancelled = false;
    if (!divisionId) return;
    fetchList("district", divisionId).then((list) => !cancelled && setDistricts(list));
    return () => {
      cancelled = true;
    };
  }, [divisionId]);

  useEffect(() => {
    let cancelled = false;
    if (!districtId) return;
    fetchList("thana", districtId).then((list) => !cancelled && setThanas(list));
    return () => {
      cancelled = true;
    };
  }, [districtId]);

  useEffect(() => {
    let cancelled = false;
    if (!thanaId) return;
    fetchList("area", thanaId).then((list) => !cancelled && setAreas(list));
    return () => {
      cancelled = true;
    };
  }, [thanaId]);

  function onDivision(value) {
    setDivisionId(value);
    setDistrictId("");
    setThanaId("");
    setAreaId("");
    setDistricts([]);
    setThanas([]);
    setAreas([]);
  }
  function onDistrict(value) {
    setDistrictId(value);
    setThanaId("");
    setAreaId("");
    setThanas([]);
    setAreas([]);
  }
  function onThana(value) {
    setThanaId(value);
    setAreaId("");
    setAreas([]);
  }

  const noLocations = divisions.length === 0;

  return (
    <div className="grid gap-3">
      <input type="hidden" name={name} value={areaId} />
      {noLocations ? (
        <p className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
          Delivery locations are not set up yet. Please try again later.
        </p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Division" htmlFor="division">
          <NativeSelect
            id="division"
            value={divisionId}
            onChange={(e) => onDivision(e.target.value)}
            disabled={noLocations}
          >
            <option value="">Select division</option>
            {divisions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </NativeSelect>
        </FormField>
        <FormField label="District" htmlFor="district">
          <NativeSelect
            id="district"
            value={districtId}
            onChange={(e) => onDistrict(e.target.value)}
            disabled={!divisionId}
          >
            <option value="">Select district</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </NativeSelect>
        </FormField>
        <FormField label="Thana" htmlFor="thana">
          <NativeSelect
            id="thana"
            value={thanaId}
            onChange={(e) => onThana(e.target.value)}
            disabled={!districtId}
          >
            <option value="">Select thana</option>
            {thanas.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </NativeSelect>
        </FormField>
        <FormField label="Area" htmlFor="area" error={error}>
          <NativeSelect
            id="area"
            value={areaId}
            onChange={(e) => setAreaId(e.target.value)}
            disabled={!thanaId}
            aria-invalid={error ? true : undefined}
          >
            <option value="">Select area</option>
            {areas.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </NativeSelect>
        </FormField>
      </div>
    </div>
  );
}
