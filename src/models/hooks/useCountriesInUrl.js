import { useEffect } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import { useSearchParams } from "react-router-dom";

import { parseCountryParam } from "@Models/persist";
import { setActiveCountries } from "@Models/worldbank";

/**
 * Keeps `?countries=USA,CAN` and `wb.activeCountries` in sync, so a dashboard link reproduces
 * the view. The URL wins on load and on back/forward; after that the store writes the URL.
 * Other query params (theme, indicator) are kept.
 */
const useCountriesInUrl = () => {
  const dispatch = useDispatch();
  const store = useStore();
  const [params, setParams] = useSearchParams();
  const active = useSelector((state) => state.wb.activeCountries);
  const param = params.get("countries");

  // URL -> store
  useEffect(() => {
    const codes = parseCountryParam(param);
    const current = store.getState().wb.activeCountries;
    if (codes && codes.join(",") !== current.join(",")) {
      dispatch(setActiveCountries(codes));
    }
  }, [param, dispatch, store]);

  // store -> URL. Reads the store, not `active`, so it sees a dispatch made above in this commit.
  useEffect(() => {
    const want = store.getState().wb.activeCountries.join(",");
    if (param !== want) {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set("countries", want);
          return next;
        },
        { replace: true },
      );
    }
  }, [active, param, setParams, store]);
};

export default useCountriesInUrl;
