import { isWdi } from "@Models/worldbank/search";

/** WDI first, then A-Z. */
export const groupOrder = (indicators) =>
  [...indicators].sort(
    (a, b) => isWdi(b) - isWdi(a) || a.name.localeCompare(b.name),
  );
