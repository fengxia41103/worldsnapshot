import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import routes from "@/routes";

import {
  setCountries,
  setIndicators,
  setReferenceError,
} from "@Models/worldbank";
import { fetchAllPages } from "@Models/worldbank/api";

const router = createBrowserRouter(routes);

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const load = (path, perPage, action, what) =>
      fetchAllPages(path, perPage)
        .then((rows) => dispatch(action(rows)))
        .catch((error) => {
          console.error(`Failed to load ${what}:`, error);
          dispatch(
            setReferenceError(
              `Could not load the ${what} list from the World Bank: ${error.message}`,
            ),
          );
        });

    load("country", 1000, setCountries, "country");
    // 29,544 indicators in 2026; the helper follows `pages` if the total grows past a page.
    load("indicator", 20000, setIndicators, "indicator");
  }, [dispatch]);

  return <RouterProvider router={router} />;
};

export default App;
