"use client";

import { useEffect, useState } from "react";

async function fetchList(level, parentId) {
  const res = await fetch(`/api/locations?level=${level}&parentId=${encodeURIComponent(parentId)}`);
  if (!res.ok) return [];
  return res.json();
}

// State + loading for Division > District > Thana > Area dropdowns.
export function useLocationChain(defaults = {}) {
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

  return {
    divisionId,
    districtId,
    thanaId,
    areaId,
    districts,
    thanas,
    areas,
    onDivision,
    onDistrict,
    onThana,
    onArea: setAreaId,
  };
}
