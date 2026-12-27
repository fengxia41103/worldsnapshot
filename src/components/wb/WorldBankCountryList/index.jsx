import { isEmpty } from "lodash";
import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";

import SearchIcon from "@mui/icons-material/Search";
import {
  Box,
  Button,
  Container,
  Grid,
  InputAdornment,
  MenuItem,
  Select,
  Skeleton,
  TextField,
  Typography,
} from "@mui/material";

import useDebouncedValue from "@/utils/useDebouncedValue";
import usePaged from "@/utils/usePaged";

import CountryCard from "@Components/wb/CountryCard";

const PAGE = 48;

const WorldBankCountryList = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const query = useDebouncedValue(searchTerm).trim().toLowerCase();
  const [regionFilter, setRegionFilter] = useState("all");

  const countries = useSelector((state) => state.wb.countries);

  // Get unique regions
  const regions = useMemo(
    () => [
      "all",
      ...new Set(
        countries
          .map((c) => c.region?.value)
          .filter((r) => r && r !== "Aggregates"),
      ),
    ],
    [countries],
  );

  // Filter countries
  const filteredCountries = useMemo(
    () =>
      countries.filter((country) => {
        const matchesSearch =
          country.name.toLowerCase().includes(query) ||
          country.id.toLowerCase().includes(query);

        const matchesRegion =
          regionFilter === "all" || country.region?.value === regionFilter;

        // Exclude aggregates
        const isNotAggregate = country.region?.value !== "Aggregates";

        return matchesSearch && matchesRegion && isNotAggregate;
      }),
    [countries, query, regionFilter],
  );
  const { shown, showMore } = usePaged(`${query}|${regionFilter}`, PAGE);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
          Countries
        </Typography>
        <Typography variant="h6" color="text.secondary">
          {filteredCountries.length} countries
        </Typography>
      </Box>

      {/* Filters */}
      <Box sx={{ mb: 4, display: "flex", gap: 2, flexWrap: "wrap" }}>
        <TextField
          placeholder="Search countries..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            },
          }}
          sx={{ flex: 1, minWidth: 300 }}
        />

        <Select
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          sx={{ minWidth: 200 }}
        >
          <MenuItem value="all">All Regions</MenuItem>
          {regions.slice(1).map((region) => (
            <MenuItem key={region} value={region}>
              {region}
            </MenuItem>
          ))}
        </Select>
      </Box>

      {/* Country Grid */}
      {countries.length === 0 ? (
        <Grid container spacing={3}>
          {[...Array(6)].map((_, idx) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={idx}>
              <Skeleton variant="rectangular" height={150} />
            </Grid>
          ))}
        </Grid>
      ) : isEmpty(filteredCountries) ? (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No countries found
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredCountries.slice(0, shown).map((country) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={country.id}>
              <CountryCard country={country} />
            </Grid>
          ))}
          {shown < filteredCountries.length && (
            <Grid size={{ xs: 12 }} sx={{ textAlign: "center" }}>
              <Button variant="outlined" onClick={showMore}>
                Show more ({filteredCountries.length - shown} left)
              </Button>
            </Grid>
          )}
        </Grid>
      )}
    </Container>
  );
};

export default WorldBankCountryList;
