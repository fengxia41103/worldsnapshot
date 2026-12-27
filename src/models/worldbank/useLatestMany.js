import { fetchLatestAll } from "@Models/worldbank/api";
import {
  cachedRequest,
  useCachedRequest,
} from "@Models/worldbank/requestCache";

/**
 * Latest values for several indicators, sharing the per-indicator cache with useLatestAll.
 * Returns data as an array in `ids` order; an indicator that failed is an empty list, so one bad
 * request does not hide the rest. Errors only if every indicator failed.
 */
const useLatestMany = (ids, enabled = true) =>
  useCachedRequest(
    `latestMany|${ids.join(",")}`,
    async () => {
      const settled = await Promise.allSettled(
        ids.map((id) =>
          cachedRequest(`latest|${id}`, () => fetchLatestAll(id)),
        ),
      );
      if (settled.every((s) => s.status === "rejected")) {
        throw settled[0].reason;
      }
      return settled.map((s) => (s.status === "fulfilled" ? s.value : []));
    },
    enabled,
  );

export default useLatestMany;
