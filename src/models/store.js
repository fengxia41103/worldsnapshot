import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";

import { WorldBankReducer } from "@Models/worldbank";

const rootReducer = combineReducers({
  wb: WorldBankReducer,
});

const GlobalStore = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: ["wb/setActiveData", "wb/setActiveDataError"],
        // Ignore these paths in the state
        ignoredPaths: ["wb.activeData", "wb.activeDataErrors"],
      },
      // Increase threshold or disable in production
      immutableCheck:
        process.env.NODE_ENV === "production" ? false : { warnAfter: 128 },
    }),
});

export default GlobalStore;
