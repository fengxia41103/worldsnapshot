import { combineReducers, configureStore } from "@reduxjs/toolkit";

import { loadPreferences, savePreferences } from "@Models/persist";
import { WorldBankReducer } from "@Models/worldbank";

const rootReducer = combineReducers({
  wb: WorldBankReducer,
});

/** Builds a store whose selections start from saved preferences. */
export const createStore = (storage = globalThis.localStorage) => {
  const initial = WorldBankReducer(undefined, { type: "@@init" });
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: { wb: { ...initial, ...loadPreferences(storage) } },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        // the indicator list is large (~30k rows); skip the dev-only deep checks on it
        immutableCheck: import.meta.env.PROD
          ? false
          : { warnAfter: 128, ignoredPaths: ["wb.indicators"] },
        serializableCheck: import.meta.env.PROD
          ? false
          : { warnAfter: 128, ignoredPaths: ["wb.indicators"] },
      }),
  });

  // Save only when a persisted field changes.
  let last = store.getState().wb;
  store.subscribe(() => {
    const { wb } = store.getState();
    if (
      wb.activeCountries !== last.activeCountries ||
      wb.selectedIndicators !== last.selectedIndicators ||
      wb.recentCountries !== last.recentCountries ||
      wb.recentIndicators !== last.recentIndicators
    ) {
      savePreferences(wb, storage);
    }
    last = wb;
  });
  return store;
};

const GlobalStore = createStore();

export default GlobalStore;
