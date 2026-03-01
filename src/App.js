import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import routes from "@/routes";

import { setCountries, setIndicators } from "@Models/worldbank";

const App = () => {
  const dispatch = useDispatch();

  const COUNTRIES_API =
    "https://api.worldbank.org/v2/en/countries?format=json&per_page=1000";
  const INDICATORS_API =
    "https://api.worldbank.org/v2/indicators?format=json&per_page=20000";

  useEffect(() => {
    // get countries
    fetch(COUNTRIES_API)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        // Check for API error
        if (Array.isArray(data) && data[0]?.message) {
          console.error("API error fetching countries:", data[0].message);
          return;
        }

        const [, countries] = data;
        if (countries && Array.isArray(countries)) {
          dispatch(setCountries(countries));
        }
      })
      .catch((error) => {
        console.error("Failed to fetch countries:", error);
      });

    // get indicators
    fetch(INDICATORS_API)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        // Check for API error
        if (Array.isArray(data) && data[0]?.message) {
          console.error("API error fetching indicators:", data[0].message);
          return;
        }

        const [, indicators] = data;
        if (indicators && Array.isArray(indicators)) {
          dispatch(setIndicators(indicators));
        }
      })
      .catch((error) => {
        console.error("Failed to fetch indicators:", error);
      });
  }, [INDICATORS_API, COUNTRIES_API]);

  // goto where
  const router = createBrowserRouter(routes);

  return <RouterProvider router={router} />;
};

export default App;
