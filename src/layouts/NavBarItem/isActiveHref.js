/**
 * True when the current URL matches `href`. With a query string (`/dashboard?theme=health`)
 * the query must match too. A plain `/dashboard` matches only when no `theme` is set, or
 * `theme=snapshot`, so the theme links below it light up on their own.
 */
export const isActiveHref = (href, { pathname, search }) => {
  const [path, query] = href.split("?");
  if (path === "/") return pathname === "/";
  if (!pathname.startsWith(path)) return false;
  const current = new URLSearchParams(search);
  if (query) {
    return [...new URLSearchParams(query)].every(
      ([k, v]) => current.get(k) === v,
    );
  }
  const theme = current.get("theme");
  return path !== "/dashboard" || !theme || theme === "snapshot";
};
