"use client";

import { NativeSelect } from "@/components/ui/native-select";
import { FormField } from "@/components/forms/form-field";

// The four dropdowns. `chain` comes from useLocationChain().
export function LocationFields({ chain, divisions, disabled = false, areaError }) {
  const c = chain;
  const options = (list) =>
    list.map((d) => (
      <option key={d.id} value={d.id}>
        {d.name}
      </option>
    ));

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <FormField label="Division" htmlFor="division">
        <NativeSelect id="division" value={c.divisionId} onChange={(e) => c.onDivision(e.target.value)} disabled={disabled}>
          <option value="">Select division</option>
          {options(divisions)}
        </NativeSelect>
      </FormField>
      <FormField label="District" htmlFor="district">
        <NativeSelect id="district" value={c.districtId} onChange={(e) => c.onDistrict(e.target.value)} disabled={!c.divisionId}>
          <option value="">Select district</option>
          {options(c.districts)}
        </NativeSelect>
      </FormField>
      <FormField label="Thana" htmlFor="thana">
        <NativeSelect id="thana" value={c.thanaId} onChange={(e) => c.onThana(e.target.value)} disabled={!c.districtId}>
          <option value="">Select thana</option>
          {options(c.thanas)}
        </NativeSelect>
      </FormField>
      <FormField label="Area" htmlFor="area" error={areaError}>
        <NativeSelect
          id="area"
          value={c.areaId}
          onChange={(e) => c.onArea(e.target.value)}
          disabled={!c.thanaId}
          aria-invalid={areaError ? true : undefined}
        >
          <option value="">Select area</option>
          {options(c.areas)}
        </NativeSelect>
      </FormField>
    </div>
  );
}
