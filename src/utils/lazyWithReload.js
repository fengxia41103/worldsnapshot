// A lazy chunk fails to load when the dev server restarted or re-bundled its dependencies, or
// when a new deploy replaced the hashed files. Reloading the page once fetches the current
// files. A second failure in the same tab is thrown, so the error page shows instead of a loop.
import { lazy } from "react";

export const RELOAD_KEY = "worldsnapshot:chunk-reload";

const session = () => {
  try {
    return globalThis.sessionStorage;
  } catch {
    return undefined;
  }
};

export const loadWithReload = (
  importer,
  { storage = session(), reload = () => globalThis.location.reload() } = {},
) =>
  importer().then(
    (module) => {
      try {
        storage?.removeItem(RELOAD_KEY);
      } catch {
        // ignore
      }
      return module;
    },
    (error) => {
      let reloaded = true;
      try {
        reloaded = Boolean(storage?.getItem(RELOAD_KEY));
        if (!reloaded) storage.setItem(RELOAD_KEY, "1");
      } catch {
        reloaded = true; // no storage: never reload, so there can be no loop
      }
      if (reloaded || !storage) throw error;
      reload();
      return new Promise(() => {}); // keep the Suspense fallback until the page reloads
    },
  );

/** `React.lazy` that reloads the page once if the chunk cannot be fetched. */
export const lazyWithReload = (importer) =>
  lazy(() => loadWithReload(importer));
