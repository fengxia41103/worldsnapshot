import { fetchIndicatorSeries } from "@Models/worldbank/api";
import {
  clearRequestCache,
  useCachedRequest,
} from "@Models/worldbank/requestCache";

export const clearSeriesCache = clearRequestCache;

/**
 * Loads one indicator for the given countries in one request.
 * Pass `enabled = false` to wait (for example until the chart scrolls into view).
 */
const useIndicatorSeries = (indicatorId, countryCodes, enabled = true) =>
  useCachedRequest(
    `series|${indicatorId}|${countryCodes.join(";")}`,
    () => fetchIndicatorSeries(indicatorId, countryCodes),
    enabled && countryCodes.length > 0,
  );

export default useIndicatorSeries;
