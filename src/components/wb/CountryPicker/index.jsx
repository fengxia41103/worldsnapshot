import React, { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";

import RestartAltIcon from "@mui/icons-material/RestartAlt";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  Stack,
  TextField,
  Tooltip,
} from "@mui/material";

import {
  countryColors,
  DEFAULT_COUNTRIES,
  MAX_COUNTRIES,
} from "@Models/catalog";
import { setActiveCountries, toggleActiveCountry } from "@Models/worldbank";

const AGGREGATES = "Aggregates";

/** Selected countries as colored chips, plus an autocomplete to add one and a reset button. */
const CountryPicker = () => {
  const dispatch = useDispatch();
  const countries = useSelector((state) => state.wb.countries);
  const active = useSelector((state) => state.wb.activeCountries);

  const colors = countryColors(active);
  const byId = useMemo(
    () => Object.fromEntries(countries.map((c) => [c.id, c])),
    [countries],
  );

  // Real countries first (A-Z), then regions and income groups.
  const options = useMemo(
    () =>
      countries
        .filter((c) => !active.includes(c.id))
        .sort(
          (a, b) =>
            (a.region?.value === AGGREGATES) -
              (b.region?.value === AGGREGATES) || a.name.localeCompare(b.name),
        ),
    [countries, active],
  );

  const isDefault =
    active.length === DEFAULT_COUNTRIES.length &&
    active.every((c, i) => c === DEFAULT_COUNTRIES[i]);
  const full = active.length >= MAX_COUNTRIES;

  return (
    <Box
      sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5 }}
    >
      <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: "wrap" }}>
        {active.map((code) => (
          <Chip
            key={code}
            label={byId[code]?.name || code}
            onDelete={
              active.length > 1
                ? () => dispatch(toggleActiveCountry(code))
                : undefined
            }
            sx={{
              bgcolor: colors[code],
              color: "common.white",
              fontWeight: 600,
              "& .MuiChip-deleteIcon": { color: "rgba(255,255,255,0.8)" },
            }}
          />
        ))}
      </Stack>

      <Autocomplete
        size="small"
        sx={{ minWidth: 240 }}
        options={options}
        groupBy={(c) =>
          c.region?.value === AGGREGATES ? "Regions and groups" : "Countries"
        }
        getOptionLabel={(c) => c.name}
        value={null}
        disabled={full || countries.length === 0}
        onChange={(_e, c) => c && dispatch(toggleActiveCountry(c.id))}
        renderInput={(params) => (
          <TextField
            {...params}
            label={full ? `Up to ${MAX_COUNTRIES} countries` : "Add a country"}
          />
        )}
      />

      {!isDefault && (
        <Tooltip title={`Back to ${DEFAULT_COUNTRIES.join(", ")}`}>
          <Button
            size="small"
            startIcon={<RestartAltIcon />}
            onClick={() => dispatch(setActiveCountries(DEFAULT_COUNTRIES))}
          >
            Default countries
          </Button>
        </Tooltip>
      )}
    </Box>
  );
};

export default CountryPicker;
