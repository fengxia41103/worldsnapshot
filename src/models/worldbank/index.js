import { createSelector, createSlice } from "@reduxjs/toolkit";
import { every, isEmpty, remove, uniq } from "lodash";

export const wbSlice = createSlice({
  name: "wb",
  initialState: {
    countryTotal: 0,
    countries: [],

    indicatorTotal: 0,
    indicators: [],

    // selected countries we want to examine
    activeCountries: ["USA", "AUS"],

    // inputed keywords used to filter indicators
    indicatorFilterKeywords: [],

    // saved API data, each represents a (country, indicator) combo
    activeData: [],

    // API errors for (country, indicator) combos
    activeDataErrors: [],

    // user-selected indicators to display on country profile
    selectedIndicators: [
      "NY.GDP.MKTP.CD", // GDP (current US$)
      "SP.POP.TOTL", // Population, total
      "NY.GDP.PCAP.CD", // GDP per capita (current US$)
    ],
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

    // save API data given a (countryCode, indicator)
    setActiveData: (state, action) => {
      const { countryCode, indicator, data } = action.payload;

      // Remove existing entry for this country+indicator combo to prevent duplicates
      const filteredData = state.activeData.filter(
        (item) =>
          !(item.countryCode === countryCode && item.indicator === indicator),
      );

      state.activeData = [
        ...filteredData,
        {
          countryCode,
          indicator,
          data,
        },
      ];
    },

    // save API error for a (countryCode, indicator)
    setActiveDataError: (state, action) => {
      const { countryCode, indicator, error } = action.payload;

      // Remove existing error for this country+indicator combo to prevent duplicates
      const filteredErrors = state.activeDataErrors.filter(
        (item) =>
          !(item.countryCode === countryCode && item.indicator === indicator),
      );

      state.activeDataErrors = [
        ...filteredErrors,
        {
          countryCode,
          indicator,
          error,
        },
      ];
    },

    // add or remove a country code to/from `activeCountries` list
    toggleActiveCountry: (state, action) => {
      const { activeCountries: existing } = state;
      const { payload: newCountryCode } = action;

      if (newCountryCode.trim().length === 0) return;

      if (existing.includes(newCountryCode)) {
        // if it's in existing, remove it
        state.activeCountries = existing.filter((x) => x !== newCountryCode);
      } else {
        // add to list
        state.activeCountries = uniq([...existing, newCountryCode]);
      }
    },

    // add or remove a keyword to/from `indicatorFilterKeywords` list
    toggleIndicatorFilterKeyword: (state, action) => {
      const { indicatorFilterKeywords: existing } = state;
      const { payload: newKeyword } = action;

      if (newKeyword.trim().length === 0) return;

      if (existing.includes(newKeyword)) {
        // if it's in existing, remove it
        state.indicatorFilterKeywords = existing.filter(
          (x) => x !== newKeyword,
        );
      } else {
        // add to list
        state.indicatorFilterKeywords = uniq([...existing, newKeyword]);
      }
    },

    // add indicator to selected list
    addSelectedIndicator: (state, action) => {
      const { payload: indicatorId } = action;
      if (!state.selectedIndicators.includes(indicatorId)) {
        state.selectedIndicators = [...state.selectedIndicators, indicatorId];
      }
    },

    // remove indicator from selected list
    removeSelectedIndicator: (state, action) => {
      const { payload: indicatorId } = action;
      state.selectedIndicators = state.selectedIndicators.filter(
        (id) => id !== indicatorId,
      );
    },

    // clear all selected indicators
    clearSelectedIndicators: (state) => {
      state.selectedIndicators = [];
    },

    // reset dashboard - clear all fetched data
    resetDashboard: (state) => {
      state.activeData = [];
      state.activeDataErrors = [];
    },

    // remove all data for a specific indicator
    removeIndicatorData: (state, action) => {
      const { payload: indicatorId } = action;
      state.activeData = state.activeData.filter(
        (item) => item.indicator !== indicatorId,
      );
      state.activeDataErrors = state.activeDataErrors.filter(
        (item) => item.indicator !== indicatorId,
      );
    },
  },
});

const selectIndicators = (state) => state.wb.indicators;
const selectIndicatorFilterKeywords = (state) =>
  state.wb.indicatorFilterKeywords;

export const selectFilteredIndicators = createSelector(
  selectIndicators,
  selectIndicatorFilterKeywords,
  (indicators, keywords) => {
    return indicators.filter((indicator) => {
      const matchMe = keywords.map(
        (keyword) =>
          indicator.name.toUpperCase().includes(keyword) ||
          indicator.sourceNote.toUpperCase().includes(keyword),
      );

      // if any is a true, we have a match
      return isEmpty(keywords) || every(matchMe);
    });
  },
);

const selectCountries = (state) => state.wb.countries;
const selectActiveCountryIDs = (state) => state.wb.activeCountries;
export const selectActiveCountries = createSelector(
  selectCountries,
  selectActiveCountryIDs,
  (countries, activeCountryIDs) => {
    console.log(countries, activeCountryIDs);
    return countries.filter((c) => activeCountryIDs.includes(c.id));
  },
);

export const {
  setCountries,
  setIndicators,
  setActiveData,
  setActiveDataError,
  toggleActiveCountry,
  toggleIndicatorFilterKeyword,
  addSelectedIndicator,
  removeSelectedIndicator,
  clearSelectedIndicators,
  resetDashboard,
  removeIndicatorData,
} = wbSlice.actions;

export const WorldBankReducer = wbSlice.reducer;
