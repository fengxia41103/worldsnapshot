import { fetchLatestAll } from "@Models/worldbank/api";
import { useCachedRequest } from "@Models/worldbank/requestCache";

/** Latest value of one indicator for every country (see fetchLatestAll). */
const useLatestAll = (indicatorId, enabled = true) =>
  useCachedRequest(
    `latest|${indicatorId}`,
    () => fetchLatestAll(indicatorId),
    enabled,
  );

export default useLatestAll;
