import { createSelector, createSlice } from "@reduxjs/toolkit";
import { uniq } from "lodash";

import { DEFAULT_COUNTRIES, MAX_COUNTRIES } from "@Models/catalog";

export const MAX_RECENT = 8;

// Moves `id` to the front of `list`, without duplicates, capped at MAX_RECENT.
const pushRecent = (list, id) =>
  typeof id === "string" && id.trim()
    ? [id, ...list.filter((x) => x !== id)].slice(0, MAX_RECENT)
    : list;

// World Bank reference data and the user's selections. Chart data is not kept here; it lives in
// the request cache (src/models/worldbank/requestCache.js).
export const wbSlice = createSlice({
  name: "wb",
  initialState: {
    countryTotal: 0,
    countries: [],

    indicatorTotal: 0,
    indicators: [],

    // selected countries we want to examine (ISO3 ids, in display order)
    activeCountries: DEFAULT_COUNTRIES,

    // message when the country or indicator list failed to load, else null
    referenceError: null,

    // indicators the user pinned to "My indicators"
    selectedIndicators: [
      "NY.GDP.MKTP.CD", // GDP (current US$)
      "SP.POP.TOTL", // Population, total
      "NY.GDP.PCAP.CD", // GDP per capita (current US$)
    ],

    // pages the user opened, most recent first (ids, at most MAX_RECENT each)
    recentCountries: [],
    recentIndicators: [],
  },
  reducers: {
    // save countries from worldbank API
    setCountries: (state, action) => {
      state.countries = action.payload;
      state.countryTotal = action.payload.length;
    },

    // save indicators from worldbank API
    setIndicators: (state, action) => {
      // we map `sourceNote` to new key `description`
      state.indicators = action.payload.map((x) => ({
        ...x,
        description: x.sourceNote,
      }));
      state.indicatorTotal = action.payload.length;
    },

    // add or remove a country code to/from `activeCountries` list
    toggleActiveCountry: (state, action) => {
      const { activeCountries: existing } = state;
      const { payload: code } = action;

      if (code.trim().length === 0) return;

      if (existing.includes(code)) {
        // keep at least one country selected
        if (existing.length > 1) {
          state.activeCountries = existing.filter((x) => x !== code);
        }
      } else {
        state.activeCountries = uniq([...existing, code]).slice(
          0,
          MAX_COUNTRIES,
        );
      }
    },

    // replace the selected countries, for example to restore the defaults
    setActiveCountries: (state, action) => {
      const next = uniq(action.payload).slice(0, MAX_COUNTRIES);
      if (next.length > 0) state.activeCountries = next;
    },

    // remember that reference data (countries or indicators) failed to load
    setReferenceError: (state, action) => {
      state.referenceError = action.payload;
    },

    // add indicator to selected list
    addSelectedIndicator: (state, action) => {
      const { payload: indicatorId } = action;
      if (!state.selectedIndicators.includes(indicatorId)) {
        state.selectedIndicators = [...state.selectedIndicators, indicatorId];
      }
    },

    // remember a visited country or indicator page
    addRecentCountry: (state, action) => {
      const next = pushRecent(state.recentCountries, action.payload);
      // keep the same array when nothing moved, so the store does not save again
      if (next.join() !== state.recentCountries.join()) {
        state.recentCountries = next;
      }
    },
    addRecentIndicator: (state, action) => {
      const next = pushRecent(state.recentIndicators, action.payload);
      if (next.join() !== state.recentIndicators.join()) {
        state.recentIndicators = next;
      }
    },
    clearRecent: (state) => {
      state.recentCountries = [];
      state.recentIndicators = [];
    },

    // remove indicator from selected list
    removeSelectedIndicator: (state, action) => {
      const { payload: indicatorId } = action;
      state.selectedIndicators = state.selectedIndicators.filter(
        (id) => id !== indicatorId,
      );
    },
  },
});

const selectCountries = (state) => state.wb.countries;

/** Set of ids that are real countries, not regions or income groups. */
export const selectRealCountryIds = createSelector(
  selectCountries,
  (countries) =>
    new Set(
      countries
        .filter((c) => c.region?.value && c.region.value !== "Aggregates")
        .map((c) => c.id),
    ),
);

export const {
  setCountries,
  setIndicators,
  toggleActiveCountry,
  setActiveCountries,
  setReferenceError,
  addSelectedIndicator,
  removeSelectedIndicator,
  addRecentCountry,
  addRecentIndicator,
  clearRecent,
} = wbSlice.actions;

export const WorldBankReducer = wbSlice.reducer;
