// Keeps the user's choices across visits. Only plain string arrays are stored; anything else in
// storage is ignored so a bad value can never break the app.
import { MAX_COUNTRIES } from "@Models/catalog";

const MAX_RECENT = 8; // same as MAX_RECENT in models/worldbank

export const STORAGE_KEY = "worldsnapshot:v1";

const isCodeList = (v) =>
  Array.isArray(v) &&
  v.length > 0 &&
  v.every((x) => typeof x === "string" && /^[A-Za-z0-9.]{1,40}$/.test(x));

/** Returns { activeCountries?, selectedIndicators? } from storage, or {} on any problem. */
export const loadPreferences = (storage = globalThis.localStorage) => {
  try {
    const parsed = JSON.parse(storage?.getItem(STORAGE_KEY) || "null");
    if (!parsed || typeof parsed !== "object") return {};
    const out = {};
    if (isCodeList(parsed.activeCountries)) {
      out.activeCountries = [...new Set(parsed.activeCountries)].slice(
        0,
        MAX_COUNTRIES,
      );
    }
    if (Array.isArray(parsed.selectedIndicators)) {
      out.selectedIndicators =
        parsed.selectedIndicators.length === 0 ||
        isCodeList(parsed.selectedIndicators)
          ? [...new Set(parsed.selectedIndicators)].slice(0, 50)
          : undefined;
      if (!out.selectedIndicators) delete out.selectedIndicators;
    }
    ["recentCountries", "recentIndicators"].forEach((key) => {
      const v = parsed[key];
      if (Array.isArray(v) && (v.length === 0 || isCodeList(v))) {
        out[key] = [...new Set(v)].slice(0, MAX_RECENT);
      }
    });
    return out;
  } catch {
    return {};
  }
};

export const savePreferences = (wb, storage = globalThis.localStorage) => {
  try {
    storage?.setItem(
      STORAGE_KEY,
      JSON.stringify({
        activeCountries: wb.activeCountries,
        selectedIndicators: wb.selectedIndicators,
        recentCountries: wb.recentCountries,
        recentIndicators: wb.recentIndicators,
      }),
    );
  } catch {
    // Private mode or full storage: keep working without persistence.
  }
};

export const NAV_KEY = "worldsnapshot:nav";

/** True when the user collapsed the side navigation last time. */
export const loadNavCollapsed = (storage = globalThis.localStorage) => {
  try {
    return storage?.getItem(NAV_KEY) === "collapsed";
  } catch {
    return false;
  }
};

export const saveNavCollapsed = (
  collapsed,
  storage = globalThis.localStorage,
) => {
  try {
    storage?.setItem(NAV_KEY, collapsed ? "collapsed" : "open");
  } catch {
    // Storage unavailable: the choice lasts for this visit only.
  }
};

/** Parses `?countries=USA,CAN` into valid upper-case codes, or null. */
export const parseCountryParam = (value) => {
  if (!value) return null;
  const codes = [
    ...new Set(
      value
        .split(",")
        .map((c) => c.trim().toUpperCase())
        .filter((c) => /^[A-Z0-9]{2,3}$/.test(c)),
    ),
  ].slice(0, MAX_COUNTRIES);
  return codes.length ? codes : null;
};
